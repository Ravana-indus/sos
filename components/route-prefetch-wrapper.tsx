'use client'

import { usePrefetchLikelyRoutes } from '@/lib/utils/route-prefetch'

interface RoutePrefetchWrapperProps {
  locale: string
  children: React.ReactNode
}

/**
 * Wrapper component that prefetches likely routes based on user context
 */
export function RoutePrefetchWrapper({ locale, children }: RoutePrefetchWrapperProps) {
  usePrefetchLikelyRoutes(locale)
  
  return <>{children}</>
}
