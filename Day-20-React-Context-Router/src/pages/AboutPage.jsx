function AboutPage() {
  return (
    <div className="page-stack" data-testid="about-page">
      <div className="section-header">
        <div>
          <p className="section-eyebrow">Public Route — /about</p>
          <h1 className="page-title">About the Student Management Portal</h1>
          <p className="section-subtitle">
            Architecture, objectives, and key limitations for Wipro TalentNext Day 20.
          </p>
        </div>
        <span className="featured-pill">Day 20 Architecture</span>
      </div>

      <div className="events-grid">
        <article className="panel-card demo-card">
          <h2 className="demo-card-title">Day-20 Objectives</h2>
          <ul className="about-list">
            <li>Organize the portal into clean multi-page routes with React Router DOM.</li>
            <li>Share students, courses, and demo authentication state via Context API.</li>
            <li>Protect <code>/students</code> with a real <code>ProtectedRoute</code> guard.</li>
            <li>Persist only the fictional demo session inside <code>sessionStorage</code>.</li>
            <li>Move earlier exercises into a dedicated <code>/learning-lab</code> route.</li>
          </ul>
        </article>

        <article className="panel-card demo-card">
          <h2 className="demo-card-title">Technologies Used</h2>
          <ul className="about-list">
            <li>React 19, JavaScript (ES6+), and JSX</li>
            <li>React Router DOM (<code>BrowserRouter</code>, <code>Routes</code>, <code>NavLink</code>, <code>Navigate</code>)</li>
            <li>Context API (<code>createContext</code>, <code>useContext</code>, custom hooks)</li>
            <li>Vite, plain CSS3 (Grid &amp; Flexbox), and ESLint</li>
            <li>No Redux, Zustand, Tailwind CSS, Axios, or backend APIs</li>
          </ul>
        </article>

        <article className="panel-card demo-card">
          <h2 className="demo-card-title">React Router &amp; Context API</h2>
          <p className="demo-card-desc">
            <code>BrowserRouter</code> enables client-side navigation without full-page reloads.
            Three focused contexts (<code>AuthProvider</code>, <code>StudentProvider</code>,{' '}
            <code>CourseProvider</code>) sit above <code>Routes</code> so shared state persists
            across page switches without prop drilling.
          </p>
        </article>

        <article className="panel-card demo-card">
          <h2 className="demo-card-title">Protected Routes &amp; Limitations</h2>
          <p className="demo-card-desc">
            <code>ProtectedRoute</code> is a <strong>frontend UI access control</strong> only — it
            redirects unauthenticated users to <code>/login</code>. It does <em>not</em> replace
            server-side authentication or authorization. Demo credentials are stored strictly for
            learning; passwords are never stored in <code>sessionStorage</code>.
          </p>
        </article>
      </div>

      <article className="panel-card demo-card">
        <h2 className="demo-card-title">State Persistence Summary</h2>
        <div className="comparison-strip comparison-strip--tight">
          <div className="comparison-note">
            <strong>Demo Auth Session:</strong> Restored from <code>sessionStorage</code> across
            page refreshes within the same tab; cleared on logout.
          </div>
          <div className="comparison-note">
            <strong>Registered Students:</strong> Kept in React state inside{' '}
            <code>StudentProvider</code> across route changes, cleared on full browser refresh.
          </div>
          <div className="comparison-note">
            <strong>Production Note:</strong> Direct URL navigation with <code>BrowserRouter</code>{' '}
            requires SPA fallback routing on the hosting server.
          </div>
        </div>
      </article>
    </div>
  )
}

export default AboutPage
