import { Link } from 'react-router-dom'

function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-inner">
        <div className="footer-brand">
          <p className="footer-title">WTN FullStack Practice</p>
          <p className="footer-subtitle">Student Management Portal — Day 22</p>
        </div>
        <div className="footer-links">
          <Link to="/">Home</Link>
          <Link to="/students">Students</Link>
          <Link to="/courses">Courses</Link>
          <Link to="/marks">Marks</Link>
          <Link to="/about">About</Link>
        </div>
        <p className="footer-meta">React + Spring Boot Microservices + MySQL</p>
      </div>
    </footer>
  )
}

export default Footer
