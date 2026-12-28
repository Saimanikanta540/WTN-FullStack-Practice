import { httpRequest } from './httpClient.js'

export function getAllStudents({ signal } = {}) {
  return httpRequest('/students', { signal })
}

export function getStudentById(studentId, { signal } = {}) {
  return httpRequest(`/students/${encodeURIComponent(studentId)}`, { signal })
}

export function searchStudentsByName(name, { signal } = {}) {
  return httpRequest(`/students/name/${encodeURIComponent(name.trim())}`, { signal })
}

export function filterStudentsByDepartment(department, { signal } = {}) {
  return httpRequest(`/students/department/${encodeURIComponent(department.trim())}`, { signal })
}

export function getPaginatedStudents(
  { page = 0, size = 5, sortBy = 'studentId', direction = 'asc' } = {},
  { signal } = {},
) {
  const params = new URLSearchParams({
    page: String(page),
    size: String(size),
    sortBy,
    direction,
  })
  return httpRequest(`/students/paginated?${params.toString()}`, { signal })
}

export function getSortedStudents(
  { sortBy = 'studentName', direction = 'asc' } = {},
  { signal } = {},
) {
  const params = new URLSearchParams({ sortBy, direction })
  return httpRequest(`/students/sorted?${params.toString()}`, { signal })
}

export function createStudent(payload, { signal } = {}) {
  return httpRequest('/students', {
    method: 'POST',
    body: {
      studentName: String(payload.studentName ?? '').trim(),
      department: String(payload.department ?? '').trim(),
      email: String(payload.email ?? '').trim(),
    },
    signal,
  })
}

export function updateStudent(studentId, payload, { signal } = {}) {
  return httpRequest(`/students/${encodeURIComponent(studentId)}`, {
    method: 'PUT',
    body: {
      studentName: String(payload.studentName ?? '').trim(),
      department: String(payload.department ?? '').trim(),
      email: String(payload.email ?? '').trim(),
    },
    signal,
  })
}

export function deleteStudent(studentId, { signal } = {}) {
  return httpRequest(`/students/${encodeURIComponent(studentId)}`, {
    method: 'DELETE',
    signal,
  })
}

export function getStudentWithCourse(studentId, courseId, { signal } = {}) {
  return httpRequest(
    `/students/${encodeURIComponent(studentId)}/course/${encodeURIComponent(courseId)}`,
    { signal },
  )
}
