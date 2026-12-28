import { Link } from 'react-router-dom'

function Footer() {
  return (
    <footer className="edu-footer">
      <div className="edu-footer-inner">
        <div>
          <p className="edu-footer-title">EduManage — Student Management System</p>
          <p className="edu-footer-sub">WTN FullStack Practice · Day 23 Final React Mini-Project</p>
        </div>
        <div className="edu-footer-links">
          <Link to="/">Dashboard</Link>
          <Link to="/students">Students</Link>
          <Link to="/courses">Courses</Link>
          <Link to="/marks">Marks</Link>
          <Link to="/learning-lab">Learning Lab</Link>
          <Link to="/about">About</Link>
        </div>
      </div>
    </footer>
  )
}

export default Footer
