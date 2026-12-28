import { httpRequest } from './httpClient.js'

export function getAllMarks({ signal } = {}) {
  return httpRequest('/marks', { signal })
}

export function getMarksById(marksId, { signal } = {}) {
  return httpRequest(`/marks/${encodeURIComponent(marksId)}`, { signal })
}

export function getMarksDetails(marksId, { signal } = {}) {
  return httpRequest(`/marks/${encodeURIComponent(marksId)}/details`, { signal })
}

export function getMarksByStudentId(studentId, { signal } = {}) {
  return httpRequest(`/marks/student/${encodeURIComponent(studentId)}`, { signal })
}

export function getMarksByCourseId(courseId, { signal } = {}) {
  return httpRequest(`/marks/course/${encodeURIComponent(courseId)}`, { signal })
}

export function getRecentStudentEvents({ signal } = {}) {
  return httpRequest('/marks/events', { signal })
}
