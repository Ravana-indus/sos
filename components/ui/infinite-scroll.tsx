'use client'

import { useEffect, useRef, useState, ReactNode } from 'react'
import { cn } from '@/lib/utils'
import { Skeleton } from './skeleton'

interface InfiniteScrollProps {
  children: ReactNode
  onLoadMore: () => Promise<void>
  hasMore: boolean
  isLoading?: boolean
  threshold?: number
  className?: string
  loader?: ReactNode
}

/**
 * Infinite scroll component that loads more items when scrolling near the bottom
 * Uses Intersection Observer for efficient scroll detection
 */
export function InfiniteScroll({
  children,
  onLoadMore,
  hasMore,
  isLoading = false,
  threshold = 0.8,
  className,
  loader,
}: InfiniteScrollProps) {
  const [isLoadingMore, setIsLoadingMore] = useState(false)
  const observerTarget = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const observer = new IntersectionObserver(
      async (entries) => {
        const target = entries[0]
        if (target && target.isIntersecting && hasMore && !isLoadingMore && !isLoading) {
          setIsLoadingMore(true)
          try {
            await onLoadMore()
          } finally {
            setIsLoadingMore(false)
          }
        }
      },
      {
        threshold,
        rootMargin: '100px',
      }
    )

    const currentTarget = observerTarget.current
    if (currentTarget) {
      observer.observe(currentTarget)
    }

    return () => {
      if (currentTarget) {
        observer.unobserve(currentTarget)
      }
    }
  }, [hasMore, isLoadingMore, isLoading, onLoadMore, threshold])

  const defaultLoader = (
    <div className="space-y-3 p-4">
      {Array.from({ length: 3 }).map((_, i) => (
        <Skeleton key={i} className="h-24 w-full" />
      ))}
    </div>
  )

  return (
    <div className={cn('relative', className)}>
      {children}
      
      {hasMore && (
        <div ref={observerTarget} className="py-4">
          {(isLoadingMore || isLoading) && (loader || defaultLoader)}
        </div>
      )}
      
      {!hasMore && (
        <div className="py-8 text-center text-sm text-muted-foreground">
          No more items to load
        </div>
      )}
    </div>
  )
}

/**
 * Hook for managing infinite scroll pagination
 */
export function useInfiniteScroll<T>(
  fetchFn: (page: number, pageSize: number) => Promise<{ data: T[]; hasMore: boolean }>,
  pageSize: number = 20
) {
  const [items, setItems] = useState<T[]>([])
  const [page, setPage] = useState(1)
  const [hasMore, setHasMore] = useState(true)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<Error | null>(null)

  const loadMore = async () => {
    if (isLoading || !hasMore) return

    try {
      setIsLoading(true)
      setError(null)
      
      const result = await fetchFn(page, pageSize)
      
      setItems((prev) => [...prev, ...result.data])
      setHasMore(result.hasMore)
      setPage((prev) => prev + 1)
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to load more'))
    } finally {
      setIsLoading(false)
    }
  }

  const reset = () => {
    setItems([])
    setPage(1)
    setHasMore(true)
    setError(null)
  }

  return {
    items,
    hasMore,
    isLoading,
    error,
    loadMore,
    reset,
  }
}
