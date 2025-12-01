/**
 * Utility functions for lazy loading components and modules
 * Implements code splitting strategies for performance optimization
 */

import dynamic from 'next/dynamic'
import React, { ComponentType } from 'react'

/**
 * Create a lazy-loaded component with loading fallback
 * @param importFn - Function that returns a dynamic import
 * @param loadingComponent - Optional loading component to show while loading
 */
export function lazyLoad<T extends ComponentType<any>>(
  importFn: () => Promise<{ default: T }>,
  loadingComponent?: ComponentType
) {
  return dynamic(importFn, {
    loading: loadingComponent
      ? () => React.createElement(loadingComponent)
      : undefined,
    ssr: true,
  })
}

/**
 * Create a lazy-loaded component with no SSR
 * Useful for components that rely on browser APIs
 */
export function lazyLoadClientOnly<T extends ComponentType<any>>(
  importFn: () => Promise<{ default: T }>,
  loadingComponent?: ComponentType
) {
  return dynamic(importFn, {
    loading: loadingComponent
      ? () => React.createElement(loadingComponent)
      : undefined,
    ssr: false,
  })
}

/**
 * Prefetch a route for faster navigation
 * @param router - Next.js router instance
 * @param href - Route to prefetch
 */
export function prefetchRoute(router: any, href: string) {
  if (typeof window !== 'undefined') {
    router.prefetch(href)
  }
}

/**
 * Lazy load a module (non-component)
 * @param importFn - Function that returns a dynamic import
 */
export async function lazyLoadModule<T>(
  importFn: () => Promise<T>
): Promise<T> {
  return importFn()
}
