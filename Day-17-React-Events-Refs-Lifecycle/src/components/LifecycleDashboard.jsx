import { useCallback, useState } from 'react'
import ClassLifecycleDemo from './lifecycle/ClassLifecycleDemo.jsx'
import FunctionalLifecycleDemo from './lifecycle/FunctionalLifecycleDemo.jsx'

const MAX_LOG_ENTRIES = 20

function createLogEntry(source, phase, detail) {
  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    timestamp: new Date().toLocaleTimeString(),
    source,
    phase,
    detail,
  }
}

function LifecycleDashboard() {
  // Class component controls
  const [classMounted, setClassMounted] = useState(true)
  const [classValue, setClassValue] = useState(1)
  const [classMountKey, setClassMountKey] = useState(1)
  const [classLogs, setClassLogs] = useState([])
  const [classTimerStatus, setClassTimerStatus] = useState('idle')
  const [classTicks, setClassTicks] = useState(0)

  // Functional component controls
  const [funcMounted, setFuncMounted] = useState(true)
  const [funcValue, setFuncValue] = useState(1)
  const [funcMountKey, setFuncMountKey] = useState(1)
  const [funcLogs, setFuncLogs] = useState([])
  const [funcTimerStatus, setFuncTimerStatus] = useState('idle')
  const [funcTicks, setFuncTicks] = useState(0)

  const handleLog = useCallback((source, phase, detail) => {
    const entry = createLogEntry(source, phase, detail)
    if (source === 'class') {
      setClassLogs((prev) => [entry, ...prev].slice(0, MAX_LOG_ENTRIES))
    } else {
      setFuncLogs((prev) => [entry, ...prev].slice(0, MAX_LOG_ENTRIES))
    }
  }, [])

  const handleTimerTick = useCallback((source) => {
    if (source === 'class') {
      setClassTicks((prev) => prev + 1)
    } else {
      setFuncTicks((prev) => prev + 1)
    }
  }, [])

  const handleTimerStatus = useCallback((source, status) => {
    if (source === 'class') {
      setClassTimerStatus(status)
    } else {
      setFuncTimerStatus(status)
    }
  }, [])

  // Class handlers
  const mountClass = () => setClassMounted(true)
  const unmountClass = () => setClassMounted(false)
  const updateClass = () => setClassValue((prev) => prev + 1)
  const remountClass = () => {
    setClassMounted(true)
    setClassMountKey((prev) => prev + 1)
  }
  const clearClassLogs = () => setClassLogs([])

  // Functional handlers
  const mountFunc = () => setFuncMounted(true)
  const unmountFunc = () => setFuncMounted(false)
  const updateFunc = () => setFuncValue((prev) => prev + 1)
  const remountFunc = () => {
    setFuncMounted(true)
    setFuncMountKey((prev) => prev + 1)
  }
  const clearFuncLogs = () => setFuncLogs([])

  return (
    <section id="lifecycle" className="interactive-section" aria-labelledby="lifecycle-heading">
      <div className="section-header">
        <div>
          <p className="section-eyebrow">Exercises 3 &amp; 4 — Mount, Update &amp; Cleanup</p>
          <h2 id="lifecycle-heading" className="section-title">
            Lifecycle Comparison Dashboard
          </h2>
          <p className="section-subtitle">
            Side-by-side demonstration of genuine class lifecycle methods and functional{' '}
            <code>useEffect</code> setup and cleanup with bounded event logs (max {MAX_LOG_ENTRIES}{' '}
            entries).
          </p>
        </div>
        <span className="featured-pill">StrictMode Active</span>
      </div>

      <div className="lifecycle-grid">
        {/* Class Component Panel */}
        <article className="panel-card lifecycle-card" id="class-lifecycle-panel">
          <div className="lifecycle-card-header">
            <div>
              <span className="demo-tag">Class Component</span>
              <h3 className="demo-card-title">ClassLifecycleDemo</h3>
            </div>
            <div className="status-badges">
              <span
                className={`status-pill ${classMounted ? 'status-active' : 'status-unmounted'}`}
                data-testid="class-status"
              >
                {classMounted ? 'Mounted' : 'Unmounted'}
              </span>
              <span
                className={`status-pill ${classTimerStatus === 'active' ? 'status-active' : 'status-stopped'}`}
                data-testid="class-cleanup-status"
              >
                Timer: {classTimerStatus === 'active' ? 'Running' : 'Cleaned Up'}
              </span>
            </div>
          </div>

          <div className="lifecycle-controls" role="group" aria-label="Class component controls">
            <button
              type="button"
              className="btn btn-primary btn--sm"
              onClick={mountClass}
              disabled={classMounted}
            >
              Mount Class
            </button>
            <button
              type="button"
              className="btn btn-secondary btn--sm"
              onClick={updateClass}
              disabled={!classMounted}
            >
              Update Class Prop
            </button>
            <button
              type="button"
              className="btn btn-outline btn--sm"
              onClick={unmountClass}
              disabled={!classMounted}
            >
              Unmount Class
            </button>
            <button type="button" className="btn btn-outline btn--sm" onClick={remountClass}>
              Remount Class
            </button>
            <button type="button" className="btn btn-outline btn--sm" onClick={clearClassLogs}>
              Clear Class Logs
            </button>
          </div>

          <div className="lifecycle-meta-row">
            <span>
              Current Prop Value: <strong>{classValue}</strong>
            </span>
            <span>
              Total Verified Ticks: <strong data-testid="class-total-ticks">{classTicks}</strong>
            </span>
          </div>

          {classMounted ? (
            <ClassLifecycleDemo
              key={`class-${classMountKey}`}
              value={classValue}
              onLog={handleLog}
              onTimerTick={handleTimerTick}
              onTimerStatus={handleTimerStatus}
            />
          ) : (
            <div className="unmounted-placeholder" data-testid="class-unmounted-box">
              ClassLifecycleDemo is unmounted. Its timer has been cleared with{' '}
              <code>clearInterval()</code>; total ticks stay frozen while unmounted.
            </div>
          )}

          <div className="log-console" aria-label="Class lifecycle event log">
            <div className="log-console-header">
              <span>Lifecycle Event Log ({classLogs.length})</span>
              <span>Newest first</span>
            </div>
            {classLogs.length === 0 ? (
              <p className="log-empty">No lifecycle events recorded.</p>
            ) : (
              <ul className="log-list" data-testid="class-log-list">
                {classLogs.map((entry) => (
                  <li key={entry.id} className="log-item">
                    <span className="log-time">{entry.timestamp}</span>
                    <span className="log-phase">{entry.phase}</span>
                    <span className="log-detail">{entry.detail}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </article>

        {/* Functional Component Panel */}
        <article className="panel-card lifecycle-card" id="func-lifecycle-panel">
          <div className="lifecycle-card-header">
            <div>
              <span className="demo-tag demo-tag--accent">Functional Component</span>
              <h3 className="demo-card-title">FunctionalLifecycleDemo</h3>
            </div>
            <div className="status-badges">
              <span
                className={`status-pill ${funcMounted ? 'status-active' : 'status-unmounted'}`}
                data-testid="func-status"
              >
                {funcMounted ? 'Mounted' : 'Unmounted'}
              </span>
              <span
                className={`status-pill ${funcTimerStatus === 'active' ? 'status-active' : 'status-stopped'}`}
                data-testid="func-cleanup-status"
              >
                Timer: {funcTimerStatus === 'active' ? 'Running' : 'Cleaned Up'}
              </span>
            </div>
          </div>

          <div
            className="lifecycle-controls"
            role="group"
            aria-label="Functional component controls"
          >
            <button
              type="button"
              className="btn btn-primary btn--sm"
              onClick={mountFunc}
              disabled={funcMounted}
            >
              Mount Functional
            </button>
            <button
              type="button"
              className="btn btn-secondary btn--sm"
              onClick={updateFunc}
              disabled={!funcMounted}
            >
              Update Functional Prop
            </button>
            <button
              type="button"
              className="btn btn-outline btn--sm"
              onClick={unmountFunc}
              disabled={!funcMounted}
            >
              Unmount Functional
            </button>
            <button type="button" className="btn btn-outline btn--sm" onClick={remountFunc}>
              Remount Functional
            </button>
            <button type="button" className="btn btn-outline btn--sm" onClick={clearFuncLogs}>
              Clear Functional Logs
            </button>
          </div>

          <div className="lifecycle-meta-row">
            <span>
              Current Prop Value: <strong>{funcValue}</strong>
            </span>
            <span>
              Total Verified Ticks: <strong data-testid="func-total-ticks">{funcTicks}</strong>
            </span>
          </div>

          {funcMounted ? (
            <FunctionalLifecycleDemo
              key={`func-${funcMountKey}`}
              value={funcValue}
              onLog={handleLog}
              onTimerTick={handleTimerTick}
              onTimerStatus={handleTimerStatus}
            />
          ) : (
            <div className="unmounted-placeholder" data-testid="func-unmounted-box">
              FunctionalLifecycleDemo is unmounted. Its <code>useEffect</code> cleanup cleared the
              interval; total ticks stay frozen while unmounted.
            </div>
          )}

          <div className="log-console" aria-label="Functional lifecycle event log">
            <div className="log-console-header">
              <span>useEffect Event Log ({funcLogs.length})</span>
              <span>Newest first</span>
            </div>
            {funcLogs.length === 0 ? (
              <p className="log-empty">No effect events recorded.</p>
            ) : (
              <ul className="log-list" data-testid="func-log-list">
                {funcLogs.map((entry) => (
                  <li key={entry.id} className="log-item">
                    <span className="log-time">{entry.timestamp}</span>
                    <span className="log-phase">{entry.phase}</span>
                    <span className="log-detail">{entry.detail}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </article>
      </div>

      <div className="info-box info-box--spaced">
        <h3 className="info-box-title">Understanding StrictMode &amp; Lifecycle Differences</h3>
        <div className="concepts-two-col">
          <p className="info-box-text">
            <strong>React StrictMode (Development Only):</strong> <code>src/main.jsx</code> keeps{' '}
            <code>&lt;StrictMode&gt;</code> enabled. In development, React intentionally runs
            mount → cleanup → remount cycles to expose missing interval or listener cleanups.
            Production builds run each setup only once per mount.
          </p>
          <p className="info-box-text">
            <strong>Class Methods vs. <code>useEffect</code>:</strong> <code>useEffect</code> is{' '}
            <em>not</em> an exact one-to-one replacement for every class lifecycle method. Instead,
            it synchronizes a component with external systems after render and runs cleanup before
            re-running an effect or unmounting.
          </p>
        </div>
      </div>
    </section>
  )
}

export default LifecycleDashboard
