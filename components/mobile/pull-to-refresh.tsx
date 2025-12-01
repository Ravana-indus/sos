'use client'

import { ReactNode, useState, useRef, useEffect } from 'react'
import { Loader2 } from 'lucide-react'

interface PullToRefreshProps {
  onRefresh: () => Promise<void>
  children: ReactNode
  threshold?: number // Distance in pixels to trigger refresh
  disabled?: boolean
}

export function PullToRefresh({
  onRefresh,
  children,
  threshold = 80,
  disabled = false,
}: PullToRefreshProps) {
  const [pullDistance, setPullDistance] = useState(0)
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [canPull, setCanPull] = useState(false)
  const startY = useRef(0)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const handleTouchStart = (e: TouchEvent) => {
      if (disabled || isRefreshing) return

      // Only allow pull-to-refresh when scrolled to top
      const isAtTop = container.scrollTop === 0
      setCanPull(isAtTop)

      if (isAtTop) {
        startY.current = e.touches[0]?.clientY ?? 0
      }
    }

    const handleTouchMove = (e: TouchEvent) => {
      if (disabled || isRefreshing || !canPull) return

      const currentY = e.touches[0]?.clientY ?? 0
      const distance = currentY - startY.current

      if (distance > 0) {
        // Apply resistance to pull distance
        const resistance = 0.5
        const adjustedDistance = distance * resistance
        setPullDistance(Math.min(adjustedDistance, threshold * 1.5))

        // Prevent default scroll behavior when pulling
        if (distance > 10) {
          e.preventDefault()
        }
      }
    }

    const handleTouchEnd = async () => {
      if (disabled || isRefreshing || !canPull) return

      if (pullDistance >= threshold) {
        setIsRefreshing(true)
        try {
          await onRefresh()
        } finally {
          setIsRefreshing(false)
        }
      }

      setPullDistance(0)
      setCanPull(false)
      startY.current = 0
    }

    container.addEventListener('touchstart', handleTouchStart, { passive: true })
    container.addEventListener('touchmove', handleTouchMove, { passive: false })
    container.addEventListener('touchend', handleTouchEnd, { passive: true })

    return () => {
      container.removeEventListener('touchstart', handleTouchStart)
      container.removeEventListener('touchmove', handleTouchMove)
      container.removeEventListener('touchend', handleTouchEnd)
    }
  }, [disabled, isRefreshing, canPull, pullDistance, threshold, onRefresh])

  const pullProgress = Math.min(pullDistance / threshold, 1)
  const showRefreshIndicator = pullDistance > 0 || isRefreshing

  return (
    <div ref={containerRef} className="relative h-full overflow-y-auto">
      {/* Pull indicator */}
      {showRefreshIndicator && (
        <div
          className="absolute left-0 right-0 top-0 z-10 flex items-center justify-center transition-opacity"
          style={{
            height: `${Math.max(pullDistance, isRefreshing ? 60 : 0)}px`,
            opacity: isRefreshing ? 1 : pullProgress,
          }}
        >
          <div className="flex items-center gap-2 rounded-full bg-background px-4 py-2 shadow-md">
            <Loader2
              className={`h-5 w-5 ${isRefreshing ? 'animate-spin' : ''}`}
              style={{
                transform: `rotate(${pullProgress * 360}deg)`,
              }}
            />
            <span className="text-sm font-medium">
              {isRefreshing ? 'Refreshing...' : pullProgress >= 1 ? 'Release to refresh' : 'Pull to refresh'}
            </span>
          </div>
        </div>
      )}

      {/* Content */}
      <div
        style={{
          transform: `translateY(${isRefreshing ? 60 : pullDistance}px)`,
          transition: isRefreshing || pullDistance === 0 ? 'transform 0.2s ease-out' : 'none',
        }}
      >
        {children}
      </div>
    </div>
  )
}
