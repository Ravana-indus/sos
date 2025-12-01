'use client'

import { useCallback, useEffect, useState } from 'react'
import { useRealtimeSubscription } from './use-realtime-subscription'
import type { Dispatch } from '@/lib/types/database'
import type { RealtimePostgresChangesPayload } from '@supabase/supabase-js'

export interface UseDispatchesSubscriptionOptions {
  gsDivisionId?: number
  collectionPointId?: number
  status?: 'in-transit' | 'delivered'
  onDispatchAdded?: (dispatch: Dispatch) => void
  onDispatchUpdated?: (dispatch: Dispatch) => void
  onDispatchDeleted?: (dispatchId: number) => void
}

export interface UseDispatchesSubscriptionReturn {
  isConnected: boolean
  isConnecting: boolean
  error: Error | null
  reconnect: () => void
}

/**
 * Hook for subscribing to real-time changes on the dispatches table
 * 
 * @param options - Configuration for filtering and handling dispatch changes
 * @returns Connection state and control functions
 * 
 * @example
 * ```tsx
 * const { isConnected } = useDispatchesSubscription({
 *   gsDivisionId: 123,
 *   status: 'in-transit',
 *   onDispatchAdded: (dispatch) => {
 *     console.log('New dispatch:', dispatch)
 *   }
 * })
 * ```
 */
export function useDispatchesSubscription(
  options: UseDispatchesSubscriptionOptions = {}
): UseDispatchesSubscriptionReturn {
  const {
    gsDivisionId,
    collectionPointId,
    status,
    onDispatchAdded,
    onDispatchUpdated,
    onDispatchDeleted,
  } = options

  // Build filter based on provided options
  let filter: string | undefined
  if (gsDivisionId) {
    filter = `gs_division_id=eq.${gsDivisionId}`
  } else if (collectionPointId) {
    filter = `collection_point_id=eq.${collectionPointId}`
  } else if (status) {
    filter = `status=eq.${status}`
  }

  const handleInsert = useCallback(
    (payload: RealtimePostgresChangesPayload<Dispatch>) => {
      if (payload.new && onDispatchAdded) {
        const dispatch = payload.new as Dispatch
        // Apply client-side status filter if needed
        if (!status || dispatch.status === status) {
          onDispatchAdded(dispatch)
        }
      }
    },
    [onDispatchAdded, status]
  )

  const handleUpdate = useCallback(
    (payload: RealtimePostgresChangesPayload<Dispatch>) => {
      if (payload.new && onDispatchUpdated) {
        const dispatch = payload.new as Dispatch
        // Apply client-side status filter if needed
        if (!status || dispatch.status === status) {
          onDispatchUpdated(dispatch)
        }
      }
    },
    [onDispatchUpdated, status]
  )

  const handleDelete = useCallback(
    (payload: RealtimePostgresChangesPayload<Dispatch>) => {
      if (payload.old && onDispatchDeleted) {
        onDispatchDeleted((payload.old as Dispatch).id)
      }
    },
    [onDispatchDeleted]
  )

  const subscription = useRealtimeSubscription({
    table: 'dispatches',
    event: '*',
    filter,
    onInsert: handleInsert as Parameters<typeof useRealtimeSubscription>[0]['onInsert'],
    onUpdate: handleUpdate as Parameters<typeof useRealtimeSubscription>[0]['onUpdate'],
    onDelete: handleDelete as Parameters<typeof useRealtimeSubscription>[0]['onDelete'],
  })

  return subscription
}

/**
 * Hook that provides a stateful list of dispatches with real-time updates
 * 
 * @param initialDispatches - Initial list of dispatches
 * @param options - Subscription options
 * @returns Stateful dispatches array and connection state
 * 
 * @example
 * ```tsx
 * const { dispatches, isConnected } = useDispatchesWithRealtime(initialDispatches, {
 *   gsDivisionId: 123
 * })
 * ```
 */
export function useDispatchesWithRealtime(
  initialDispatches: Dispatch[],
  options: UseDispatchesSubscriptionOptions = {}
) {
  const [dispatches, setDispatches] = useState<Dispatch[]>(initialDispatches)

  // Update dispatches when initial data changes
  useEffect(() => {
    setDispatches(initialDispatches)
  }, [initialDispatches])

  const handleDispatchAdded = useCallback((dispatch: Dispatch) => {
    setDispatches((prev) => {
      // Check if dispatch already exists (avoid duplicates)
      if (prev.some((d) => d.id === dispatch.id)) {
        return prev
      }
      return [...prev, dispatch]
    })
  }, [])

  const handleDispatchUpdated = useCallback((dispatch: Dispatch) => {
    setDispatches((prev) =>
      prev.map((d) => (d.id === dispatch.id ? dispatch : d))
    )
  }, [])

  const handleDispatchDeleted = useCallback((dispatchId: number) => {
    setDispatches((prev) => prev.filter((d) => d.id !== dispatchId))
  }, [])

  const subscription = useDispatchesSubscription({
    ...options,
    onDispatchAdded: handleDispatchAdded,
    onDispatchUpdated: handleDispatchUpdated,
    onDispatchDeleted: handleDispatchDeleted,
  })

  return {
    dispatches,
    ...subscription,
  }
}
