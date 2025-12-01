/**
 * Route prefetching utilities for performance optimization
 * Prefetch critical routes to improve navigation speed
 */

'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'

/**
 * Hook to prefetch critical routes on mount
 * @param routes - Array of route paths to prefetch
 */
export function usePrefetchRoutes(routes: string[]) {
  const router = useRouter()

  useEffect(() => {
    // Prefetch routes after a short delay to avoid blocking initial render
    const timeoutId = setTimeout(() => {
      routes.forEach((route) => {
        router.prefetch(route)
      })
    }, 100)

    return () => clearTimeout(timeoutId)
  }, [routes, router])
}

/**
 * Hook to prefetch routes on hover
 * @param href - Route to prefetch
 */
export function usePrefetchOnHover(href: string) {
  const router = useRouter()

  const handleMouseEnter = () => {
    router.prefetch(href)
  }

  return { onMouseEnter: handleMouseEnter }
}

/**
 * Prefetch routes based on user behavior
 * Prefetches likely next routes based on current location
 */
export function usePrefetchLikelyRoutes(locale: string) {
  const router = useRouter()

  useEffect(() => {
    // Prefetch common routes after initial load
    const timeoutId = setTimeout(() => {
      // Dashboard is accessed frequently
      router.prefetch(`/${locale}/dashboard`)
      
      // Coordinator routes for authenticated users
      if (typeof window !== 'undefined' && window.localStorage.getItem('supabase.auth.token')) {
        router.prefetch(`/${locale}/coordinator/dashboard`)
        router.prefetch(`/${locale}/coordinator/needs`)
        router.prefetch(`/${locale}/coordinator/donations`)
      }
    }, 1000)

    return () => clearTimeout(timeoutId)
  }, [locale, router])
}
