import { useEffect, useRef } from 'react'

function ConfirmDialog({
  isOpen,
  title = 'Confirm Deletion',
  studentName,
  studentId,
  message,
  confirmLabel = 'Confirm Delete',
  pendingLabel = 'Deleting...',
  isPending = false,
  error = null,
  onConfirm,
  onCancel,
}) {
  const cancelBtnRef = useRef(null)

  useEffect(() => {
    if (!isOpen) {
      return undefined
    }
    cancelBtnRef.current?.focus()
    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && !isPending) {
        onCancel?.()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, isPending, onCancel])

  if (!isOpen) {
    return null
  }

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
      data-testid="confirm-delete-dialog"
    >
      <div className="modal-card">
        <h2 id="confirm-dialog-title" className="modal-title">
          {title}
        </h2>
        <p className="modal-text">
          {message ||
            'This action permanently deletes the student record from the backend MySQL database.'}
        </p>
        <dl className="modal-record-summary">
          <div>
            <dt>Student Name</dt>
            <dd data-testid="confirm-student-name">{studentName || 'Unknown'}</dd>
          </div>
          <div>
            <dt>Student ID</dt>
            <dd data-testid="confirm-student-id">{studentId}</dd>
          </div>
        </dl>

        {error && (
          <div className="ui-alert ui-alert--error modal-error" role="alert">
            <div className="ui-alert-body">
              <p className="ui-alert-text">{error}</p>
            </div>
          </div>
        )}

        <div className="modal-actions">
          <button
            ref={cancelBtnRef}
            type="button"
            className="btn btn-outline"
            onClick={onCancel}
            disabled={isPending}
            data-testid="cancel-delete-btn"
          >
            Cancel
          </button>
          <button
            type="button"
            className="btn btn-danger"
            onClick={onConfirm}
            disabled={isPending}
            data-testid="confirm-delete-btn"
          >
            {isPending ? pendingLabel : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}

export default ConfirmDialog
