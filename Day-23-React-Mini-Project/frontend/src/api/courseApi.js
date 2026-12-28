import { httpRequest } from './httpClient.js'

export function getAllCourses({ signal } = {}) {
  return httpRequest('/courses', { signal })
}

export function getCourseById(courseId, { signal } = {}) {
  return httpRequest(`/courses/${encodeURIComponent(courseId)}`, { signal })
}
