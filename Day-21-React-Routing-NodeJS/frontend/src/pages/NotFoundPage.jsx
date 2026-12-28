import { Link, useLocation } from 'react-router-dom'

function NotFoundPage() {
  const location = useLocation()

  return (
    <section className="not-found-section" data-testid="not-found-page">
      <article className="panel-card not-found-card">
        <p className="not-found-code">404</p>
        <h1 className="not-found-title">Page Not Found</h1>
        <p className="not-found-text">
          No route matches <code>{location.pathname}</code>. Please check the URL or return to the
          portal home page.
        </p>
        <div className="quick-actions">
          <Link to="/" className="btn btn-primary">
            Return Home
          </Link>
          <Link to="/courses" className="btn btn-outline">
            Browse Courses
          </Link>
        </div>
      </article>
    </section>
  )
}

export default NotFoundPage
