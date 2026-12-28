const ALLOWED_INTERNAL_PATHS = new Set([
  '/',
  '/students',
  '/courses',
  '/about',
  '/learning-lab',
])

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
  if (ALLOWED_INTERNAL_PATHS.has(fromPath)) {
    return fromPath
  }
  return fallback
}
