/**
 * Utilities for optimizing React component re-renders
 * Provides helpers for React.memo and custom comparison functions
 */

import React, { memo, ComponentType } from 'react'

/**
 * Deep comparison function for React.memo
 * Use with caution - only for small objects
 */
export function deepEqual(prevProps: any, nextProps: any): boolean {
  return JSON.stringify(prevProps) === JSON.stringify(nextProps)
}

/**
 * Shallow comparison function for React.memo
 * Compares only top-level properties
 */
export function shallowEqual(prevProps: any, nextProps: any): boolean {
  const prevKeys = Object.keys(prevProps)
  const nextKeys = Object.keys(nextProps)

  if (prevKeys.length !== nextKeys.length) {
    return false
  }

  for (const key of prevKeys) {
    if (prevProps[key] !== nextProps[key]) {
      return false
    }
  }

  return true
}

/**
 * Create a memoized component with custom comparison
 * @param Component - Component to memoize
 * @param compareFn - Optional custom comparison function
 */
export function memoize<P extends object>(
  Component: ComponentType<P>,
  compareFn?: (prevProps: Readonly<P>, nextProps: Readonly<P>) => boolean
) {
  return memo(Component, compareFn)
}

/**
 * Memoize a component with deep comparison
 * Use sparingly - only for components with small prop objects
 */
export function memoizeDeep<P extends object>(Component: ComponentType<P>) {
  return memo(Component, deepEqual)
}

/**
 * Memoize a component with shallow comparison
 * Good for most use cases
 */
export function memoizeShallow<P extends object>(Component: ComponentType<P>) {
  return memo(Component, shallowEqual)
}

/**
 * Create a comparison function that ignores specific props
 * @param ignoredProps - Array of prop names to ignore in comparison
 */
export function createComparisonWithIgnoredProps<P extends object>(
  ignoredProps: (keyof P)[]
) {
  return (prevProps: Readonly<P>, nextProps: Readonly<P>): boolean => {
    const prevKeys = Object.keys(prevProps) as (keyof P)[]
    const nextKeys = Object.keys(nextProps) as (keyof P)[]

    const relevantPrevKeys = prevKeys.filter((key) => !ignoredProps.includes(key))
    const relevantNextKeys = nextKeys.filter((key) => !ignoredProps.includes(key))

    if (relevantPrevKeys.length !== relevantNextKeys.length) {
      return false
    }

    for (const key of relevantPrevKeys) {
      if (prevProps[key] !== nextProps[key]) {
        return false
      }
    }

    return true
  }
}

/**
 * Create a comparison function that only checks specific props
 * @param checkedProps - Array of prop names to check in comparison
 */
export function createComparisonWithCheckedProps<P extends object>(
  checkedProps: (keyof P)[]
) {
  return (prevProps: Readonly<P>, nextProps: Readonly<P>): boolean => {
    for (const key of checkedProps) {
      if (prevProps[key] !== nextProps[key]) {
        return false
      }
    }
    return true
  }
}

/**
 * Memoize a list item component
 * Optimized for rendering items in lists
 */
export function memoizeListItem<P extends { id: string | number }>(
  Component: ComponentType<P>
) {
  return memo(Component, (prevProps, nextProps) => {
    // Always re-render if ID changes
    if (prevProps.id !== nextProps.id) {
      return false
    }
    // Otherwise use shallow comparison
    return shallowEqual(prevProps, nextProps)
  })
}

/**
 * Performance monitoring wrapper
 * Logs when a component re-renders (development only)
 */
export function withRenderLogging<P extends object>(
  Component: ComponentType<P>,
  componentName: string
): ComponentType<P> {
  if (process.env.NODE_ENV === 'development') {
    const WrappedComponent = (props: P) => {
      console.log(`[Render] ${componentName}`)
      return React.createElement(Component, props)
    }
    return WrappedComponent as ComponentType<P>
  }
  return Component
}
