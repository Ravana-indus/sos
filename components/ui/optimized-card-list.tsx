'use client'

import { memo, ReactNode } from 'react'
import { VirtualList } from './virtual-list'
import { InfiniteScroll } from './infinite-scroll'
import { Card } from '@/components/mobile/card'
import { cn } from '@/lib/utils'

interface OptimizedCardListProps<T extends { id: string | number }> {
  items: T[]
  renderCard: (item: T) => ReactNode
  onItemClick?: (item: T) => void
  onLoadMore?: () => Promise<void>
  hasMore?: boolean
  isLoading?: boolean
  estimateSize?: number
  className?: string
  emptyMessage?: string
  useVirtualization?: boolean
}

/**
 * Optimized card list component with virtual scrolling and infinite scroll
 * Automatically chooses between virtual scrolling and infinite scroll based on item count
 */
function OptimizedCardListComponent<T extends { id: string | number }>({
  items,
  renderCard,
  onItemClick,
  onLoadMore,
  hasMore = false,
  isLoading = false,
  estimateSize = 120,
  className,
  emptyMessage = 'No items to display',
  useVirtualization = true,
}: OptimizedCardListProps<T>) {
  // Use virtual scrolling for large lists (>100 items)
  const shouldUseVirtualization = useVirtualization && items.length > 100

  if (items.length === 0 && !isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <p className="text-muted-foreground">{emptyMessage}</p>
      </div>
    )
  }

  const renderItem = (item: T, index: number) => (
    <div
      key={item.id}
      onClick={() => onItemClick?.(item)}
      className={cn('cursor-pointer', index > 0 && 'mt-3')}
    >
      {renderCard(item)}
    </div>
  )

  if (shouldUseVirtualization) {
    return (
      <VirtualList
        items={items}
        renderItem={renderItem}
        estimateSize={estimateSize}
        className={cn('h-full', className)}
        itemClassName="px-4"
      />
    )
  }

  if (onLoadMore) {
    return (
      <InfiniteScroll
        onLoadMore={onLoadMore}
        hasMore={hasMore}
        isLoading={isLoading}
        className={className}
      >
        <div className="space-y-3 px-4">
          {items.map((item) => (
            <div
              key={item.id}
              onClick={() => onItemClick?.(item)}
              className="cursor-pointer"
            >
              {renderCard(item)}
            </div>
          ))}
        </div>
      </InfiniteScroll>
    )
  }

  return (
    <div className={cn('space-y-3 px-4', className)}>
      {items.map((item) => (
        <div
          key={item.id}
          onClick={() => onItemClick?.(item)}
          className="cursor-pointer"
        >
          {renderCard(item)}
        </div>
      ))}
    </div>
  )
}

// Memoize the component to prevent unnecessary re-renders
export const OptimizedCardList = memo(
  OptimizedCardListComponent,
  (prevProps, nextProps) => {
    // Re-render if items array reference changes
    if (prevProps.items !== nextProps.items) return false
    // Re-render if loading state changes
    if (prevProps.isLoading !== nextProps.isLoading) return false
    // Re-render if hasMore changes
    if (prevProps.hasMore !== nextProps.hasMore) return false
    // Otherwise, don't re-render
    return true
  }
) as typeof OptimizedCardListComponent

/**
 * Memoized card item component for use in lists
 */
interface CardItemProps {
  id: string | number
  children: ReactNode
  onClick?: () => void
  className?: string
}

export const MemoizedCardItem = memo(
  ({ children, onClick, className }: CardItemProps) => {
    return (
      <Card onClick={onClick} className={className}>
        {children}
      </Card>
    )
  },
  (prevProps, nextProps) => {
    // Only re-render if id or children change
    return prevProps.id === nextProps.id && prevProps.children === nextProps.children
  }
)

MemoizedCardItem.displayName = 'MemoizedCardItem'
