function SuccessMessage({
  title = 'Success',
  message,
  onDismiss,
  action,
  testId = 'success-message',
}) {
  if (!message) {
    return null
  }

  return (
    <div className="ui-alert ui-alert--success" role="status" aria-live="polite" data-testid={testId}>
      <div className="ui-alert-body">
        <p className="ui-alert-title">{title}</p>
        <p className="ui-alert-text">{message}</p>
        {action && <div className="ui-alert-links">{action}</div>}
      </div>
      {typeof onDismiss === 'function' && (
        <button
          type="button"
          className="btn btn-outline btn--sm ui-alert-action"
          onClick={onDismiss}
          aria-label="Dismiss message"
        >
          Dismiss
        </button>
      )}
    </div>
  )
}

export default SuccessMessage
