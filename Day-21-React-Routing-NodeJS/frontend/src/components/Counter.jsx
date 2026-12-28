import { useState } from 'react'

function Counter() {
  const [count, setCount] = useState(0)

  const handleIncrement = () => {
    setCount((previousCount) => previousCount + 1)
  }

  const handleDecrement = () => {
    setCount((previousCount) => previousCount - 1)
  }

  const handleReset = () => {
    setCount(0)
  }

  const countStatus =
    count > 0 ? 'Positive value' : count < 0 ? 'Negative value' : 'Initial zero value'

  return (
    <section id="counter" className="interactive-section" aria-labelledby="counter-heading">
      <div className="section-header">
        <div>
          <p className="section-eyebrow">Exercise 2 — Local State</p>
          <h2 id="counter-heading" className="section-title">
            Counter Application
          </h2>
          <p className="section-subtitle">
            Demonstrates independent component state with <code>useState(0)</code> and functional
            updates so rapid clicks always compute from the latest state.
          </p>
        </div>
        <span className="count-pill">useState Hook</span>
      </div>

      <div className="panel-card counter-layout">
        <div className="counter-display-panel">
          <p className="counter-label">Current Count</p>
          <p className="counter-value" data-testid="counter-value" aria-live="polite">
            {count}
          </p>
          <p className="counter-status">{countStatus}</p>

          <div className="button-group" role="group" aria-label="Counter controls">
            <button
              type="button"
              className="btn btn-primary"
              onClick={handleIncrement}
            >
              Increment
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={handleDecrement}
            >
              Decrement
            </button>
            <button
              type="button"
              className="btn btn-outline"
              onClick={handleReset}
            >
              Reset
            </button>
          </div>
        </div>

        <div className="info-box">
          <h3 className="info-box-title">How useState works here</h3>
          <p className="info-box-text">
            Calling <code>useState(0)</code> creates a state value (<code>count</code>) and an
            updater function (<code>setCount</code>) scoped to this component. Each button click
            calls <code>setCount</code>, prompting React to re-render only the updated count
            display without touching the DOM manually.
          </p>
          <pre className="code-snippet">
            <code>{`const [count, setCount] = useState(0)
setCount((previousCount) => previousCount + 1)`}</code>
          </pre>
        </div>
      </div>
    </section>
  )
}

export default Counter
