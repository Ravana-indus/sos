/**
 * Performance monitoring utilities
 * Track and log performance metrics in development
 */

/**
 * Measure component render time
 */
export function measureRenderTime(componentName: string, callback: () => void) {
  if (process.env.NODE_ENV === 'development') {
    const start = performance.now()
    callback()
    const end = performance.now()
    console.log(`[Performance] ${componentName} rendered in ${(end - start).toFixed(2)}ms`)
  } else {
    callback()
  }
}

/**
 * Track long tasks (>50ms)
 */
export function trackLongTasks() {
  if (typeof window === 'undefined' || process.env.NODE_ENV !== 'development') {
    return
  }

  if ('PerformanceObserver' in window) {
    try {
      const observer = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          if (entry.duration > 50) {
            console.warn(
              `[Performance] Long task detected: ${entry.duration.toFixed(2)}ms`,
              entry
            )
          }
        }
      })

      observer.observe({ entryTypes: ['longtask'] })
    } catch (e) {
      // PerformanceLongTaskTiming may not be supported
      console.log('[Performance] Long task monitoring not supported')
    }
  }
}

/**
 * Measure Web Vitals
 */
export function measureWebVitals() {
  if (typeof window === 'undefined') return

  // Largest Contentful Paint (LCP)
  if ('PerformanceObserver' in window) {
    try {
      const lcpObserver = new PerformanceObserver((list) => {
        const entries = list.getEntries()
        const lastEntry = entries[entries.length - 1]
        if (lastEntry) {
          console.log(`[Web Vitals] LCP: ${lastEntry.startTime.toFixed(2)}ms`)
        }
      })
      lcpObserver.observe({ entryTypes: ['largest-contentful-paint'] })
    } catch (e) {
      console.log('[Web Vitals] LCP monitoring not supported')
    }

    // First Input Delay (FID)
    try {
      const fidObserver = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          const fid = (entry as any).processingStart - entry.startTime
          console.log(`[Web Vitals] FID: ${fid.toFixed(2)}ms`)
        }
      })
      fidObserver.observe({ entryTypes: ['first-input'] })
    } catch (e) {
      console.log('[Web Vitals] FID monitoring not supported')
    }

    // Cumulative Layout Shift (CLS)
    try {
      let clsValue = 0
      const clsObserver = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          if (!(entry as any).hadRecentInput) {
            clsValue += (entry as any).value
            console.log(`[Web Vitals] CLS: ${clsValue.toFixed(4)}`)
          }
        }
      })
      clsObserver.observe({ entryTypes: ['layout-shift'] })
    } catch (e) {
      console.log('[Web Vitals] CLS monitoring not supported')
    }
  }
}

/**
 * Log navigation timing
 */
export function logNavigationTiming() {
  if (typeof window === 'undefined') return

  window.addEventListener('load', () => {
    setTimeout(() => {
      const perfData = window.performance.timing
      const pageLoadTime = perfData.loadEventEnd - perfData.navigationStart
      const connectTime = perfData.responseEnd - perfData.requestStart
      const renderTime = perfData.domComplete - perfData.domLoading

      console.log('[Performance] Navigation Timing:')
      console.log(`  Page Load Time: ${pageLoadTime}ms`)
      console.log(`  Connect Time: ${connectTime}ms`)
      console.log(`  Render Time: ${renderTime}ms`)
    }, 0)
  })
}

/**
 * Monitor memory usage (Chrome only)
 */
export function monitorMemoryUsage() {
  if (
    typeof window === 'undefined' ||
    process.env.NODE_ENV !== 'development' ||
    !(performance as any).memory
  ) {
    return
  }

  setInterval(() => {
    const memory = (performance as any).memory
    const usedMB = (memory.usedJSHeapSize / 1048576).toFixed(2)
    const totalMB = (memory.totalJSHeapSize / 1048576).toFixed(2)
    const limitMB = (memory.jsHeapSizeLimit / 1048576).toFixed(2)

    console.log(
      `[Memory] Used: ${usedMB}MB / Total: ${totalMB}MB / Limit: ${limitMB}MB`
    )
  }, 30000) // Log every 30 seconds
}

/**
 * Measure function execution time
 */
export function measureExecutionTime<T>(
  fn: () => T,
  label: string
): T {
  if (process.env.NODE_ENV === 'development') {
    const start = performance.now()
    const result = fn()
    const end = performance.now()
    console.log(`[Performance] ${label}: ${(end - start).toFixed(2)}ms`)
    return result
  }
  return fn()
}

/**
 * Measure async function execution time
 */
export async function measureAsyncExecutionTime<T>(
  fn: () => Promise<T>,
  label: string
): Promise<T> {
  if (process.env.NODE_ENV === 'development') {
    const start = performance.now()
    const result = await fn()
    const end = performance.now()
    console.log(`[Performance] ${label}: ${(end - start).toFixed(2)}ms`)
    return result
  }
  return fn()
}

/**
 * Initialize all performance monitoring
 */
export function initPerformanceMonitoring() {
  if (process.env.NODE_ENV === 'development') {
    trackLongTasks()
    measureWebVitals()
    logNavigationTiming()
    monitorMemoryUsage()
  }
}

/**
 * Report performance metrics to analytics
 */
export function reportPerformanceMetrics() {
  if (typeof window === 'undefined') return

  window.addEventListener('load', () => {
    setTimeout(() => {
      const perfData = window.performance.timing
      const metrics = {
        pageLoadTime: perfData.loadEventEnd - perfData.navigationStart,
        domContentLoaded: perfData.domContentLoadedEventEnd - perfData.navigationStart,
        timeToFirstByte: perfData.responseStart - perfData.navigationStart,
        domInteractive: perfData.domInteractive - perfData.navigationStart,
      }

      // Send to analytics service
      console.log('[Performance] Metrics:', metrics)
      
      // Example: Send to Google Analytics
      // if (window.gtag) {
      //   window.gtag('event', 'timing_complete', {
      //     name: 'page_load',
      //     value: metrics.pageLoadTime,
      //   })
      // }
    }, 0)
  })
}
