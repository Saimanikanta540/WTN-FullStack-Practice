import { Link, NavLink, useNavigate } from 'react-router-dom'
import useAuth from '../../hooks/useAuth.js'

const NAV_GROUPS = [
  {
    heading: 'Management',
    items: [
      { to: '/', label: 'Dashboard', end: true, icon: '▦' },
      { to: '/students', label: 'Students', protected: true, icon: '◉' },
      { to: '/students/register', label: 'Register Student', protected: true, icon: '＋' },
      { to: '/students/summary', label: 'Summary', protected: true, icon: '◫' },
    ],
  },
  {
    heading: 'Academics',
    items: [
      { to: '/courses', label: 'Courses', icon: '▤' },
      { to: '/marks', label: 'Marks & Events', icon: '◈' },
    ],
  },
  {
    heading: 'Resources',
    items: [
      { to: '/learning-lab', label: 'Learning Lab', icon: '◇' },
      { to: '/about', label: 'About', icon: 'ⓘ' },
    ],
  },
]

function Sidebar({ isOpen, onClose }) {
  const { user, isAuthenticated, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    onClose?.()
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <>
      {isOpen && (
        <div
          className="edu-sidebar-backdrop"
          aria-hidden="true"
          onClick={onClose}
        />
      )}

      <aside
        id="edu-sidebar"
        className={`edu-sidebar ${isOpen ? 'edu-sidebar--open' : ''}`}
        aria-label="Sidebar navigation"
      >
        <div className="edu-sidebar-brand">
          <Link to="/" className="edu-brand-link" onClick={onClose}>
            <span className="edu-brand-mark" aria-hidden="true">
              EM
            </span>
            <div>
              <span className="edu-brand-title">EduManage</span>
              <span className="edu-brand-sub">Student Management</span>
            </div>
          </Link>
          <button
            type="button"
            className="edu-sidebar-close"
            onClick={onClose}
            aria-label="Close sidebar menu"
          >
            &times;
          </button>
        </div>

        <nav className="edu-sidebar-nav" aria-label="Primary navigation">
          {NAV_GROUPS.map((group) => (
            <div key={group.heading} className="edu-nav-group">
              <p className="edu-nav-heading">{group.heading}</p>
              {group.items.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={onClose}
                  className={({ isActive }) =>
                    `edu-nav-link ${isActive ? 'edu-nav-link--active' : ''}`
                  }
                >
                  <span className="edu-nav-icon" aria-hidden="true">
                    {item.icon}
                  </span>
                  <span className="edu-nav-label">{item.label}</span>
                  {item.protected && !isAuthenticated && (
                    <span
                      className="edu-nav-lock"
                      aria-label="Login required"
                      title="Login required"
                    >
                      &#128274;
                    </span>
                  )}
                </NavLink>
              ))}
            </div>
          ))}
        </nav>

        <div className="edu-sidebar-footer">
          {isAuthenticated ? (
            <div className="edu-user-box" data-testid="sidebar-user">
              <div className="edu-user-avatar" aria-hidden="true">
                {user.name
                  .split(/\s+/)
                  .slice(0, 2)
                  .map((p) => p[0])
                  .join('')
                  .toUpperCase()}
              </div>
              <div className="edu-user-info">
                <p className="edu-user-name">{user.name}</p>
                <p className="edu-user-role">Simulated Demo Auth</p>
              </div>
              <button
                type="button"
                className="btn btn-outline btn--sm edu-sidebar-logout"
                onClick={handleLogout}
                data-testid="logout-btn"
              >
                Logout
              </button>
            </div>
          ) : (
            <Link
              to="/login"
              className="btn btn-secondary btn--full"
              onClick={onClose}
              data-testid="sidebar-login"
            >
              Sign In (Demo)
            </Link>
          )}
        </div>
      </aside>
    </>
  )
}

export default Sidebar
