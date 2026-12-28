import { useEffect, useRef } from 'react'
import { recordComponentEvent } from '../utils/componentLogger.js'

function defaultExtractMeta(props) {
  const keys = Object.keys(props)
  return { propCount: keys.length }
}

function formatMetaSummary(metaObject) {
  return Object.entries(metaObject)
    .map(([key, value]) => `${key}=${value}`)
    .join(', ')
}

/**
 * Higher Order Component that enhances a component with mount, relevant prop update,
 * and unmount logging using only non-sensitive metadata.
 *
 * Always create wrapped components outside render functions so React preserves
 * component identity across parent re-renders.
 */
function withLogger(WrappedComponent, options = {}) {
  const extractMeta = options.getMeta || defaultExtractMeta
  const wrappedName = WrappedComponent.displayName || WrappedComponent.name || 'Component'

  function WithLogger(props) {
    const metaObject = extractMeta(props)
    const metaKey = JSON.stringify(metaObject)
    const metaSummary = formatMetaSummary(metaObject)
    const previousMetaKeyRef = useRef(null)
    const previousMetaSummaryRef = useRef(null)

    // Lifecycle logging: mount and unmount
    useEffect(() => {
      recordComponentEvent({
        componentName: wrappedName,
        eventType: 'MOUNT',
        meta: 'Component mounted into the DOM.',
      })

      return () => {
        recordComponentEvent({
          componentName: wrappedName,
          eventType: 'UNMOUNT',
          meta: 'Component unmounted (cleanup executed).',
        })
      }
    }, [])

    // Relevant props update logging (skips initial mount; compares non-sensitive metadata)
    useEffect(() => {
      if (previousMetaKeyRef.current === null) {
        previousMetaKeyRef.current = metaKey
        previousMetaSummaryRef.current = metaSummary
        return
      }

      if (previousMetaKeyRef.current !== metaKey) {
        const previousSummary = previousMetaSummaryRef.current
        previousMetaKeyRef.current = metaKey
        previousMetaSummaryRef.current = metaSummary

        recordComponentEvent({
          componentName: wrappedName,
          eventType: 'PROPS_UPDATE',
          meta: `${previousSummary} → ${metaSummary}`,
        })
      }
    }, [metaKey, metaSummary])

    return <WrappedComponent {...props} />
  }

  WithLogger.displayName = `withLogger(${wrappedName})`

  return WithLogger
}

export default withLogger
