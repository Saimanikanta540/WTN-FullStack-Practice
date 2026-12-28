import { useState, useSyncExternalStore } from 'react'
import {
  clearComponentLogs,
  getComponentLogs,
  MAX_LOG_EVENTS,
  subscribeComponentLogs,
} from '../utils/componentLogger.js'

const LOG_FILTERS = ['All Events', 'StudentList', 'CourseList']

function getEventBadgeClass(eventType) {
  if (eventType === 'MOUNT') {
    return 'log-event-badge log-event-mount'
  }
  if (eventType === 'UNMOUNT') {
    return 'log-event-badge log-event-unmount'
  }
  return 'log-event-badge log-event-update'
}

function LoggerPanel() {
  const [activeFilter, setActiveFilter] = useState('All Events')
  const logs = useSyncExternalStore(subscribeComponentLogs, getComponentLogs)

  const filteredLogs =
    activeFilter === 'All Events'
      ? logs
      : logs.filter((entry) => entry.componentName === activeFilter)

  return (
    <article className="panel-card logger-panel" id="logger-panel" aria-labelledby="logger-heading">
      <div className="logger-panel-head">
        <div>
          <p className="section-eyebrow">Shared External Event Store</p>
          <h3 id="logger-heading" className="demo-card-title">
            Component Logger Dashboard
          </h3>
          <p className="demo-card-desc">
            Subscribed via <code>useSyncExternalStore</code> (bounded to {MAX_LOG_EVENTS} events).
            Only non-sensitive metadata is recorded — no emails, roll numbers, or full student
            objects.
          </p>
        </div>
        <span className="count-pill" data-testid="logger-total-count">
          {logs.length} {logs.length === 1 ? 'Event' : 'Events'} Total
        </span>
      </div>

      <div className="logger-toolbar">
        <div className="logger-filters" role="group" aria-label="Filter logger events">
          {LOG_FILTERS.map((filterName) => (
            <button
              key={filterName}
              type="button"
              className={`btn btn--sm ${activeFilter === filterName ? 'btn-primary' : 'btn-outline'}`}
              onClick={() => setActiveFilter(filterName)}
              aria-pressed={activeFilter === filterName}
            >
              {filterName}
            </button>
          ))}
        </div>
        <button
          type="button"
          className="btn btn-outline btn--sm"
          onClick={clearComponentLogs}
          disabled={logs.length === 0}
        >
          Clear Logs
        </button>
      </div>

      <div className="log-console log-console--lg" aria-label="HOC lifecycle events">
        <div className="log-console-header">
          <span>
            Showing {filteredLogs.length} of {logs.length} logged event
            {logs.length === 1 ? '' : 's'} ({activeFilter})
          </span>
          <span>StrictMode dev logs included</span>
        </div>

        {filteredLogs.length === 0 ? (
          <p className="log-empty" data-testid="logger-empty">
            No {activeFilter === 'All Events' ? '' : `${activeFilter} `}events recorded yet. Mount,
            filter, unmount, or remount a wrapped component above to generate real events.
          </p>
        ) : (
          <ul className="log-list log-list--lg" data-testid="logger-event-list">
            {filteredLogs.map((entry) => (
              <li key={entry.id} className="log-item log-item--hoc">
                <span className="log-time">{entry.timestamp}</span>
                <span className="log-component">{entry.componentName}</span>
                <span className={getEventBadgeClass(entry.eventType)}>{entry.eventType}</span>
                <span className="log-detail">{entry.meta}</span>
              </li>
            ))}
          </ul>
        )}
      </div>

      <p className="logger-strictmode-note">
        <strong>StrictMode Note:</strong> Because <code>src/main.jsx</code> preserves{' '}
        <code>&lt;StrictMode&gt;</code>, development mode intentionally performs an extra{' '}
        <code>MOUNT → UNMOUNT → MOUNT</code> cycle on initial load to verify effect cleanup.
      </p>
    </article>
  )
}

export default LoggerPanel
