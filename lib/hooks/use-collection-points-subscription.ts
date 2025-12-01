'use client'

import { useCallback, useEffect, useState } from 'react'
import { useRealtimeSubscription } from './use-realtime-subscription'
import type { CollectionPoint, CollectionPointStock } from '@/lib/types/database'
import type { RealtimePostgresChangesPayload } from '@supabase/supabase-js'

export interface UseCollectionPointsSubscriptionOptions {
  isActive?: boolean
  onCollectionPointAdded?: (collectionPoint: CollectionPoint) => void
  onCollectionPointUpdated?: (collectionPoint: CollectionPoint) => void
  onCollectionPointDeleted?: (collectionPointId: number) => void
}

export interface UseCollectionPointsSubscriptionReturn {
  isConnected: boolean
  isConnecting: boolean
  error: Error | null
  reconnect: () => void
}

/**
 * Hook for subscribing to real-time changes on the collection_points table
 * 
 * @param options - Configuration for filtering and handling collection point changes
 * @returns Connection state and control functions
 */
export function useCollectionPointsSubscription(
  options: UseCollectionPointsSubscriptionOptions = {}
): UseCollectionPointsSubscriptionReturn {
  const {
    isActive,
    onCollectionPointAdded,
    onCollectionPointUpdated,
    onCollectionPointDeleted,
  } = options

  const filter = isActive !== undefined ? `is_active=eq.${isActive}` : undefined

  const handleInsert = useCallback(
    (payload: RealtimePostgresChangesPayload<CollectionPoint>) => {
      if (payload.new && onCollectionPointAdded) {
        const collectionPoint = payload.new as CollectionPoint
        if (isActive === undefined || collectionPoint.is_active === isActive) {
          onCollectionPointAdded(collectionPoint)
        }
      }
    },
    [onCollectionPointAdded, isActive]
  )

  const handleUpdate = useCallback(
    (payload: RealtimePostgresChangesPayload<CollectionPoint>) => {
      if (payload.new && onCollectionPointUpdated) {
        const collectionPoint = payload.new as CollectionPoint
        if (isActive === undefined || collectionPoint.is_active === isActive) {
          onCollectionPointUpdated(collectionPoint)
        }
      }
    },
    [onCollectionPointUpdated, isActive]
  )

  const handleDelete = useCallback(
    (payload: RealtimePostgresChangesPayload<CollectionPoint>) => {
      if (payload.old && onCollectionPointDeleted) {
        onCollectionPointDeleted((payload.old as CollectionPoint).id)
      }
    },
    [onCollectionPointDeleted]
  )

  const subscription = useRealtimeSubscription({
    table: 'collection_points',
    event: '*',
    filter,
    onInsert: handleInsert as Parameters<typeof useRealtimeSubscription>[0]['onInsert'],
    onUpdate: handleUpdate as Parameters<typeof useRealtimeSubscription>[0]['onUpdate'],
    onDelete: handleDelete as Parameters<typeof useRealtimeSubscription>[0]['onDelete'],
  })

  return subscription
}

/**
 * Hook that provides a stateful list of collection points with real-time updates
 */
export function useCollectionPointsWithRealtime(
  initialCollectionPoints: CollectionPoint[],
  options: UseCollectionPointsSubscriptionOptions = {}
) {
  const [collectionPoints, setCollectionPoints] = useState<CollectionPoint[]>(
    initialCollectionPoints
  )

  useEffect(() => {
    setCollectionPoints(initialCollectionPoints)
  }, [initialCollectionPoints])

  const handleCollectionPointAdded = useCallback((collectionPoint: CollectionPoint) => {
    setCollectionPoints((prev) => {
      if (prev.some((cp) => cp.id === collectionPoint.id)) {
        return prev
      }
      return [...prev, collectionPoint]
    })
  }, [])

  const handleCollectionPointUpdated = useCallback((collectionPoint: CollectionPoint) => {
    setCollectionPoints((prev) =>
      prev.map((cp) => (cp.id === collectionPoint.id ? collectionPoint : cp))
    )
  }, [])

  const handleCollectionPointDeleted = useCallback((collectionPointId: number) => {
    setCollectionPoints((prev) => prev.filter((cp) => cp.id !== collectionPointId))
  }, [])

  const subscription = useCollectionPointsSubscription({
    ...options,
    onCollectionPointAdded: handleCollectionPointAdded,
    onCollectionPointUpdated: handleCollectionPointUpdated,
    onCollectionPointDeleted: handleCollectionPointDeleted,
  })

  return {
    collectionPoints,
    ...subscription,
  }
}

export interface UseCollectionPointStockSubscriptionOptions {
  collectionPointId?: number
  onStockAdded?: (stock: CollectionPointStock) => void
  onStockUpdated?: (stock: CollectionPointStock) => void
  onStockDeleted?: (stockId: number) => void
}

/**
 * Hook for subscribing to real-time changes on the collection_point_stock table
 */
export function useCollectionPointStockSubscription(
  options: UseCollectionPointStockSubscriptionOptions = {}
): UseCollectionPointsSubscriptionReturn {
  const {
    collectionPointId,
    onStockAdded,
    onStockUpdated,
    onStockDeleted,
  } = options

  const filter = collectionPointId
    ? `collection_point_id=eq.${collectionPointId}`
    : undefined

  const handleInsert = useCallback(
    (payload: RealtimePostgresChangesPayload<CollectionPointStock>) => {
      if (payload.new && onStockAdded) {
        onStockAdded(payload.new as CollectionPointStock)
      }
    },
    [onStockAdded]
  )

  const handleUpdate = useCallback(
    (payload: RealtimePostgresChangesPayload<CollectionPointStock>) => {
      if (payload.new && onStockUpdated) {
        onStockUpdated(payload.new as CollectionPointStock)
      }
    },
    [onStockUpdated]
  )

  const handleDelete = useCallback(
    (payload: RealtimePostgresChangesPayload<CollectionPointStock>) => {
      if (payload.old && onStockDeleted) {
        onStockDeleted((payload.old as CollectionPointStock).id)
      }
    },
    [onStockDeleted]
  )

  const subscription = useRealtimeSubscription({
    table: 'collection_point_stock',
    event: '*',
    filter,
    onInsert: handleInsert as Parameters<typeof useRealtimeSubscription>[0]['onInsert'],
    onUpdate: handleUpdate as Parameters<typeof useRealtimeSubscription>[0]['onUpdate'],
    onDelete: handleDelete as Parameters<typeof useRealtimeSubscription>[0]['onDelete'],
  })

  return subscription
}

/**
 * Hook that provides a stateful list of stock items with real-time updates
 */
export function useCollectionPointStockWithRealtime(
  initialStock: CollectionPointStock[],
  options: UseCollectionPointStockSubscriptionOptions = {}
) {
  const [stock, setStock] = useState<CollectionPointStock[]>(initialStock)

  useEffect(() => {
    setStock(initialStock)
  }, [initialStock])

  const handleStockAdded = useCallback((stockItem: CollectionPointStock) => {
    setStock((prev) => {
      if (prev.some((s) => s.id === stockItem.id)) {
        return prev
      }
      return [...prev, stockItem]
    })
  }, [])

  const handleStockUpdated = useCallback((stockItem: CollectionPointStock) => {
    setStock((prev) =>
      prev.map((s) => (s.id === stockItem.id ? stockItem : s))
    )
  }, [])

  const handleStockDeleted = useCallback((stockId: number) => {
    setStock((prev) => prev.filter((s) => s.id !== stockId))
  }, [])

  const subscription = useCollectionPointStockSubscription({
    ...options,
    onStockAdded: handleStockAdded,
    onStockUpdated: handleStockUpdated,
    onStockDeleted: handleStockDeleted,
  })

  return {
    stock,
    ...subscription,
  }
}
