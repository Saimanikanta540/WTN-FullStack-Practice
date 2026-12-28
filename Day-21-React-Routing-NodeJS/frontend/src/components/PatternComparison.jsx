function PatternComparison() {
  return (
    <div className="pattern-comparison-section" id="pattern-comparison">
      <div className="section-header">
        <div>
          <p className="section-eyebrow">Exercise 4 — Pattern Comparison</p>
          <h3 className="subsection-title">Normal Components vs. HOC vs. Render Props</h3>
          <p className="section-subtitle">
            Understanding how each React composition pattern shares logic, customizes UI, and fits
            alongside modern custom hooks.
          </p>
        </div>
        <span className="featured-pill">Architecture Guide</span>
      </div>

      <div className="panel-card comparison-table-card">
        <div className="table-scroll">
          <table className="comparison-table">
            <thead>
              <tr>
                <th>Aspect</th>
                <th>Normal Component</th>
                <th>Higher Order Component (HOC)</th>
                <th>Render Props</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>Purpose</strong></td>
                <td>Receives props and renders UI directly.</td>
                <td>Receives a component and returns an enhanced component.</td>
                <td>Receives a function prop that decides how state/behavior is rendered.</td>
              </tr>
              <tr>
                <td><strong>Syntax</strong></td>
                <td><code>{'<CourseCard {...props} />'}</code></td>
                <td><code>{'const Logged = withLogger(List)'}</code></td>
                <td><code>{'<CounterProvider render={...} />'}</code></td>
              </tr>
              <tr>
                <td><strong>Data Flow</strong></td>
                <td>Explicit parent-to-child props.</td>
                <td>Props forwarded via spread (<code>{'{...props}'}</code>).</td>
                <td>State/callbacks passed into consumer&apos;s render callback.</td>
              </tr>
              <tr>
                <td><strong>Logic Reuse</strong></td>
                <td>UI reuse; logic must be lifted or extracted.</td>
                <td>Cross-cutting concerns wrapped around multiple components.</td>
                <td>Stateful logic reused across completely different UIs.</td>
              </tr>
              <tr>
                <td><strong>UI Customization</strong></td>
                <td>Controlled by props and <code>children</code>.</td>
                <td>Preserves wrapped component&apos;s UI as-is.</td>
                <td>Full consumer control over markup and layout.</td>
              </tr>
              <tr>
                <td><strong>Composition</strong></td>
                <td>Simple JSX nesting.</td>
                <td>Multiple HOCs can nest wrapper layers.</td>
                <td>Deep callback nesting if chained extensively.</td>
              </tr>
              <tr>
                <td><strong>Advantages</strong></td>
                <td>Simple, explicit, easiest to debug.</td>
                <td>Zero duplication inside wrapped components; clean separation.</td>
                <td>Dynamic runtime UI flexibility; explicit data dependencies.</td>
              </tr>
              <tr>
                <td><strong>Limitations</strong></td>
                <td>Cannot inject shared lifecycle logic automatically.</td>
                <td>Must be created outside render; potential prop name collisions.</td>
                <td>Can create nested JSX (&ldquo;wrapper hell&rdquo;) when stacked.</td>
              </tr>
              <tr>
                <td><strong>Common Uses</strong></td>
                <td>Cards, headers, tables, form inputs.</td>
                <td>Logging (<code>withLogger</code>), analytics, feature guards.</td>
                <td>Counters, search providers, tooltips, headless UI primitives.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div className="comparison-code-grid">
        <article className="panel-card code-compare-card">
          <span className="demo-tag">Normal Component</span>
          <pre className="code-snippet">
            <code>{`function CourseCard({ courseCode, courseName }) {
  return (
    <article className="course-card">
      <span>{courseCode}</span>
      <h4>{courseName}</h4>
    </article>
  )
}`}</code>
          </pre>
        </article>

        <article className="panel-card code-compare-card">
          <span className="demo-tag">HOC (withLogger)</span>
          <pre className="code-snippet">
            <code>{`const LoggedStudentList = withLogger(StudentList)
const LoggedCourseList = withLogger(CourseList)

// Inside withLogger:
function WithLogger(props) {
  useEffect(() => { /* MOUNT / UNMOUNT */ }, [])
  return <WrappedComponent {...props} />
}`}</code>
          </pre>
        </article>

        <article className="panel-card code-compare-card">
          <span className="demo-tag demo-tag--accent">Render Props</span>
          <pre className="code-snippet">
            <code>{`<CounterProvider
  render={({ count, increment, decrement, reset }) => (
    <div>
      <span>{count}</span>
      <button onClick={increment}>Increment</button>
    </div>
  )}
/>`}</code>
          </pre>
        </article>
      </div>

      <div className="info-box">
        <h4 className="info-box-title">Modern React Note: Custom Hooks</h4>
        <p className="info-box-text">
          In modern React applications, <strong>custom hooks</strong> (such as{' '}
          <code>useCounter()</code> or <code>useSearch()</code>) are often preferred for reusing
          stateful logic because they avoid extra wrapper components and deep JSX nesting. However,
          Higher Order Components and Render Props remain essential patterns to understand when
          reading existing React codebases, designing library APIs, or wrapping class/third-party
          components.
        </p>
      </div>
    </div>
  )
}

export default PatternComparison
