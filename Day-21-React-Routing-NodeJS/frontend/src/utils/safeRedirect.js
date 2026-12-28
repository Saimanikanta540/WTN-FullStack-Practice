const EXACT_INTERNAL_PATHS = new Set([
  '/',
  '/students',
  '/students/register',
  '/students/summary',
  '/courses',
  '/about',
  '/learning-lab',
  '/node-lab',
])

const NESTED_STUDENT_PROFILE_PATTERN = /^\/students\/[A-Za-z0-9-]+$/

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
  if (EXACT_INTERNAL_PATHS.has(fromPath) || NESTED_STUDENT_PROFILE_PATTERN.test(fromPath)) {
    return fromPath
  }
  return fallback
}
