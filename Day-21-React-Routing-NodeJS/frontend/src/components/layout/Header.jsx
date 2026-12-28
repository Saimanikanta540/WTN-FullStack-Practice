import { Link } from 'react-router-dom'
import Navbar from './Navbar.jsx'

function Header() {
  return (
    <header className="site-header">
      <div className="container header-inner">
        <Link to="/" className="brand brand-link">
          <div className="brand-mark" aria-hidden="true">
            SM
          </div>
          <div className="brand-text">
            <div className="brand-title-row">
              <span className="brand-title">Student Management Portal</span>
              <span className="day-badge">Day 21</span>
            </div>
            <p className="brand-subtitle">Wipro TalentNext full-stack practice</p>
          </div>
        </Link>

        <Navbar />
      </div>
    </header>
  )
}

export default Header
