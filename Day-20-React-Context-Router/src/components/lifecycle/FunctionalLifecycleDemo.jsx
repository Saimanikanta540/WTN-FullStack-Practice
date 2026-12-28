import { useEffect, useRef, useState } from 'react'

function FunctionalLifecycleDemo({ value, onLog, onTimerTick, onTimerStatus }) {
  const [elapsedSeconds, setElapsedSeconds] = useState(0)
  const previousValueRef = useRef(null)

  // Mount & timer cleanup effect (runs once per mount with stable callbacks)
  useEffect(() => {
    onLog('functional', 'useEffect [] (setup)', 'Mounted — starting 1-second interval timer.')
    onTimerStatus('functional', 'active')

    const intervalId = setInterval(() => {
      setElapsedSeconds((previousSeconds) => previousSeconds + 1)
      onTimerTick('functional')
    }, 1000)

    return () => {
      clearInterval(intervalId)
      onTimerStatus('functional', 'cleaned')
      onLog(
        'functional',
        'useEffect [] (cleanup)',
        'Cleared interval timer before unmount or StrictMode check.',
      )
    }
  }, [onLog, onTimerTick, onTimerStatus])

  // Dependency-driven effect (runs on initial mount AND whenever value changes)
  useEffect(() => {
    const previousValue = previousValueRef.current
    if (previousValue === null) {
      onLog(
        'functional',
        'useEffect [value] (setup)',
        `Initial mount sync with value="${value}" (runs on mount & on change).`,
      )
    } else if (previousValue === value) {
      onLog(
        'functional',
        'useEffect [value] (setup)',
        `Re-synchronized with value="${value}" (StrictMode development check).`,
      )
    } else {
      onLog(
        'functional',
        'useEffect [value] (setup)',
        `Dependency "value" changed: ${previousValue} → ${value}`,
      )
    }
    previousValueRef.current = value

    return () => {
      onLog(
        'functional',
        'useEffect [value] (cleanup)',
        `Cleanup ran for previous value="${value}".`,
      )
    }
  }, [value, onLog])

  return (
    <div className="lifecycle-instance" data-testid="functional-lifecycle-instance">
      <div className="instance-metrics">
        <div className="instance-metric">
          <span className="metric-label">Dependency Value</span>
          <span className="metric-value" data-testid="func-prop-value">
            {value}
          </span>
        </div>
        <div className="instance-metric">
          <span className="metric-label">Timer</span>
          <span className="metric-value" data-testid="func-timer-value">
            {elapsedSeconds}s
          </span>
        </div>
      </div>
      <div className="instance-footer">
        <span className="render-badge">Hook: useEffect ([], [value])</span>
        <span className="instance-note">Runs on mount &amp; dependency change</span>
      </div>
    </div>
  )
}

export default FunctionalLifecycleDemo
