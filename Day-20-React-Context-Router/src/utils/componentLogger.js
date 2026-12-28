export const MAX_LOG_EVENTS = 100

let logEvents = []
let eventCounter = 0
const listeners = new Set()

function notifyListeners() {
  for (const listener of listeners) {
    listener()
  }
}

export function recordComponentEvent({ componentName, eventType, meta }) {
  eventCounter += 1
  const entry = {
    id: `log-${eventCounter}-${Date.now()}`,
    timestamp: new Date().toLocaleTimeString(),
    componentName,
    eventType,
    meta,
  }

  logEvents = [entry, ...logEvents].slice(0, MAX_LOG_EVENTS)

  // Log only non-sensitive metadata to the browser console
  console.info(`[withLogger] ${entry.timestamp} | ${componentName} | ${eventType} | ${meta}`)

  notifyListeners()
}

export function getComponentLogs() {
  return logEvents
}

export function subscribeComponentLogs(listener) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function clearComponentLogs() {
  logEvents = []
  notifyListeners()
}
