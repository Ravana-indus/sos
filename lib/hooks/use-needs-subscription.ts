'use client'

import { useCallback, useEffect, useState } from 'react'
import { useRealtimeSubscription } from './use-realtime-subscription'
import type { Need } from '@/lib/types/database'
import type { RealtimePostgresChangesPayload } from '@supabase/supabase-js'

export interface UseNeedsSubscriptionOptions {
  gsDivisionId?: number
  dsDivisionId?: number
  districtId?: number
  onNeedAdded?: (need: Need) => void
  onNeedUpdated?: (need: Need) => void
  onNeedDeleted?: (needId: number) => void
}

export interface UseNeedsSubscriptionReturn {
  isConnected: boolean
  isConnecting: boolean
  error: Error | null
  reconnect: () => void
}

/**
 * Hook for subscribing to real-time changes on the needs table
 * 
 * @param options - Configuration for filtering and handling need changes
 * @returns Connection state and control functions
 * 
 * @example
 * ```tsx
 * const { isConnected } = useNeedsSubscription({
 *   gsDivisionId: 123,
 *   onNeedAdded: (need) => {
 *     console.log('New need:', need)
 *   }
 * })
 * ```
 */
export function useNeedsSubscription(
  options: UseNeedsSubscriptionOptions = {}
): UseNeedsSubscriptionReturn {
  const {
    gsDivisionId,
    dsDivisionId,
    districtId,
    onNeedAdded,
    onNeedUpdated,
    onNeedDeleted,
  } = options

  // Build filter based on provided IDs
  const filter = gsDivisionId
    ? `gs_division_id=eq.${gsDivisionId}`
    : dsDivisionId
      ? `ds_division_id=eq.${dsDivisionId}`
      : districtId
        ? `district_id=eq.${districtId}`
        : undefined

  const handleInsert = useCallback(
    (payload: RealtimePostgresChangesPayload<Need>) => {
      if (payload.new && onNeedAdded) {
        onNeedAdded(payload.new as Need)
      }
    },
    [onNeedAdded]
  )

  const handleUpdate = useCallback(
    (payload: RealtimePostgresChangesPayload<Need>) => {
      if (payload.new && onNeedUpdated) {
        onNeedUpdated(payload.new as Need)
      }
    },
    [onNeedUpdated]
  )

  const handleDelete = useCallback(
    (payload: RealtimePostgresChangesPayload<Need>) => {
      if (payload.old && onNeedDeleted) {
        onNeedDeleted((payload.old as Need).id)
      }
    },
    [onNeedDeleted]
  )

  const subscription = useRealtimeSubscription({
    table: 'needs',
    event: '*',
    filter,
    onInsert: handleInsert as Parameters<typeof useRealtimeSubscription>[0]['onInsert'],
    onUpdate: handleUpdate as Parameters<typeof useRealtimeSubscription>[0]['onUpdate'],
    onDelete: handleDelete as Parameters<typeof useRealtimeSubscription>[0]['onDelete'],
  })

  return subscription
}

/**
 * Hook that provides a stateful list of needs with real-time updates
 * 
 * @param initialNeeds - Initial list of needs
 * @param options - Subscription options
 * @returns Stateful needs array and connection state
 * 
 * @example
 * ```tsx
 * const { needs, isConnected } = useNeedsWithRealtime(initialNeeds, {
 *   gsDivisionId: 123
 * })
 * ```
 */
export function useNeedsWithRealtime(
  initialNeeds: Need[],
  options: UseNeedsSubscriptionOptions = {}
) {
  const [needs, setNeeds] = useState<Need[]>(initialNeeds)

  // Update needs when initial data changes
  useEffect(() => {
    setNeeds(initialNeeds)
  }, [initialNeeds])

  const handleNeedAdded = useCallback((need: Need) => {
    setNeeds((prev) => {
      // Check if need already exists (avoid duplicates)
      if (prev.some((n) => n.id === need.id)) {
        return prev
      }
      return [...prev, need]
    })
  }, [])

  const handleNeedUpdated = useCallback((need: Need) => {
    setNeeds((prev) =>
      prev.map((n) => (n.id === need.id ? need : n))
    )
  }, [])

  const handleNeedDeleted = useCallback((needId: number) => {
    setNeeds((prev) => prev.filter((n) => n.id !== needId))
  }, [])

  const subscription = useNeedsSubscription({
    ...options,
    onNeedAdded: handleNeedAdded,
    onNeedUpdated: handleNeedUpdated,
    onNeedDeleted: handleNeedDeleted,
  })

  return {
    needs,
    ...subscription,
  }
}
