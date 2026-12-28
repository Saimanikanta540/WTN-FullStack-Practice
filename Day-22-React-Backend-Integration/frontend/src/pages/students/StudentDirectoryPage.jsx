import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import useStudents from '../../hooks/useStudents.js'
import {
  filterStudentsByDepartment,
  getAllStudents,
  getPaginatedStudents,
  getSortedStudents,
  searchStudentsByName,
} from '../../api/studentApi.js'
import { isAbortError } from '../../api/httpClient.js'
import StudentCard from '../../components/StudentCard.jsx'
import LoadingSkeleton from '../../components/ui/LoadingSkeleton.jsx'
import ErrorMessage from '../../components/ui/ErrorMessage.jsx'
import EmptyState from '../../components/ui/EmptyState.jsx'
import SuccessMessage from '../../components/ui/SuccessMessage.jsx'
import ConfirmDialog from '../../components/ui/ConfirmDialog.jsx'

const DEBOUNCE_MS = 300

function StudentDirectoryPage() {
  const {
    departments,
    refreshStudents,
    deleteStudent,
  } = useStudents()
  const location = useLocation()

  const [searchInput, setSearchInput] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [selectedDepartment, setSelectedDepartment] = useState('')
  const [sortBy, setSortBy] = useState('studentId')
  const [direction, setDirection] = useState('asc')
  const [usePagination, setUsePagination] = useState(false)
  const [page, setPage] = useState(0)
  const pageSize = 5

  const [records, setRecords] = useState([])
  const [pageMeta, setPageMeta] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [queryModeLabel, setQueryModeLabel] = useState('All Students')

  const [deleteTarget, setDeleteTarget] = useState(null)
  const [isDeleting, setIsDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState(null)
  const [bannerMessage, setBannerMessage] = useState(location.state?.notice || '')

  const requestCounterRef = useRef(0)

  // Debounce server-side search input
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(searchInput.trim())
    }, DEBOUNCE_MS)
    return () => window.clearTimeout(timer)
  }, [searchInput])

  const loadDirectory = useCallback(
    async (signal) => {
      const requestId = ++requestCounterRef.current
      setLoading(true)
      setError(null)

      try {
        let data
        let nextPageMeta = null
        let mode = 'GET /api/students'

        if (debouncedSearch) {
          mode = `Server search: GET /api/students/name/${encodeURIComponent(debouncedSearch)}`
          const matched = await searchStudentsByName(debouncedSearch, { signal })
          data = Array.isArray(matched) ? matched : []
          if (selectedDepartment) {
            // Backend exposes /name/{name} and /department/{dept} separately; apply secondary filter client-side and label it.
            data = data.filter(
              (s) => (s.department || '').toLowerCase() === selectedDepartment.toLowerCase(),
            )
            mode += ` + client-side department filter (${selectedDepartment})`
          }
        } else if (selectedDepartment) {
          mode = `Server filter: GET /api/students/department/${encodeURIComponent(selectedDepartment)}`
          const matched = await filterStudentsByDepartment(selectedDepartment, { signal })
          data = Array.isArray(matched) ? matched : []
        } else if (usePagination) {
          mode = `Server pagination: GET /api/students/paginated?page=${page}&size=${pageSize}&sortBy=${sortBy}&direction=${direction}`
          const paged = await getPaginatedStudents(
            { page, size: pageSize, sortBy, direction },
            { signal },
          )
          data = Array.isArray(paged?.content) ? paged.content : []
          nextPageMeta = paged
        } else if (sortBy !== 'studentId' || direction !== 'asc') {
          mode = `Server sort: GET /api/students/sorted?sortBy=${sortBy}&direction=${direction}`
          const sorted = await getSortedStudents({ sortBy, direction }, { signal })
          data = Array.isArray(sorted) ? sorted : []
        } else {
          const all = await getAllStudents({ signal })
          data = Array.isArray(all) ? all : []
        }

        if (requestId === requestCounterRef.current) {
          setRecords(data)
          setPageMeta(nextPageMeta)
          setQueryModeLabel(mode)
          setLoading(false)
        }
      } catch (err) {
        if (isAbortError(err)) {
          return
        }
        if (requestId === requestCounterRef.current) {
          setError(err)
          setRecords([])
          setPageMeta(null)
          setLoading(false)
        }
      }
    },
    [debouncedSearch, selectedDepartment, usePagination, page, sortBy, direction],
  )

  useEffect(() => {
    const controller = new AbortController()
    loadDirectory(controller.signal)
    return () => controller.abort()
  }, [loadDirectory])

  const handleClearFilters = () => {
    setSearchInput('')
    setDebouncedSearch('')
    setSelectedDepartment('')
    setSortBy('studentId')
    setDirection('asc')
    setPage(0)
  }

  const handleRetry = () => {
    refreshStudents()
    const controller = new AbortController()
    loadDirectory(controller.signal)
  }

  const handleRequestDelete = (student) => {
    setDeleteError(null)
    setDeleteTarget(student)
  }

  const handleCancelDelete = () => {
    if (!isDeleting) {
      setDeleteTarget(null)
      setDeleteError(null)
    }
  }

  const handleConfirmDelete = async () => {
    if (!deleteTarget || isDeleting) {
      return
    }
    setIsDeleting(true)
    setDeleteError(null)
    try {
      await deleteStudent(deleteTarget.studentId)
      const deletedName = deleteTarget.studentName || `Student #${deleteTarget.studentId}`
      const deletedId = deleteTarget.studentId
      setDeleteTarget(null)
      setBannerMessage(`Deleted ${deletedName} (ID: ${deletedId}) from the backend database.`)
      await refreshStudents()
      await loadDirectory()
    } catch (err) {
      setDeleteError(err.message || 'Unable to delete student record.')
    } finally {
      setIsDeleting(false)
    }
  }

  const hasFilters = Boolean(debouncedSearch || selectedDepartment || sortBy !== 'studentId' || direction !== 'asc')

  return (
    <div className="page-stack" data-testid="student-directory-page">
      {bannerMessage && (
        <SuccessMessage
          title="Student Directory Updated"
          message={bannerMessage}
          onDismiss={() => setBannerMessage('')}
          testId="directory-success-message"
        />
      )}

      <section className="panel-card">
        <div className="section-header section-header--inline">
          <div>
            <h2 className="panel-title">Student Directory</h2>
            <p className="panel-subtitle">
              Real-time server-side search, department filtering, sorting, and pagination via the
              Spring Boot Student Service.
            </p>
          </div>
          <Link to="/students/register" className="btn btn-primary btn--sm">
            + Register Student
          </Link>
        </div>

        {/* Search & Filter Controls */}
        <div className="filter-toolbar" role="search" aria-label="Search and filter students">
          <div className="form-field filter-grow">
            <label htmlFor="dir-search" className="form-label">
              Search by Student Name (server-side, 300ms debounce)
            </label>
            <input
              id="dir-search"
              type="search"
              className="form-input"
              placeholder="e.g., Sai Manikanta or Anusha..."
              value={searchInput}
              onChange={(e) => {
                setSearchInput(e.target.value)
                setPage(0)
              }}
              data-testid="directory-search-input"
            />
          </div>

          <div className="form-field">
            <label htmlFor="dir-dept" className="form-label">
              Department
            </label>
            <select
              id="dir-dept"
              className="form-select"
              value={selectedDepartment}
              onChange={(e) => {
                setSelectedDepartment(e.target.value)
                setPage(0)
              }}
              data-testid="directory-dept-select"
            >
              <option value="">All Departments</option>
              {departments.map((dept) => (
                <option key={dept} value={dept}>
                  {dept}
                </option>
              ))}
            </select>
          </div>

          <div className="form-field">
            <label htmlFor="dir-sort" className="form-label">
              Sort By
            </label>
            <select
              id="dir-sort"
              className="form-select"
              value={sortBy}
              disabled={Boolean(debouncedSearch || selectedDepartment)}
              onChange={(e) => {
                setSortBy(e.target.value)
                setPage(0)
              }}
              data-testid="directory-sort-select"
            >
              <option value="studentId">Student ID</option>
              <option value="studentName">Name</option>
              <option value="department">Department</option>
              <option value="email">Email</option>
            </select>
          </div>

          <div className="form-field">
            <label htmlFor="dir-dir" className="form-label">
              Order
            </label>
            <select
              id="dir-dir"
              className="form-select"
              value={direction}
              disabled={Boolean(debouncedSearch || selectedDepartment)}
              onChange={(e) => {
                setDirection(e.target.value)
                setPage(0)
              }}
              data-testid="directory-dir-select"
            >
              <option value="asc">Ascending</option>
              <option value="desc">Descending</option>
            </select>
          </div>
        </div>

        <div className="toolbar-meta-row">
          <div className="toolbar-meta-left">
            <span className="result-count" data-testid="directory-result-count">
              {loading
                ? 'Loading…'
                : pageMeta
                  ? `Showing ${records.length} of ${pageMeta.totalElements} student(s) (page ${pageMeta.pageNumber + 1} of ${Math.max(1, pageMeta.totalPages)})`
                  : `${records.length} student(s) found`}
            </span>
            <span className="endpoint-chip">{queryModeLabel}</span>
          </div>
          <div className="toolbar-meta-right">
            <label className="checkbox-inline">
              <input
                type="checkbox"
                checked={usePagination}
                disabled={Boolean(debouncedSearch || selectedDepartment)}
                onChange={(e) => {
                  setUsePagination(e.target.checked)
                  setPage(0)
                }}
              />
              Paginate (5/page)
            </label>
            {hasFilters && (
              <button
                type="button"
                className="btn btn-outline btn--sm"
                onClick={handleClearFilters}
                data-testid="clear-filters-btn"
              >
                Clear Filters
              </button>
            )}
          </div>
        </div>
      </section>

      {/* States */}
      {error && (
        <ErrorMessage
          title="Could not load student directory"
          message={error.message}
          onRetry={handleRetry}
          testId="directory-error"
        />
      )}

      {loading && <LoadingSkeleton count={6} />}

      {!loading && !error && records.length === 0 && (
        <EmptyState
          title={hasFilters ? 'No Matching Students' : 'No Students Found'}
          description={
            hasFilters
              ? 'No student records matched your current search or department filter.'
              : 'The backend student database currently contains no records.'
          }
          actionLabel={hasFilters ? 'Clear Filters' : 'Register First Student'}
          actionTo={hasFilters ? undefined : '/students/register'}
          onAction={hasFilters ? handleClearFilters : undefined}
          testId={hasFilters ? 'empty-search-state' : 'empty-students-state'}
        />
      )}

      {!loading && !error && records.length > 0 && (
        <>
          <div className="student-grid" data-testid="student-grid">
            {records.map((student) => (
              <StudentCard
                key={student.studentId}
                studentId={student.studentId}
                studentName={student.studentName}
                department={student.department}
                email={student.email}
                onDelete={handleRequestDelete}
              />
            ))}
          </div>

          {pageMeta && pageMeta.totalPages > 1 && (
            <div className="pagination-bar" aria-label="Pagination">
              <button
                type="button"
                className="btn btn-outline btn--sm"
                disabled={pageMeta.first}
                onClick={() => setPage((p) => Math.max(0, p - 1))}
              >
                &larr; Previous
              </button>
              <span className="pagination-status">
                Page {pageMeta.pageNumber + 1} of {pageMeta.totalPages}
              </span>
              <button
                type="button"
                className="btn btn-outline btn--sm"
                disabled={pageMeta.last}
                onClick={() => setPage((p) => p + 1)}
              >
                Next &rarr;
              </button>
            </div>
          )}
        </>
      )}

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        title="Delete Student Record"
        studentName={deleteTarget?.studentName}
        studentId={deleteTarget?.studentId}
        isPending={isDeleting}
        error={deleteError}
        onConfirm={handleConfirmDelete}
        onCancel={handleCancelDelete}
      />
    </div>
  )
}

export default StudentDirectoryPage
