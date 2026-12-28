function ErrorMessage({
  title = 'Unable to complete request',
  message,
  onRetry,
  retryLabel = 'Retry',
  testId = 'error-message',
}) {
  if (!message) {
    return null
  }

  return (
    <div className="ui-alert ui-alert--error" role="alert" data-testid={testId}>
      <div className="ui-alert-body">
        <p className="ui-alert-title">{title}</p>
        <p className="ui-alert-text">{message}</p>
      </div>
      {typeof onRetry === 'function' && (
        <button type="button" className="btn btn-outline btn--sm ui-alert-action" onClick={onRetry}>
          {retryLabel}
        </button>
      )}
    </div>
  )
}

export default ErrorMessage
