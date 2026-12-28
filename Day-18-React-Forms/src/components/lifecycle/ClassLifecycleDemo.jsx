import { Component } from 'react'

class ClassLifecycleDemo extends Component {
  constructor(props) {
    super(props)
    this.state = {
      elapsedSeconds: 0,
      internalUpdates: 0,
    }
    this.intervalId = null
    this.constructedAt = new Date().toLocaleTimeString()
    this.renderCount = 0
  }

  componentDidMount() {
    const { onLog, onTimerTick, onTimerStatus, value } = this.props

    onLog('class', 'constructor()', `Initialized state (value="${value}") at ${this.constructedAt}`)
    onLog('class', 'componentDidMount()', 'Mounted — starting 1-second interval timer.')
    onTimerStatus('class', 'active')

    if (this.intervalId !== null) {
      clearInterval(this.intervalId)
    }

    this.intervalId = setInterval(() => {
      this.setState((previousState) => {
        const nextSeconds = previousState.elapsedSeconds + 1
        return { elapsedSeconds: nextSeconds }
      })
      onTimerTick('class')
    }, 1000)
  }

  componentDidUpdate(prevProps, prevState) {
    const { onLog, value } = this.props

    if (prevProps.value !== value) {
      onLog(
        'class',
        'componentDidUpdate()',
        `Prop "value" changed: ${prevProps.value} → ${value}`,
      )
    }

    if (prevState.internalUpdates !== this.state.internalUpdates) {
      onLog(
        'class',
        'componentDidUpdate()',
        `State "internalUpdates" changed: ${prevState.internalUpdates} → ${this.state.internalUpdates}`,
      )
    }
  }

  componentWillUnmount() {
    const { onLog, onTimerStatus } = this.props

    if (this.intervalId !== null) {
      clearInterval(this.intervalId)
      this.intervalId = null
    }
    onTimerStatus('class', 'cleaned')
    onLog('class', 'componentWillUnmount()', 'Unmounting — cleared interval timer (cleanup complete).')
  }

  handleInternalIncrement = () => {
    this.setState((previousState) => ({
      internalUpdates: previousState.internalUpdates + 1,
    }))
  }

  render() {
    this.renderCount += 1
    const { value } = this.props
    const { elapsedSeconds, internalUpdates } = this.state

    return (
      <div className="lifecycle-instance" data-testid="class-lifecycle-instance">
        <div className="instance-metrics">
          <div className="instance-metric">
            <span className="metric-label">Prop Value</span>
            <span className="metric-value" data-testid="class-prop-value">
              {value}
            </span>
          </div>
          <div className="instance-metric">
            <span className="metric-label">Local State</span>
            <span className="metric-value" data-testid="class-state-value">
              {internalUpdates}
            </span>
          </div>
          <div className="instance-metric">
            <span className="metric-label">Timer</span>
            <span className="metric-value" data-testid="class-timer-value">
              {elapsedSeconds}s
            </span>
          </div>
        </div>

        <div className="instance-footer">
          <span className="render-badge">render() calls: {this.renderCount}</span>
          <button
            type="button"
            className="btn btn-outline btn--sm"
            onClick={this.handleInternalIncrement}
          >
            Update Local State
          </button>
        </div>
      </div>
    )
  }
}

export default ClassLifecycleDemo
