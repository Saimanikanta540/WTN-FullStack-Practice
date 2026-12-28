import { useCallback, useState } from 'react'

const API_BASE = (import.meta.env.VITE_NODE_API_URL || '').replace(/\/$/, '')

const SAMPLE_ENDPOINTS = [
  { label: 'Server Info', path: '/' },
  { label: 'Health Check', path: '/health' },
  { label: 'All Students', path: '/api/students' },
  { label: 'Summary', path: '/api/students/summary' },
  { label: 'Student #101', path: '/api/students/101' },
  { label: 'CSE Filter', path: '/api/students?department=CSE' },
  { label: 'Unknown (404)', path: '/api/students/999' },
  { label: 'Invalid ID (400)', path: '/api/students/abc' },
]

function NodeLabPage() {
  const [selectedEndpoint, setSelectedEndpoint] = useState('/api/students')
  const [loading, setLoading] = useState(false)
  const [responseInfo, setResponseInfo] = useState(null)
  const [errorMsg, setErrorMsg] = useState('')

  const fetchEndpoint = useCallback(async (endpointPath) => {
    setSelectedEndpoint(endpointPath)
    setLoading(true)
    setErrorMsg('')
    setResponseInfo(null)

    const targetUrl =
      endpointPath === '/' && !API_BASE
        ? 'http://localhost:3000/'
        : `${API_BASE}${endpointPath}`

    try {
      const response = await fetch(targetUrl, {
        headers: { Accept: 'application/json' },
      })
      const text = await response.text()
      let formatted = text
      try {
        formatted = JSON.stringify(JSON.parse(text), null, 2)
      } catch {
        // leave raw text if not JSON
      }
      setResponseInfo({
        url: targetUrl,
        status: response.status,
        statusText: response.statusText,
        contentType: response.headers.get('content-type') || 'unknown',
        body: formatted,
      })
    } catch {
      setErrorMsg(
        `Could not connect to the Node.js HTTP server at ${targetUrl}. Start the backend with "cd backend && npm start" and click Retry.`,
      )
    } finally {
      setLoading(false)
    }
  }, [])

  return (
    <div className="page-stack" data-testid="node-lab-page">
      <div className="section-header">
        <div>
          <p className="section-eyebrow">Public Route — /node-lab</p>
          <h1 className="page-title">Node.js Learning Lab</h1>
          <p className="section-subtitle">
            Native Node.js HTTP server fundamentals (zero Express/frameworks), core module demos,
            and an optional live read-only API explorer backed by static <code>students.json</code>.
          </p>
        </div>
        <span className="featured-pill">Native node:http • Port 3000</span>
      </div>

      {/* Live Read-Only API Demo Panel */}
      <article className="panel-card api-demo-card" id="live-api-panel">
        <div className="section-header">
          <div>
            <p className="section-eyebrow">Optional Live Read-Only Explorer</p>
            <h2 className="demo-card-title">Test the Native Node.js HTTP Server</h2>
            <p className="demo-card-desc">
              Uses native <code>fetch</code> against read-only endpoints. Local React registration
              state inside <code>StudentContext</code> remains separate from the backend&apos;s
              static <code>students.json</code> dataset.
            </p>
          </div>
        </div>

        <div className="endpoint-btn-group" role="group" aria-label="Sample API endpoints">
          {SAMPLE_ENDPOINTS.map((ep) => (
            <button
              key={ep.path}
              type="button"
              className={`btn btn--sm ${selectedEndpoint === ep.path && responseInfo ? 'btn-primary' : 'btn-outline'}`}
              onClick={() => fetchEndpoint(ep.path)}
              disabled={loading}
            >
              {ep.label}
            </button>
          ))}
        </div>

        {loading && (
          <div className="neutral-banner" role="status" data-testid="api-loading">
            Requesting <code>{selectedEndpoint}</code> from Node.js server...
          </div>
        )}

        {errorMsg && (
          <div className="validation-banner api-error-box" role="alert" data-testid="api-error">
            <p className="validation-title">Server Unavailable</p>
            <p className="api-error-text">{errorMsg}</p>
            <button
              type="button"
              className="btn btn-primary btn--sm"
              onClick={() => fetchEndpoint(selectedEndpoint)}
            >
              Retry Request
            </button>
          </div>
        )}

        {responseInfo && (
          <div className="api-response-wrap" data-testid="api-response">
            <div className="api-response-meta">
              <span
                className={`status-pill ${responseInfo.status >= 200 && responseInfo.status < 300 ? 'status-active' : 'status-unmounted'}`}
              >
                HTTP {responseInfo.status} {responseInfo.statusText}
              </span>
              <code className="api-meta-url">{responseInfo.url}</code>
              <span className="api-meta-type">{responseInfo.contentType}</span>
            </div>
            <pre className="json-preview api-json-box">
              <code>{responseInfo.body}</code>
            </pre>
          </div>
        )}
      </article>

      {/* Endpoints Reference Table */}
      <article className="panel-card comparison-table-card">
        <h2 className="demo-card-title table-card-heading">Native HTTP API Endpoints</h2>
        <div className="table-scroll">
          <table className="comparison-table">
            <thead>
              <tr>
                <th>Method &amp; Route</th>
                <th>Status Codes</th>
                <th>Purpose</th>
              </tr>
            </thead>
            <tbody>
              <tr><td><code>GET /</code></td><td>200</td><td>Server metadata, runtime version, endpoint list</td></tr>
              <tr><td><code>GET /health</code></td><td>200</td><td>Health check returning <code>{'{ "status": "UP" }'}</code></td></tr>
              <tr><td><code>GET /api/students</code></td><td>200, 400, 500</td><td>All 5 fictional students; supports <code>?department=</code> &amp; <code>?search=</code></td></tr>
              <tr><td><code>GET /api/students/summary</code></td><td>200, 500</td><td>Derived total, department counts, average, highest &amp; lowest marks</td></tr>
              <tr><td><code>GET /api/students/:studentId</code></td><td>200, 400, 404</td><td>Single student lookup with validation &amp; error JSON</td></tr>
              <tr><td><code>POST /api/students</code></td><td>405</td><td>Read-only guard returning <code>Allow: GET</code></td></tr>
            </tbody>
          </table>
        </div>
      </article>

      {/* Fundamentals Grid */}
      <div className="events-grid">
        <article className="panel-card demo-card">
          <span className="demo-tag">ES Modules</span>
          <h3 className="demo-card-title">Node Modules (<code>modules-demo.js</code>)</h3>
          <p className="demo-card-desc">
            Uses <code>&quot;type&quot;: &quot;module&quot;</code> for named ES imports/exports (
            <code>calculateAverage</code>, <code>formatStudentName</code>,{' '}
            <code>findStudentById</code>) and native built-in prefixes (<code>node:fs/promises</code>).
          </p>
          <pre className="code-snippet">
            <code>{`import { calculateAverage } from '../src/utils/studentUtils.js'
// Verified output: Average Marks = 86.4`}</code>
          </pre>
        </article>

        <article className="panel-card demo-card">
          <span className="demo-tag demo-tag--accent">npm</span>
          <h3 className="demo-card-title">Scripts &amp; Zero Third-Party Deps</h3>
          <p className="demo-card-desc">
            <code>backend/package.json</code> uses zero external packages — only built-in Node.js
            modules and scripts (<code>start</code>, <code>dev --watch</code>, <code>test</code>,{' '}
            <code>demos</code>).
          </p>
          <pre className="code-snippet">
            <code>{`"scripts": {
  "start": "node src/server.js",
  "dev": "node --watch src/server.js",
  "test": "node --test"
}`}</code>
          </pre>
        </article>

        <article className="panel-card demo-card">
          <span className="demo-tag">Buffer</span>
          <h3 className="demo-card-title">Binary Data &amp; UTF-8 (<code>buffer-demo.js</code>)</h3>
          <p className="demo-card-desc">
            Demonstrates <code>Buffer.from()</code>, zero-filled <code>Buffer.alloc()</code>,{' '}
            <code>Buffer.concat()</code>, and Unicode byte length (<code>&quot;Priya Sharma — ECE ✓&quot;</code>: 20 chars vs 24 UTF-8 bytes).
          </p>
          <pre className="code-snippet">
            <code>{`const buf = Buffer.from('Priya Sharma — ECE ✓', 'utf8')
// .length = 20 chars, Buffer.byteLength = 24 bytes`}</code>
          </pre>
        </article>

        <article className="panel-card demo-card">
          <span className="demo-tag demo-tag--accent">Streams</span>
          <h3 className="demo-card-title">Memory-Efficient Pipelines (<code>streams-demo.js</code>)</h3>
          <p className="demo-card-desc">
            Streams <code>students.json</code> in 128-byte chunks (6 chunks, 703 bytes) via{' '}
            <code>pipeline()</code> to an ignored runtime output file and verifies byte-for-byte
            equality.
          </p>
          <pre className="code-snippet">
            <code>{`await pipeline(
  createReadStream(sourceFile),
  createWriteStream(outputFile)
)`}</code>
          </pre>
        </article>

        <article className="panel-card demo-card demo-card--wide">
          <span className="demo-tag">fs/promises</span>
          <h3 className="demo-card-title">Asynchronous File System (<code>filesystem-demo.js</code>)</h3>
          <p className="demo-card-desc">
            Creates an ignored <code>backend/.runtime/</code> directory, writes and reads a JSON
            file, appends a timestamped log line, checks file size with <code>stat()</code>, and
            deletes the temporary JSON file using non-blocking async APIs.
          </p>
        </article>
      </div>
    </div>
  )
}

export default NodeLabPage
