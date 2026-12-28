function LoadingSpinner({ label = 'Loading...', size = 'md' }) {
  return (
    <div className={`ui-spinner-wrap ui-spinner-wrap--${size}`} role="status" aria-live="polite">
      <span className="ui-spinner" aria-hidden="true" />
      <span className="ui-spinner-label">{label}</span>
    </div>
  )
}

export default LoadingSpinner
