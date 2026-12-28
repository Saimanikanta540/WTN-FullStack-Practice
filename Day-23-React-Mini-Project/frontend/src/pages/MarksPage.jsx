import { useCallback, useEffect, useState } from 'react'
import { getAllMarks, getRecentStudentEvents } from '../api/marksApi.js'
import { isAbortError } from '../api/httpClient.js'
import LoadingSkeleton from '../components/ui/LoadingSkeleton.jsx'
import ErrorMessage from '../components/ui/ErrorMessage.jsx'
import EmptyState from '../components/ui/EmptyState.jsx'

function MarksPage() {
  const [marks, setMarks] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const [events, setEvents] = useState([])
  const [eventsError, setEventsError] = useState(null)
  const [eventsLoading, setEventsLoading] = useState(true)

  const loadData = useCallback(async (signal) => {
    setLoading(true)
    setEventsLoading(true)
    setError(null)
    setEventsError(null)

    try {
      const marksData = await getAllMarks({ signal })
      setMarks(Array.isArray(marksData) ? marksData : [])
    } catch (err) {
      if (isAbortError(err)) return
      setError(err)
      setMarks([])
    } finally {
      setLoading(false)
    }

    try {
      const eventsData = await getRecentStudentEvents({ signal })
      setEvents(Array.isArray(eventsData) ? eventsData : [])
    } catch (err) {
      if (isAbortError(err)) return
      setEventsError(err.message || 'Unable to load Kafka event history.')
      setEvents([])
    } finally {
      setEventsLoading(false)
    }
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    loadData(controller.signal)
    return () => controller.abort()
  }, [loadData])

  return (
    <div className="page-stack" data-testid="marks-page">
      <div className="section-header section-header--inline">
        <div>
          <p className="section-eyebrow">Marks Service — marksdb.marks &amp; Kafka Consumer</p>
          <h1 className="page-title">Marks &amp; Registration Events</h1>
          <p className="section-subtitle">
            Read-only integration with <code>GET /api/marks</code> and recent in-memory Kafka
            events from <code>GET /api/marks/events</code>.
          </p>
        </div>
        <button type="button" className="btn btn-outline btn--sm" onClick={() => loadData()}>
          Refresh Marks
        </button>
      </div>

      {loading && <LoadingSkeleton count={3} variant="row" />}

      {!loading && error && (
        <ErrorMessage
          title="Could not load marks records"
          message={error.message}
          onRetry={() => loadData()}
          testId="marks-error"
        />
      )}

      {!loading && !error && marks.length === 0 && (
        <EmptyState
          title="No Marks Recorded"
          description="The Marks Service responded successfully, but marksdb.marks currently has 0 records. No fictional fallback scores are displayed."
          testId="marks-empty-state"
        />
      )}

      {!loading && !error && marks.length > 0 && (
        <section className="panel-card">
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Marks ID</th>
                  <th>Student ID</th>
                  <th>Course ID</th>
                  <th>Marks</th>
                </tr>
              </thead>
              <tbody>
                {marks.map((entry) => (
                  <tr key={entry.marksId}>
                    <td>{entry.marksId}</td>
                    <td>{entry.studentId}</td>
                    <td>{entry.courseId}</td>
                    <td>{entry.marks} / 100</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Kafka Events Observation */}
      <section className="panel-card">
        <h2 className="panel-title">Observed Kafka Student Registration Events</h2>
        <p className="panel-subtitle">
          In-memory history consumed by <code>marks-service-group</code> from topic{' '}
          <code>student-events</code>. History resets when Marks Service restarts.
        </p>

        {eventsLoading ? (
          <LoadingSkeleton count={2} variant="row" />
        ) : eventsError ? (
          <ErrorMessage title="Event history unavailable" message={eventsError} />
        ) : events.length === 0 ? (
          <p className="field-hint">
            No StudentRegisteredEvent records observed in the current Marks Service session yet.
            Registering a new student will emit one after the MySQL transaction commits.
          </p>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Event Type</th>
                  <th>Student ID</th>
                  <th>Student Name</th>
                  <th>Department</th>
                  <th>Partition / Offset</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {events.map((evt) => (
                  <tr key={evt.eventId}>
                    <td><code>{evt.eventType}</code></td>
                    <td>{evt.studentId}</td>
                    <td>{evt.studentName}</td>
                    <td>{evt.department || 'Unassigned'}</td>
                    <td>p{evt.partition} / @{evt.offset}</td>
                    <td><span className="status-pill status-pill--ok">{evt.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  )
}

export default MarksPage
