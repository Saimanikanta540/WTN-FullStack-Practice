const EXACT_INTERNAL_PATHS = new Set([
  '/',
  '/students',
  '/students/register',
  '/students/summary',
  '/courses',
  '/marks',
  '/about',
  '/learning-lab',
])

const NESTED_STUDENT_ROUTE_PATTERN = /^\/students\/[0-9]+(\/edit)?$/

export function getSafeRedirectPath(locationState, fallback = '/students') {
  const fromPath = locationState?.from?.pathname
  if (typeof fromPath !== 'string') {
    return fallback
  }
  if (!fromPath.startsWith('/') || fromPath.startsWith('//') || fromPath.includes('://')) {
    return fallback
  }
  if (fromPath === '/login') {
    return fallback
  }
  if (EXACT_INTERNAL_PATHS.has(fromPath) || NESTED_STUDENT_ROUTE_PATTERN.test(fromPath)) {
    return fromPath
  }
  return fallback
}
