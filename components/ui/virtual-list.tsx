'use client'

import { useVirtualizer } from '@tanstack/react-virtual'
import { useRef, ReactNode } from 'react'
import { cn } from '@/lib/utils'

interface VirtualListProps<T> {
  items: T[]
  renderItem: (item: T, index: number) => ReactNode
  estimateSize?: number
  overscan?: number
  className?: string
  itemClassName?: string
  onEndReached?: () => void
  endReachedThreshold?: number
}

/**
 * Virtual list component for rendering large lists efficiently
 * Only renders visible items to improve performance
 */
export function VirtualList<T>({
  items,
  renderItem,
  estimateSize = 100,
  overscan = 5,
  className,
  itemClassName,
  onEndReached,
  endReachedThreshold = 0.8,
}: VirtualListProps<T>) {
  const parentRef = useRef<HTMLDivElement>(null)

  const virtualizer = useVirtualizer({
    count: items.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => estimateSize,
    overscan,
  })

  // Handle infinite scroll
  const virtualItems = virtualizer.getVirtualItems()
  const lastItem = virtualItems[virtualItems.length - 1]

  if (
    lastItem &&
    onEndReached &&
    lastItem.index >= items.length * endReachedThreshold
  ) {
    onEndReached()
  }

  return (
    <div
      ref={parentRef}
      className={cn('overflow-auto', className)}
      style={{
        height: '100%',
        width: '100%',
      }}
    >
      <div
        style={{
          height: `${virtualizer.getTotalSize()}px`,
          width: '100%',
          position: 'relative',
        }}
      >
        {virtualizer.getVirtualItems().map((virtualItem) => {
          const item = items[virtualItem.index]
          if (!item) return null
          
          return (
            <div
              key={virtualItem.key}
              className={itemClassName}
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                height: `${virtualItem.size}px`,
                transform: `translateY(${virtualItem.start}px)`,
              }}
            >
              {renderItem(item, virtualItem.index)}
            </div>
          )
        })}
      </div>
    </div>
  )
}

/**
 * Virtual grid component for rendering large grids efficiently
 */
interface VirtualGridProps<T> {
  items: T[]
  renderItem: (item: T, index: number) => ReactNode
  columns: number
  estimateSize?: number
  gap?: number
  overscan?: number
  className?: string
  onEndReached?: () => void
}

export function VirtualGrid<T>({
  items,
  renderItem,
  columns,
  estimateSize = 200,
  gap = 16,
  overscan = 5,
  className,
  onEndReached,
}: VirtualGridProps<T>) {
  const parentRef = useRef<HTMLDivElement>(null)

  // Calculate rows
  const rows = Math.ceil(items.length / columns)

  const virtualizer = useVirtualizer({
    count: rows,
    getScrollElement: () => parentRef.current,
    estimateSize: () => estimateSize,
    overscan,
  })

  // Handle infinite scroll
  const virtualItems = virtualizer.getVirtualItems()
  const lastItem = virtualItems[virtualItems.length - 1]

  if (lastItem && onEndReached && lastItem.index >= rows * 0.8) {
    onEndReached()
  }

  return (
    <div
      ref={parentRef}
      className={cn('overflow-auto', className)}
      style={{
        height: '100%',
        width: '100%',
      }}
    >
      <div
        style={{
          height: `${virtualizer.getTotalSize()}px`,
          width: '100%',
          position: 'relative',
        }}
      >
        {virtualizer.getVirtualItems().map((virtualRow) => {
          const startIndex = virtualRow.index * columns
          const rowItems = items.slice(startIndex, startIndex + columns)

          return (
            <div
              key={virtualRow.key}
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                height: `${virtualRow.size}px`,
                transform: `translateY(${virtualRow.start}px)`,
                display: 'grid',
                gridTemplateColumns: `repeat(${columns}, 1fr)`,
                gap: `${gap}px`,
              }}
            >
              {rowItems.map((item, colIndex) =>
                renderItem(item, startIndex + colIndex)
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
