import { useRef, useState } from 'react'

function RefDemo() {
  // Demo A: Programmatic focus
  const focusInputRef = useRef(null)
  const [focusStatus, setFocusStatus] = useState('Not focused yet.')

  // Demo B: Uncontrolled input read via ref
  const uncontrolledInputRef = useRef(null)
  const [readResult, setReadResult] = useState(null)

  // Demo C: DOM element scroll & dimension measurement
  const targetCardRef = useRef(null)
  const [dimensions, setDimensions] = useState(null)
  const [scrollMessage, setScrollMessage] = useState('Click a button below to interact with this card via ref.')

  const handleFocusInput = () => {
    focusInputRef.current?.focus()
    const isFocused = document.activeElement === focusInputRef.current
    setFocusStatus(isFocused ? 'Input is now focused via inputRef.current?.focus().' : 'Focus attempted.')
  }

  const handleReadValue = () => {
    const rawValue = uncontrolledInputRef.current?.value ?? ''
    const trimmed = rawValue.trim()
    setReadResult({
      isEmpty: trimmed === '',
      text: trimmed === '' ? 'Input is empty — nothing entered.' : rawValue,
    })
  }

  const handleResetUncontrolled = () => {
    if (uncontrolledInputRef.current) {
      uncontrolledInputRef.current.value = ''
    }
    setReadResult(null)
  }

  const handleScrollToCard = () => {
    targetCardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    setScrollMessage('Scrolled smoothly to this referenced card element.')
  }

  const handleMeasureCard = () => {
    const rect = targetCardRef.current?.getBoundingClientRect()
    if (!rect) return
    setDimensions({
      width: Math.round(rect.width),
      height: Math.round(rect.height),
    })
    setScrollMessage('Measured live element dimensions using getBoundingClientRect().')
  }

  return (
    <section id="refs" className="interactive-section" aria-labelledby="refs-heading">
      <div className="section-header">
        <div>
          <p className="section-eyebrow">Exercise 2 — Mutable Refs &amp; DOM Access</p>
          <h2 id="refs-heading" className="section-title">
            React <code>useRef</code> Demonstrations
          </h2>
          <p className="section-subtitle">
            Three independent examples showing programmatic focus, uncontrolled input reading, and
            direct DOM measurement using <code>useRef</code> instead of{' '}
            <code>document.querySelector</code>.
          </p>
        </div>
        <span className="count-pill">3 Ref Demos</span>
      </div>

      <div className="events-grid">
        {/* Demo A: Focus Input */}
        <article className="panel-card demo-card">
          <div className="demo-card-head">
            <span className="demo-tag">Demo A</span>
            <h3 className="demo-card-title">Focus an Input</h3>
          </div>
          <p className="demo-card-desc">
            Uses <code>const focusInputRef = useRef(null)</code> and calls{' '}
            <code>focusInputRef.current?.focus()</code> on button click.
          </p>

          <div className="field-group">
            <label htmlFor="ref-focus-input">Target Text Input</label>
            <input
              ref={focusInputRef}
              id="ref-focus-input"
              type="text"
              placeholder="Click Focus Input to move cursor here"
              onFocus={() => setFocusStatus('Input currently has browser focus.')}
              onBlur={() => setFocusStatus('Input lost browser focus.')}
            />
          </div>

          <p className="event-message" data-testid="ref-focus-status" aria-live="polite">
            {focusStatus}
          </p>

          <div className="button-group button-group--start">
            <button type="button" className="btn btn-primary" onClick={handleFocusInput}>
              Focus Input
            </button>
          </div>
        </article>

        {/* Demo B: Uncontrolled Input */}
        <article className="panel-card demo-card">
          <div className="demo-card-head">
            <span className="demo-tag">Demo B</span>
            <h3 className="demo-card-title">Read Uncontrolled Value</h3>
          </div>
          <p className="demo-card-desc">
            Typing does <strong>not</strong> update React state on every keystroke. The current
            value is read only when <strong>Read Value</strong> is clicked via{' '}
            <code>ref.current.value</code>.
          </p>

          <div className="field-group">
            <label htmlFor="ref-uncontrolled-input">Uncontrolled Input</label>
            <input
              ref={uncontrolledInputRef}
              id="ref-uncontrolled-input"
              type="text"
              defaultValue=""
              placeholder="Type text, then click Read Value"
            />
          </div>

          <div className="live-preview-box" aria-live="polite">
            <div className="preview-row">
              <span className="preview-label">Retrieved Value:</span>
              <span
                className={`preview-value ${readResult?.isEmpty ? 'text-muted' : ''}`}
                data-testid="ref-read-value"
              >
                {readResult ? readResult.text : 'Click "Read Value" to inspect.'}
              </span>
            </div>
          </div>

          <div className="button-group button-group--start">
            <button type="button" className="btn btn-primary" onClick={handleReadValue}>
              Read Value
            </button>
            <button type="button" className="btn btn-outline" onClick={handleResetUncontrolled}>
              Clear
            </button>
          </div>
        </article>

        {/* Demo C: Access DOM Element */}
        <article className="panel-card demo-card demo-card--wide">
          <div className="demo-card-head">
            <span className="demo-tag">Demo C</span>
            <h3 className="demo-card-title">Scroll &amp; Measure DOM Element</h3>
          </div>

          <div ref={targetCardRef} className="ref-target-card" data-testid="ref-target-card">
            <div className="ref-target-content">
              <p className="sample-label">Referenced Element</p>
              <h4 className="ref-target-title">Student Analytics Preview Container</h4>
              <p className="ref-target-text">{scrollMessage}</p>
            </div>
            <div className="ref-dimensions-group" aria-live="polite">
              <div className="dim-box">
                <span className="dim-label">Width</span>
                <span className="dim-value" data-testid="ref-width">
                  {dimensions ? `${dimensions.width}px` : '—'}
                </span>
              </div>
              <div className="dim-box">
                <span className="dim-label">Height</span>
                <span className="dim-value" data-testid="ref-height">
                  {dimensions ? `${dimensions.height}px` : '—'}
                </span>
              </div>
            </div>
          </div>

          <div className="button-group button-group--start">
            <button type="button" className="btn btn-primary" onClick={handleScrollToCard}>
              Scroll to Element
            </button>
            <button type="button" className="btn btn-secondary" onClick={handleMeasureCard}>
              Read Dimensions
            </button>
          </div>
        </article>
      </div>

      <div className="info-box info-box--spaced">
        <h3 className="info-box-title">Key Takeaways: <code>useRef</code> vs. <code>useState</code></h3>
        <div className="concepts-two-col">
          <p className="info-box-text">
            <strong>What <code>useRef</code> stores:</strong> A mutable plain object{' '}
            <code>{'{ current: initialValue }'}</code> that persists for the entire lifetime of the
            component. Updating <code>ref.current</code> does <strong>not</strong> trigger a
            re-render, making it ideal for DOM references, focus management, scrolling, and timer
            IDs.
          </p>
          <p className="info-box-text">
            <strong>Controlled vs. uncontrolled inputs:</strong> Controlled inputs keep their value
            in React state (<code>value</code> + <code>onChange</code>) for live validation and
            previews. Uncontrolled inputs let the DOM hold the value and read it on demand via a
            ref. Prefer <code>useState</code> whenever the UI must visually re-render on change.
          </p>
        </div>
      </div>
    </section>
  )
}

export default RefDemo
