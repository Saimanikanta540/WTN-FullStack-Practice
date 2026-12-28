function LoadingSkeleton({ count = 3, variant = 'card' }) {
  const items = Array.from({ length: count }, (_, idx) => idx)

  if (variant === 'row') {
    return (
      <div className="skeleton-list" role="status" aria-label="Loading records">
        {items.map((idx) => (
          <div key={idx} className="skeleton-row">
            <div className="skeleton-block skeleton-block--title" />
            <div className="skeleton-block skeleton-block--text" />
          </div>
        ))}
        <span className="sr-only">Loading data from backend...</span>
      </div>
    )
  }

  return (
    <div className="student-grid" role="status" aria-label="Loading cards">
      {items.map((idx) => (
        <div key={idx} className="skeleton-card">
          <div className="skeleton-card-top">
            <div className="skeleton-circle" />
            <div className="skeleton-lines">
              <div className="skeleton-block skeleton-block--title" />
              <div className="skeleton-block skeleton-block--short" />
            </div>
          </div>
          <div className="skeleton-block skeleton-block--text" />
          <div className="skeleton-block skeleton-block--text" />
        </div>
      ))}
      <span className="sr-only">Loading data from backend...</span>
    </div>
  )
}

export default LoadingSkeleton
