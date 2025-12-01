'use client'

import { useCallback, useEffect, useState } from 'react'
import { useRealtimeSubscription } from './use-realtime-subscription'
import type { Donation } from '@/lib/types/database'
import type { RealtimePostgresChangesPayload } from '@supabase/supabase-js'

export interface UseDonationsSubscriptionOptions {
  gsDivisionId?: number
  collectionPointId?: number
  status?: 'pledged' | 'approved' | 'delivered' | 'rejected'
  onDonationAdded?: (donation: Donation) => void
  onDonationUpdated?: (donation: Donation) => void
  onDonationDeleted?: (donationId: number) => void
}

export interface UseDonationsSubscriptionReturn {
  isConnected: boolean
  isConnecting: boolean
  error: Error | null
  reconnect: () => void
}

/**
 * Hook for subscribing to real-time changes on the donations table
 * 
 * @param options - Configuration for filtering and handling donation changes
 * @returns Connection state and control functions
 * 
 * @example
 * ```tsx
 * const { isConnected } = useDonationsSubscription({
 *   gsDivisionId: 123,
 *   status: 'pledged',
 *   onDonationAdded: (donation) => {
 *     console.log('New donation:', donation)
 *   }
 * })
 * ```
 */
export function useDonationsSubscription(
  options: UseDonationsSubscriptionOptions = {}
): UseDonationsSubscriptionReturn {
  const {
    gsDivisionId,
    collectionPointId,
    status,
    onDonationAdded,
    onDonationUpdated,
    onDonationDeleted,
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
    (payload: RealtimePostgresChangesPayload<Donation>) => {
      if (payload.new && onDonationAdded) {
        const donation = payload.new as Donation
        // Apply client-side status filter if needed
        if (!status || donation.status === status) {
          onDonationAdded(donation)
        }
      }
    },
    [onDonationAdded, status]
  )

  const handleUpdate = useCallback(
    (payload: RealtimePostgresChangesPayload<Donation>) => {
      if (payload.new && onDonationUpdated) {
        const donation = payload.new as Donation
        // Apply client-side status filter if needed
        if (!status || donation.status === status) {
          onDonationUpdated(donation)
        }
      }
    },
    [onDonationUpdated, status]
  )

  const handleDelete = useCallback(
    (payload: RealtimePostgresChangesPayload<Donation>) => {
      if (payload.old && onDonationDeleted) {
        onDonationDeleted((payload.old as Donation).id)
      }
    },
    [onDonationDeleted]
  )

  const subscription = useRealtimeSubscription({
    table: 'donations',
    event: '*',
    filter,
    onInsert: handleInsert as Parameters<typeof useRealtimeSubscription>[0]['onInsert'],
    onUpdate: handleUpdate as Parameters<typeof useRealtimeSubscription>[0]['onUpdate'],
    onDelete: handleDelete as Parameters<typeof useRealtimeSubscription>[0]['onDelete'],
  })

  return subscription
}

/**
 * Hook that provides a stateful list of donations with real-time updates
 * 
 * @param initialDonations - Initial list of donations
 * @param options - Subscription options
 * @returns Stateful donations array and connection state
 * 
 * @example
 * ```tsx
 * const { donations, isConnected } = useDonationsWithRealtime(initialDonations, {
 *   gsDivisionId: 123
 * })
 * ```
 */
export function useDonationsWithRealtime(
  initialDonations: Donation[],
  options: UseDonationsSubscriptionOptions = {}
) {
  const [donations, setDonations] = useState<Donation[]>(initialDonations)

  // Update donations when initial data changes
  useEffect(() => {
    setDonations(initialDonations)
  }, [initialDonations])

  const handleDonationAdded = useCallback((donation: Donation) => {
    setDonations((prev) => {
      // Check if donation already exists (avoid duplicates)
      if (prev.some((d) => d.id === donation.id)) {
        return prev
      }
      return [...prev, donation]
    })
  }, [])

  const handleDonationUpdated = useCallback((donation: Donation) => {
    setDonations((prev) =>
      prev.map((d) => (d.id === donation.id ? donation : d))
    )
  }, [])

  const handleDonationDeleted = useCallback((donationId: number) => {
    setDonations((prev) => prev.filter((d) => d.id !== donationId))
  }, [])

  const subscription = useDonationsSubscription({
    ...options,
    onDonationAdded: handleDonationAdded,
    onDonationUpdated: handleDonationUpdated,
    onDonationDeleted: handleDonationDeleted,
  })

  return {
    donations,
    ...subscription,
  }
}
