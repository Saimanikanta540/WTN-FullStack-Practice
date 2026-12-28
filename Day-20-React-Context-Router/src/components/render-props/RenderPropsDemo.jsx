import CounterProvider from './CounterProvider.jsx'
import SearchProvider from './SearchProvider.jsx'

function matchStudent(student, query) {
  return (
    student.studentName.toLowerCase().includes(query) ||
    String(student.studentId).includes(query) ||
    student.department.toLowerCase().includes(query)
  )
}

function matchCourse(course, query) {
  return (
    course.courseCode.toLowerCase().includes(query) ||
    course.courseName.toLowerCase().includes(query) ||
    course.department.toLowerCase().includes(query)
  )
}

function RenderPropsDemo({ students, courses }) {
  return (
    <div className="render-props-stack" id="render-props">
      <div className="section-header">
        <div>
          <p className="section-eyebrow">Exercise 3 — Render Props Pattern</p>
          <h3 className="subsection-title">Render Props Demonstrations</h3>
          <p className="section-subtitle">
            One reusable <code>CounterProvider</code> (bounded 0–10) delegates UI presentation to a
            consumer-supplied <code>render</code> function, powering independent views and a shared
            synchronized view.
          </p>
        </div>
        <span className="count-pill">Range: 0 to 10</span>
      </div>

      {/* Independent Provider Instances */}
      <div className="events-grid" id="rp-independent-grid">
        {/* Presentation A: Numeric Counter */}
        <CounterProvider
          render={({ count, increment, decrement, reset, isAtMin, isAtMax }) => (
            <article className="panel-card demo-card" id="rp-numeric-card">
              <div className="demo-card-head">
                <span className="demo-tag">Presentation A</span>
                <h4 className="demo-card-title">Numeric Counter (Independent)</h4>
              </div>
              <p className="demo-card-desc">
                Uses its own <code>CounterProvider</code> instance. Boundary checks clamp values
                between 0 and 10.
              </p>

              <div className="event-readout">
                <span className="readout-label">Count Value</span>
                <span className="readout-big-value" data-testid="rp-numeric-count">
                  {count}
                </span>
              </div>

              <div className="button-group button-group--start">
                <button
                  type="button"
                  className="btn btn-primary btn--sm"
                  onClick={increment}
                  disabled={isAtMax}
                >
                  Increment
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn--sm"
                  onClick={decrement}
                  disabled={isAtMin}
                >
                  Decrement
                </button>
                <button
                  type="button"
                  className="btn btn-outline btn--sm"
                  onClick={reset}
                  disabled={count === 0}
                >
                  Reset
                </button>
              </div>
            </article>
          )}
        />

        {/* Presentation B: Progress Indicator */}
        <CounterProvider
          render={({ count, increment, decrement, reset, isAtMin, isAtMax }) => {
            const progress = count * 10
            return (
              <article className="panel-card demo-card" id="rp-progress-card">
                <div className="demo-card-head">
                  <span className="demo-tag demo-tag--accent">Presentation B</span>
                  <h4 className="demo-card-title">Progress Indicator (Independent)</h4>
                </div>
                <p className="demo-card-desc">
                  Separate <code>CounterProvider</code> instance presenting the exact same logic as
                  a percentage bar (<code>count × 10%</code>).
                </p>

                <div className="rp-progress-box">
                  <div className="progress-label-row">
                    <span>Completion Progress</span>
                    <strong data-testid="rp-progress-value">{progress}%</strong>
                  </div>
                  <div
                    className="progress-track progress-track--lg"
                    role="progressbar"
                    aria-valuenow={progress}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-label={`Progress indicator: ${progress} percent`}
                  >
                    <div
                      className="progress-fill progress-fill--high"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </div>

                <div className="button-group button-group--start">
                  <button
                    type="button"
                    className="btn btn-primary btn--sm"
                    onClick={increment}
                    disabled={isAtMax}
                  >
                    Increase Progress
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary btn--sm"
                    onClick={decrement}
                    disabled={isAtMin}
                  >
                    Decrease Progress
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline btn--sm"
                    onClick={reset}
                    disabled={count === 0}
                  >
                    Reset Progress
                  </button>
                </div>
              </article>
            )
          }}
        />
      </div>

      {/* Shared State Instance */}
      <CounterProvider
        render={({ count, increment, decrement, reset, isAtMin, isAtMax }) => {
          const progress = count * 10
          return (
            <article className="panel-card rp-shared-card" id="rp-shared-card">
              <div className="demo-card-head">
                <span className="demo-tag">Shared State Instance</span>
                <h4 className="demo-card-title">Synchronized Numeric &amp; Progress Views</h4>
              </div>
              <p className="demo-card-desc">
                One single <code>CounterProvider</code> passes its state to <strong>both</strong>{' '}
                views inside the same <code>render</code> callback so they always update together.
              </p>

              <div className="rp-shared-grid">
                <div className="event-readout">
                  <span className="readout-label">Shared Count</span>
                  <span className="readout-big-value" data-testid="rp-shared-count">
                    {count}
                  </span>
                </div>
                <div className="rp-progress-box">
                  <div className="progress-label-row">
                    <span>Shared Progress</span>
                    <strong data-testid="rp-shared-progress">{progress}%</strong>
                  </div>
                  <div
                    className="progress-track progress-track--lg"
                    role="progressbar"
                    aria-valuenow={progress}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-label={`Shared progress: ${progress} percent`}
                  >
                    <div
                      className="progress-fill progress-fill--good"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </div>
              </div>

              <div className="button-group button-group--start">
                <button
                  type="button"
                  className="btn btn-primary btn--sm"
                  onClick={increment}
                  disabled={isAtMax}
                >
                  Increment Shared
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn--sm"
                  onClick={decrement}
                  disabled={isAtMin}
                >
                  Decrement Shared
                </button>
                <button
                  type="button"
                  className="btn btn-outline btn--sm"
                  onClick={reset}
                  disabled={count === 0}
                >
                  Reset Shared
                </button>
              </div>
            </article>
          )
        }}
      />

      <div className="info-box">
        <p className="info-box-text">
          <strong>Reusing logic vs. sharing state:</strong> Mounting two separate{' '}
          <code>&lt;CounterProvider /&gt;</code> elements reuses the same counter <em>logic</em>{' '}
          with completely independent state. Returning two views from a <em>single</em>{' '}
          <code>&lt;CounterProvider /&gt;</code> shares one synchronized state instance.
        </p>
      </div>

      {/* Additional Render Props Example: SearchProvider */}
      <div className="events-grid" id="rp-search-grid">
        {/* Student SearchProvider */}
        <SearchProvider
          items={students}
          matchFn={matchStudent}
          render={({ searchQuery, setSearchQuery, filteredItems, clearSearch }) => (
            <article className="panel-card demo-card" id="rp-student-search">
              <div className="demo-card-head">
                <span className="demo-tag">SearchProvider</span>
                <h4 className="demo-card-title">Reusable Student Search</h4>
              </div>

              <div className="rp-search-row">
                <div className="field-group">
                  <label htmlFor="rp-student-search-input">Search Students</label>
                  <input
                    id="rp-student-search-input"
                    type="search"
                    placeholder="Name, ID, or department..."
                    value={searchQuery}
                    onChange={(event) => setSearchQuery(event.target.value)}
                  />
                </div>
                <button
                  type="button"
                  className="btn btn-outline btn--sm"
                  onClick={clearSearch}
                  disabled={searchQuery === ''}
                >
                  Clear
                </button>
              </div>

              <p className="helper-text" data-testid="rp-student-search-count">
                Showing {filteredItems.length} of {students.length} students
              </p>

              {filteredItems.length === 0 ? (
                <div className="rp-empty-list" data-testid="rp-student-empty">
                  No students match &ldquo;{searchQuery.trim()}&rdquo;.
                </div>
              ) : (
                <ul className="rp-result-list" data-testid="rp-student-results">
                  {filteredItems.map((student) => (
                    <li key={student.studentId} className="rp-result-item">
                      <span className="rp-item-title">{student.studentName}</span>
                      <span className="rp-item-meta">
                        #{student.studentId} • {student.department}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </article>
          )}
        />

        {/* Course SearchProvider */}
        <SearchProvider
          items={courses}
          matchFn={matchCourse}
          render={({ searchQuery, setSearchQuery, filteredItems, clearSearch }) => (
            <article className="panel-card demo-card" id="rp-course-search">
              <div className="demo-card-head">
                <span className="demo-tag demo-tag--accent">SearchProvider</span>
                <h4 className="demo-card-title">Reusable Course Search</h4>
              </div>

              <div className="rp-search-row">
                <div className="field-group">
                  <label htmlFor="rp-course-search-input">Search Courses</label>
                  <input
                    id="rp-course-search-input"
                    type="search"
                    placeholder="Code, title, or department..."
                    value={searchQuery}
                    onChange={(event) => setSearchQuery(event.target.value)}
                  />
                </div>
                <button
                  type="button"
                  className="btn btn-outline btn--sm"
                  onClick={clearSearch}
                  disabled={searchQuery === ''}
                >
                  Clear
                </button>
              </div>

              <p className="helper-text" data-testid="rp-course-search-count">
                Showing {filteredItems.length} of {courses.length} courses
              </p>

              {filteredItems.length === 0 ? (
                <div className="rp-empty-list" data-testid="rp-course-empty">
                  No courses match &ldquo;{searchQuery.trim()}&rdquo;.
                </div>
              ) : (
                <ul className="rp-result-list" data-testid="rp-course-results">
                  {filteredItems.map((course) => (
                    <li key={course.courseId} className="rp-result-item">
                      <span className="rp-item-title">
                        {course.courseCode} — {course.courseName}
                      </span>
                      <span className="rp-item-meta">
                        {course.department} • {course.credits} credits
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </article>
          )}
        />
      </div>
    </div>
  )
}

export default RenderPropsDemo
