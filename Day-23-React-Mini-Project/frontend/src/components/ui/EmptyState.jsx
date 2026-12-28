import { Link } from 'react-router-dom'

function EmptyState({
  title = 'No Records Found',
  description = 'There are no records to display right now.',
  actionLabel,
  actionTo,
  onAction,
  testId = 'empty-state',
}) {
  return (
    <div className="ui-empty-state" data-testid={testId}>
      <div className="ui-empty-icon" aria-hidden="true">
        &#9675;
      </div>
      <h3 className="ui-empty-title">{title}</h3>
      <p className="ui-empty-text">{description}</p>
      {actionLabel && actionTo && (
        <Link to={actionTo} className="btn btn-primary btn--sm">
          {actionLabel}
        </Link>
      )}
      {actionLabel && !actionTo && typeof onAction === 'function' && (
        <button type="button" className="btn btn-outline btn--sm" onClick={onAction}>
          {actionLabel}
        </button>
      )}
    </div>
  )
}

export default EmptyState
