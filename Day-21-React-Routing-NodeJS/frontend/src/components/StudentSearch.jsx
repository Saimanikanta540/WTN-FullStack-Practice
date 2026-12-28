function StudentSearch({
  searchQuery,
  selectedDepartment,
  departments,
  matchCount,
  totalCount,
  onSearchChange,
  onDepartmentChange,
  onClearSearch,
  searchInputRef,
}) {
  const hasActiveFilter = searchQuery !== '' || selectedDepartment !== 'All Departments'

  return (
    <section id="search" className="interactive-section" aria-labelledby="search-heading">
      <div className="section-header">
        <div>
          <p className="section-eyebrow">Day-16 Preserved — Lifted State &amp; Ref Focus</p>
          <h2 id="search-heading" className="section-title">
            Student Search &amp; Filter
          </h2>
          <p className="section-subtitle">
            Search in real time by student name, student ID, or department, and combine with the
            department dropdown.
          </p>
        </div>
        <span className="count-pill" data-testid="match-count" aria-live="polite">
          Showing {matchCount} of {totalCount} students
        </span>
      </div>

      <div className="panel-card search-bar-card">
        <div className="search-controls">
          <div className="field-group search-input-group">
            <label htmlFor="student-search-input">Search Students</label>
            <input
              ref={searchInputRef}
              id="student-search-input"
              type="search"
              placeholder="Search by name, ID (e.g. 101), or department..."
              value={searchQuery}
              onChange={(event) => onSearchChange(event.target.value)}
            />
          </div>

          <div className="field-group department-select-group">
            <label htmlFor="department-filter">Department</label>
            <select
              id="department-filter"
              value={selectedDepartment}
              onChange={(event) => onDepartmentChange(event.target.value)}
            >
              {departments.map((department) => (
                <option key={department} value={department}>
                  {department}
                </option>
              ))}
            </select>
          </div>

          <div className="search-action-group">
            <button
              type="button"
              className="btn btn-outline"
              onClick={onClearSearch}
              disabled={!hasActiveFilter}
            >
              Clear Search
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}

export default StudentSearch
