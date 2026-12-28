import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import useAuth from '../../hooks/useAuth.js'

const NAV_ITEMS = [
  { to: '/', label: 'Home', end: true },
  { to: '/students', label: 'Students', protected: true },
  { to: '/courses', label: 'Courses' },
  { to: '/about', label: 'About' },
  { to: '/learning-lab', label: 'Learning Lab' },
  { to: '/node-lab', label: 'Node.js Lab' },
]

function Navbar() {
  const { user, isAuthenticated, logout } = useAuth()
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)

  const handleLogout = () => {
    setMenuOpen(false)
    logout()
    navigate('/login', { replace: true })
  }

  const closeMenu = () => setMenuOpen(false)

  return (
    <div className="navbar-wrap">
      <button
        type="button"
        className="mobile-menu-btn"
        onClick={() => setMenuOpen((prev) => !prev)}
        aria-expanded={menuOpen}
        aria-controls="primary-navigation"
        aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
      >
        {menuOpen ? 'Close' : 'Menu'}
      </button>

      <nav
        id="primary-navigation"
        className={`site-nav ${menuOpen ? 'site-nav--open' : ''}`}
        aria-label="Primary navigation"
      >
        <div className="nav-links">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={closeMenu}
              className={({ isActive }) => `nav-link ${isActive ? 'nav-link--active' : ''}`}
            >
              <span>{item.label}</span>
              {item.protected && !isAuthenticated && (
                <span className="lock-indicator" aria-label="Protected route — login required" title="Login required">
                  &#128274;
                </span>
              )}
            </NavLink>
          ))}
        </div>

        <div className="nav-auth">
          {isAuthenticated ? (
            <>
              <div className="auth-user-pill" data-testid="navbar-user">
                <span className="auth-user-dot" aria-hidden="true" />
                <span className="auth-user-name">{user.name}</span>
                <span className="auth-user-status">Authenticated</span>
              </div>
              <button
                type="button"
                className="btn btn-outline btn--sm nav-logout-btn"
                onClick={handleLogout}
                data-testid="logout-btn"
              >
                Logout
              </button>
            </>
          ) : (
            <Link to="/login" className="btn btn-secondary btn--sm" onClick={closeMenu} data-testid="navbar-login">
              Login
            </Link>
          )}
        </div>
      </nav>
    </div>
  )
}

export default Navbar
