import { Link, useLocation } from 'react-router-dom'
import useAuth from '../../hooks/useAuth.js'

function getPageLabel(pathname) {
  if (pathname === '/') return 'Dashboard Overview'
  if (pathname === '/students') return 'Student Directory'
  if (pathname === '/students/register') return 'Register Student'
  if (pathname === '/students/summary') return 'Student Summary'
  if (/^\/students\/[^/]+\/edit$/.test(pathname)) return 'Edit Student'
  if (pathname.startsWith('/students/')) return 'Student Profile'
  if (pathname === '/courses') return 'Courses Catalog'
  if (pathname === '/marks') return 'Marks & Kafka Events'
  if (pathname === '/learning-lab') return 'React Learning Lab'
  if (pathname === '/about') return 'About EduManage'
  if (pathname === '/login') return 'Sign In'
  return 'Page Not Found'
}

function Header({ isSidebarOpen, onToggleSidebar }) {
  const { user, isAuthenticated } = useAuth()
  const { pathname } = useLocation()

  return (
    <header className="edu-topbar">
      <div className="edu-topbar-left">
        <button
          type="button"
          className="edu-menu-btn"
          onClick={onToggleSidebar}
          aria-expanded={isSidebarOpen}
          aria-controls="edu-sidebar"
          aria-label={isSidebarOpen ? 'Close navigation sidebar' : 'Open navigation sidebar'}
          data-testid="mobile-sidebar-toggle"
        >
          &#9776;
        </button>
        <div className="edu-topbar-titles">
          <span className="edu-topbar-app">EduManage</span>
          <span className="edu-topbar-sep" aria-hidden="true">/</span>
          <span className="edu-topbar-page">{getPageLabel(pathname)}</span>
        </div>
      </div>

      <div className="edu-topbar-right">
        <span className="day-badge">Day 23 Final</span>
        {isAuthenticated ? (
          <div className="edu-header-pill" data-testid="topbar-user">
            <span className="auth-user-dot" aria-hidden="true" />
            <span>{user.name}</span>
          </div>
        ) : (
          <Link to="/login" className="btn btn-primary btn--sm" data-testid="topbar-login">
            Login
          </Link>
        )}
      </div>
    </header>
  )
}

export default Header
