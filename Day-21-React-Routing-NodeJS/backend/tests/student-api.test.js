import assert from 'node:assert/strict'
import { Buffer } from 'node:buffer'
import { createReadStream, createWriteStream } from 'node:fs'
import { mkdir, mkdtemp, readFile, rm, stat, unlink, writeFile } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { pipeline } from 'node:stream/promises'
import { after, before, describe, test } from 'node:test'
import { createAppServer } from '../src/server.js'
import {
  DEFAULT_STUDENTS_FILE,
  filterStudents,
  getAllStudents,
  getStudentById,
  getStudentSummary,
  loadStudents,
} from '../src/services/studentService.js'

let server
let baseUrl
let tempDir

before(async () => {
  tempDir = await mkdtemp(path.join(os.tmpdir(), 'wtn-day21-test-'))
  server = createAppServer({ dataFilePath: DEFAULT_STUDENTS_FILE })
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
  const address = server.address()
  baseUrl = `http://127.0.0.1:${address.port}`
})

after(async () => {
  await new Promise((resolve) => server.close(resolve))
  await rm(tempDir, { recursive: true, force: true })
})

describe('Student Service (unit tests)', () => {
  test('loads all five student records', async () => {
    const students = await getAllStudents()
    assert.equal(students.length, 5)
    assert.equal(students[0].studentId, 101)
  })

  test('retrieves an existing student by ID', async () => {
    const student = await getStudentById(102)
    assert.equal(student?.studentName, 'Priya Sharma')
    assert.equal(student?.department, 'ECE')
  })

  test('returns null for unknown student ID', async () => {
    const student = await getStudentById(999)
    assert.equal(student, null)
  })

  test('filters by department case-insensitively', async () => {
    const cse = await filterStudents({ department: 'cse' })
    assert.equal(cse.length, 3)
  })

  test('searches by name case-insensitively', async () => {
    const found = await filterStudents({ search: 'arjun' })
    assert.equal(found.length, 1)
    assert.equal(found[0].studentId, 101)
  })

  test('supports combined department + search filters', async () => {
    const found = await filterStudents({ department: 'CSE', search: 'rahul' })
    assert.equal(found.length, 1)
    assert.equal(found[0].studentId, 103)
  })

  test('returns empty array for valid search with no matches', async () => {
    const found = await filterStudents({ search: 'nonexistent' })
    assert.deepEqual(found, [])
  })

  test('computes accurate summary values dynamically', async () => {
    const summary = await getStudentSummary()
    assert.equal(summary.totalStudents, 5)
    assert.deepEqual(summary.departmentCounts, { CSE: 3, ECE: 1, IT: 1 })
    assert.equal(summary.averageMarks, 86.4)
    assert.equal(summary.highestMarks, 92)
    assert.equal(summary.lowestMarks, 76)
  })

  test('throws on malformed JSON data file instead of returning []', async () => {
    const badPath = path.join(tempDir, 'bad.json')
    await writeFile(badPath, '{not-valid-json', 'utf8')
    await assert.rejects(() => loadStudents(badPath), /malformed JSON/i)
  })
})

describe('Native Node.js HTTP Server (integration tests)', () => {
  test('GET / returns server info with JSON content type', async () => {
    const res = await fetch(`${baseUrl}/`)
    assert.equal(res.status, 200)
    assert.equal(res.headers.get('content-type'), 'application/json; charset=utf-8')
    const data = await res.json()
    assert.equal(data.mode, 'read-only')
  })

  test('GET /health returns { status: "UP" }', async () => {
    const res = await fetch(`${baseUrl}/health`)
    assert.equal(res.status, 200)
    assert.deepEqual(await res.json(), { status: 'UP' })
  })

  test('GET /api/students returns all 5 students', async () => {
    const res = await fetch(`${baseUrl}/api/students`)
    assert.equal(res.status, 200)
    const list = await res.json()
    assert.equal(list.length, 5)
  })

  test('GET /api/students/101 returns Arjun Kumar', async () => {
    const res = await fetch(`${baseUrl}/api/students/101`)
    assert.equal(res.status, 200)
    const student = await res.json()
    assert.equal(student.studentName, 'Arjun Kumar')
  })

  test('GET /api/students/999 returns 404 JSON', async () => {
    const res = await fetch(`${baseUrl}/api/students/999`)
    assert.equal(res.status, 404)
    assert.equal((await res.json()).error, 'Not Found')
  })

  test('GET /api/students/abc returns 400 Bad Request', async () => {
    const res = await fetch(`${baseUrl}/api/students/abc`)
    assert.equal(res.status, 400)
    assert.equal((await res.json()).error, 'Bad Request')
  })

  test('GET /api/students/summary matches summary route (not :studentId)', async () => {
    const res = await fetch(`${baseUrl}/api/students/summary`)
    assert.equal(res.status, 200)
    const summary = await res.json()
    assert.equal(summary.totalStudents, 5)
    assert.equal(summary.averageMarks, 86.4)
  })

  test('GET /unknown returns 404 Not Found', async () => {
    const res = await fetch(`${baseUrl}/does-not-exist`)
    assert.equal(res.status, 404)
  })

  test('POST /api/students returns 405 Method Not Allowed with Allow: GET', async () => {
    const res = await fetch(`${baseUrl}/api/students`, { method: 'POST' })
    assert.equal(res.status, 405)
    assert.equal(res.headers.get('allow'), 'GET')
  })

  test('malformed data file returns 500 without leaking stack traces', async () => {
    const badFile = path.join(tempDir, 'broken.json')
    await writeFile(badFile, 'broken', 'utf8')
    const badServer = createAppServer({ dataFilePath: badFile })
    await new Promise((resolve) => badServer.listen(0, '127.0.0.1', resolve))
    try {
      const url = `http://127.0.0.1:${badServer.address().port}/api/students`
      const res = await fetch(url)
      assert.equal(res.status, 500)
      const body = await res.json()
      assert.equal(body.error, 'Internal Server Error')
      assert.ok(!JSON.stringify(body).includes('at '))
    } finally {
      await new Promise((resolve) => badServer.close(resolve))
    }
  })
})

describe('Node.js Core Fundamentals (Buffer, Streams, FS)', () => {
  test('Buffer handles Unicode multi-byte lengths safely', () => {
    const text = 'Priya — ✓'
    const buf = Buffer.from(text, 'utf8')
    assert.ok(buf.length > text.length)
    assert.equal(buf.toString('utf8'), text)
  })

  test('Streams pipeline copies student JSON byte-for-byte', async () => {
    const outPath = path.join(tempDir, 'stream-copy.json')
    await pipeline(createReadStream(DEFAULT_STUDENTS_FILE), createWriteStream(outPath))
    const [src, dst] = await Promise.all([
      readFile(DEFAULT_STUDENTS_FILE, 'utf8'),
      readFile(outPath, 'utf8'),
    ])
    assert.equal(dst, src)
  })

  test('fs/promises writes, reads, stats, and deletes a temp file', async () => {
    const dir = path.join(tempDir, 'fs-sub')
    const file = path.join(dir, 'temp.json')
    await mkdir(dir, { recursive: true })
    await writeFile(file, JSON.stringify({ ok: true }), 'utf8')
    const parsed = JSON.parse(await readFile(file, 'utf8'))
    assert.equal(parsed.ok, true)
    assert.equal((await stat(file)).isFile(), true)
    await unlink(file)
    await assert.rejects(() => stat(file))
  })
})
