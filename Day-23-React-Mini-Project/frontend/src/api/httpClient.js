const DEFAULT_API_BASE_URL = 'http://localhost:8080/api'
const DEFAULT_TIMEOUT_MS = 8000

export const API_BASE_URL = String(
  import.meta.env.VITE_API_BASE_URL || DEFAULT_API_BASE_URL,
).replace(/\/+$/, '')

export class ApiError extends Error {
  constructor({
    message,
    status = 0,
    error = 'Error',
    fieldErrors = null,
    path = null,
    isNetworkError = false,
    isTimeout = false,
    isAborted = false,
  }) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.error = error
    this.fieldErrors = fieldErrors
    this.path = path
    this.isNetworkError = isNetworkError
    this.isTimeout = isTimeout
    this.isAborted = isAborted
  }
}

function normalizeUrl(endpoint) {
  const normalizedPath = endpoint.startsWith('/') ? endpoint : `/${endpoint}`
  return `${API_BASE_URL}${normalizedPath}`
}

function combineSignals(externalSignal, timeoutSignal) {
  if (!externalSignal) {
    return timeoutSignal
  }
  if (typeof AbortSignal.any === 'function') {
    return AbortSignal.any([externalSignal, timeoutSignal])
  }
  const controller = new AbortController()
  const onAbort = () => controller.abort(externalSignal.reason || timeoutSignal.reason)
  if (externalSignal.aborted || timeoutSignal.aborted) {
    onAbort()
  } else {
    externalSignal.addEventListener('abort', onAbort, { once: true })
    timeoutSignal.addEventListener('abort', onAbort, { once: true })
  }
  return controller.signal
}

async function parseResponseBody(response) {
  if (response.status === 204 || response.status === 205) {
    return null
  }
  const rawText = await response.text()
  if (!rawText.trim()) {
    return null
  }
  const contentType = response.headers.get('content-type') || ''
  if (contentType.includes('application/json') || rawText.startsWith('{') || rawText.startsWith('[')) {
    try {
      return JSON.parse(rawText)
    } catch {
      return null
    }
  }
  return null
}

function sanitizeMessage(payload, fallback) {
  const message = typeof payload?.message === 'string' ? payload.message.trim() : ''
  if (!message || message.length > 300 || message.includes('\tat ') || message.includes('Exception:')) {
    return fallback
  }
  return message
}

/**
 * Reusable fetch client for all Spring Boot API Gateway calls.
 * - Uses native fetch with AbortController timeouts
 * - Handles HTTP 204 No Content without JSON parsing
 * - Maps Spring Boot GlobalExceptionHandler payloads cleanly
 * - Never retries POST, PUT, or DELETE automatically
 */
export async function httpRequest(endpoint, options = {}) {
  const {
    method = 'GET',
    body,
    headers = {},
    signal: externalSignal,
    timeoutMs = DEFAULT_TIMEOUT_MS,
  } = options

  const timeoutController = new AbortController()
  let didTimeout = false
  const timeoutId = window.setTimeout(() => {
    didTimeout = true
    timeoutController.abort()
  }, timeoutMs)

  const combinedSignal = combineSignals(externalSignal, timeoutController.signal)

  const requestHeaders = {
    Accept: 'application/json',
    ...headers,
  }

  let serializedBody
  if (body !== undefined) {
    requestHeaders['Content-Type'] = 'application/json'
    serializedBody = JSON.stringify(body)
  }

  try {
    const response = await fetch(normalizeUrl(endpoint), {
      method,
      headers: requestHeaders,
      body: serializedBody,
      signal: combinedSignal,
    })

    const data = await parseResponseBody(response)

    if (!response.ok) {
      const defaultMsg =
        response.status === 404
          ? 'The requested resource was not found.'
          : response.status === 409
            ? 'This record conflicts with an existing entry.'
            : response.status === 400
              ? 'Please check the submitted input and try again.'
              : response.status === 503
                ? 'A required backend service is temporarily unavailable.'
                : `Request failed with HTTP ${response.status}.`

      throw new ApiError({
        message: sanitizeMessage(data, defaultMsg),
        status: response.status,
        error: typeof data?.error === 'string' ? data.error : response.statusText || 'HTTP Error',
        fieldErrors:
          data?.fieldErrors && typeof data.fieldErrors === 'object' ? data.fieldErrors : null,
        path: typeof data?.path === 'string' ? data.path : endpoint,
      })
    }

    return data
  } catch (err) {
    if (err instanceof ApiError) {
      throw err
    }

    if (err?.name === 'AbortError') {
      if (didTimeout) {
        throw new ApiError({
          message: `The backend request timed out after ${Math.round(timeoutMs / 1000)} seconds. Please check that the API Gateway is running.`,
          error: 'Timeout',
          isTimeout: true,
          isNetworkError: true,
        })
      }
      throw new ApiError({
        message: 'Request cancelled.',
        error: 'Aborted',
        isAborted: true,
      })
    }

    throw new ApiError({
      message:
        'Unable to reach the backend API Gateway. Ensure the Spring Boot services are running and try again.',
      error: 'Network Error',
      isNetworkError: true,
    })
  } finally {
    window.clearTimeout(timeoutId)
  }
}

export function isAbortError(error) {
  return Boolean(error && error.isAborted)
}
