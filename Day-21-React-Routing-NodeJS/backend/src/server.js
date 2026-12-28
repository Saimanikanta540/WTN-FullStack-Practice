import { createServer } from 'node:http'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  DEFAULT_STUDENTS_FILE,
  filterStudents,
  getStudentById,
  getStudentSummary,
} from './services/studentService.js'

const DEFAULT_PORT = Number(process.env.PORT) || 3000
const DEFAULT_HOST = '127.0.0.1'
const DEFAULT_ALLOWED_ORIGINS = new Set(
  (process.env.ALLOWED_ORIGINS || 'http://localhost:5173,http://127.0.0.1:5173,http://localhost:5174,http://127.0.0.1:5174')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean),
)

const STUDENT_ID_PATTERN = /^\d+$/

function applyCorsHeaders(req, res, allowedOrigins) {
  const origin = req.headers.origin
  if (origin && allowedOrigins.has(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin)
    res.setHeader('Vary', 'Origin')
    res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS')
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type')
  }
}

function sendJson(res, statusCode, payload, extraHeaders = {}) {
  const body = JSON.stringify(payload, null, 2)
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    ...extraHeaders,
  })
  res.end(body)
}

function isKnownReadOnlyRoute(pathname) {
  return (
    pathname === '/' ||
    pathname === '/health' ||
    pathname === '/api/students' ||
    pathname === '/api/students/summary' ||
    /^\/api\/students\/[^/]+$/.test(pathname)
  )
}

export function createAppServer({
  dataFilePath = DEFAULT_STUDENTS_FILE,
  allowedOrigins = DEFAULT_ALLOWED_ORIGINS,
} = {}) {
  return createServer(async (req, res) => {
    applyCorsHeaders(req, res, allowedOrigins)

    // Safely handle CORS preflight for allowed development origins
    if (req.method === 'OPTIONS') {
      const origin = req.headers.origin
      if (origin && allowedOrigins.has(origin)) {
        res.writeHead(204)
        res.end()
        return
      }
      sendJson(res, 405, { error: 'Method Not Allowed', message: 'OPTIONS is not enabled for this origin.' }, { Allow: 'GET' })
      return
    }

    // Safely parse request URL
    let parsedUrl
    try {
      parsedUrl = new URL(req.url || '/', 'http://localhost')
    } catch {
      sendJson(res, 400, { error: 'Bad Request', message: 'Malformed request URL.' })
      return
    }

    const pathname = parsedUrl.pathname

    // Reject unsupported HTTP methods on known read-only routes
    if (req.method !== 'GET') {
      if (isKnownReadOnlyRoute(pathname)) {
        sendJson(
          res,
          405,
          {
            error: 'Method Not Allowed',
            message: `HTTP method ${req.method} is not supported on ${pathname}. Only GET is allowed.`,
          },
          { Allow: 'GET' },
        )
        return
      }
      sendJson(res, 404, { error: 'Not Found', message: `Route ${pathname} not found.` })
      return
    }

    try {
      // GET /
      if (pathname === '/') {
        sendJson(res, 200, {
          name: 'WTN Day-21 Native Node.js Student API',
          version: '1.0.0',
          runtime: `Node.js ${process.version}`,
          mode: 'read-only',
          endpoints: [
            'GET /',
            'GET /health',
            'GET /api/students',
            'GET /api/students/summary',
            'GET /api/students/:studentId',
            'GET /api/students?department=CSE&search=arjun',
          ],
        })
        return
      }

      // GET /health
      if (pathname === '/health') {
        sendJson(res, 200, { status: 'UP' })
        return
      }

      // GET /api/students/summary (MUST be matched BEFORE /api/students/:studentId)
      if (pathname === '/api/students/summary') {
        const summary = await getStudentSummary(dataFilePath)
        sendJson(res, 200, summary)
        return
      }

      // GET /api/students (supports ?department=&search=)
      if (pathname === '/api/students') {
        const department = parsedUrl.searchParams.get('department') || ''
        const search = parsedUrl.searchParams.get('search') || ''
        if (department.length > 50 || search.length > 100) {
          sendJson(res, 400, {
            error: 'Bad Request',
            message: 'Query parameter exceeds maximum allowed length.',
          })
          return
        }
        const results = await filterStudents({ department, search }, dataFilePath)
        sendJson(res, 200, results)
        return
      }

      // GET /api/students/:studentId
      if (pathname.startsWith('/api/students/')) {
        const rawId = pathname.slice('/api/students/'.length)
        if (!rawId || rawId.includes('/') || !STUDENT_ID_PATTERN.test(rawId)) {
          sendJson(res, 400, {
            error: 'Bad Request',
            message: `Invalid student ID "${rawId}". Student ID must be a positive integer.`,
          })
          return
        }

        const studentId = Number(rawId)
        const student = await getStudentById(studentId, dataFilePath)
        if (!student) {
          sendJson(res, 404, {
            error: 'Not Found',
            message: `No student found with ID ${studentId}.`,
          })
          return
        }

        sendJson(res, 200, student)
        return
      }

      // Fallback 404 for unknown routes
      sendJson(res, 404, {
        error: 'Not Found',
        message: `Endpoint ${pathname} does not exist.`,
      })
    } catch {
      // Never leak stack traces or internal filesystem paths in HTTP responses
      sendJson(res, 500, {
        error: 'Internal Server Error',
        message: 'Unable to process the student data request.',
      })
    }
  })
}

const isDirectExecution =
  process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)

if (isDirectExecution) {
  const server = createAppServer()

  server.listen(DEFAULT_PORT, DEFAULT_HOST, () => {
    console.log(`Node.js Student API listening at http://localhost:${DEFAULT_PORT} (${DEFAULT_HOST}:${DEFAULT_PORT})`)
  })

  const shutdown = (signal) => {
    console.log(`\nReceived ${signal}. Closing HTTP server gracefully...`)
    server.close(() => {
      console.log('HTTP server closed.')
      process.exit(0)
    })
  }

  process.on('SIGINT', () => shutdown('SIGINT'))
  process.on('SIGTERM', () => shutdown('SIGTERM'))
}
