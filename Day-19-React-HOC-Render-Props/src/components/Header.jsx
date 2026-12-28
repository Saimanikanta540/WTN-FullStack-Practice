function Header() {
  const brandCode = 'SM'
  const appTitle = 'Student Management System'
  const trackLabel = 'Wipro TalentNext frontend practice'
  const dayLabel = 'Day 19'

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
          <a href="#reusability-lab">HOC &amp; RP</a>
          <a href="#render-props">Render Props</a>
          <a href="#registration">Register</a>
          <a href="#search">Search</a>
        </nav>
      </div>
    </header>
  )
}

export default Header
