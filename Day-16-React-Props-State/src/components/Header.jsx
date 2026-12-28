function Header() {
  const brandCode = 'SM'
  const appTitle = 'Student Management System'
  const trackLabel = 'Wipro TalentNext frontend practice'
  const dayLabel = 'Day 16'

  return (
    <header className="site-header">
      <div className="container header-inner">
        <div className="brand">
          <div className="brand-mark" aria-hidden="true">
            {brandCode}
          </div>
          <div className="brand-text">
            <div className="brand-title-row">
              <span className="brand-title">{appTitle}</span>
              <span className="day-badge">{dayLabel}</span>
            </div>
            <p className="brand-subtitle">{trackLabel}</p>
          </div>
        </div>

        <nav className="site-nav" aria-label="Page sections">
          <a href="#welcome">Overview</a>
          <a href="#counter">Counter</a>
          <a href="#calculator">Calculator</a>
          <a href="#search">Directory</a>
          <a href="#student-details">Details</a>
        </nav>
      </div>
    </header>
  )
}

export default Header
