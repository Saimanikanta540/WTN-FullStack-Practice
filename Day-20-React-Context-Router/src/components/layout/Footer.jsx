import { Link } from 'react-router-dom'

function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-inner">
        <div className="footer-brand">
          <p className="footer-title">WTN FullStack Practice</p>
          <p className="footer-subtitle">Student Management Portal — Day 20</p>
        </div>
        <div className="footer-links">
          <Link to="/">Home</Link>
          <Link to="/courses">Courses</Link>
          <Link to="/about">About</Link>
          <Link to="/learning-lab">Learning Lab</Link>
        </div>
        <p className="footer-meta">Context API &amp; React Router</p>
      </div>
    </footer>
  )
}

export default Footer
