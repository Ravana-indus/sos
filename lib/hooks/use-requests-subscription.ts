'use client'

import { useCallback, useEffect, useState } from 'react'
import { useRealtimeSubscription } from './use-realtime-subscription'
import type { Request } from '@/lib/types/database'
import type { RealtimePostgresChangesPayload } from '@supabase/supabase-js'

export interface UseRequestsSubscriptionOptions {
  gsDivisionId?: number
  dsDivisionId?: number
  districtId?: number
  trackingCode?: string
  status?: 'pending' | 'in-progress' | 'fulfilled' | 'closed'
  onRequestAdded?: (request: Request) => void
  onRequestUpdated?: (request: Request) => void
  onRequestDeleted?: (requestId: number) => void
}

export interface UseRequestsSubscriptionReturn {
  isConnected: boolean
  isConnecting: boolean
  error: Error | null
  reconnect: () => void
}

/**
 * Hook for subscribing to real-time changes on the requests table
 * 
 * @param options - Configuration for filtering and handling request changes
 * @returns Connection state and control functions
 * 
 * @example
 * ```tsx
 * const { isConnected } = useRequestsSubscription({
 *   gsDivisionId: 123,
 *   status: 'pending',
 *   onRequestAdded: (request) => {
 *     console.log('New request:', request)
 *   }
 * })
 * ```
 */
export function useRequestsSubscription(
  options: UseRequestsSubscriptionOptions = {}
): UseRequestsSubscriptionReturn {
  const {
    gsDivisionId,
    dsDivisionId,
    districtId,
    trackingCode,
    status,
    onRequestAdded,
    onRequestUpdated,
    onRequestDeleted,
  } = options

  // Build filter based on provided options
  let filter: string | undefined
  if (trackingCode) {
    filter = `tracking_code=eq.${trackingCode}`
  } else if (gsDivisionId) {
    filter = `gs_division_id=eq.${gsDivisionId}`
  } else if (dsDivisionId) {
    filter = `ds_division_id=eq.${dsDivisionId}`
  } else if (districtId) {
    filter = `district_id=eq.${districtId}`
  } else if (status) {
    filter = `status=eq.${status}`
  }

  const handleInsert = useCallback(
    (payload: RealtimePostgresChangesPayload<Request>) => {
      if (payload.new && onRequestAdded) {
        const request = payload.new as Request
        // Apply client-side status filter if needed
        if (!status || request.status === status) {
          onRequestAdded(request)
        }
      }
    },
    [onRequestAdded, status]
  )

  const handleUpdate = useCallback(
    (payload: RealtimePostgresChangesPayload<Request>) => {
      if (payload.new && onRequestUpdated) {
        const request = payload.new as Request
        // Apply client-side status filter if needed
        if (!status || request.status === status) {
          onRequestUpdated(request)
        }
      }
    },
    [onRequestUpdated, status]
  )

  const handleDelete = useCallback(
    (payload: RealtimePostgresChangesPayload<Request>) => {
      if (payload.old && onRequestDeleted) {
        onRequestDeleted((payload.old as Request).id)
      }
    },
    [onRequestDeleted]
  )

  const subscription = useRealtimeSubscription({
    table: 'requests',
    event: '*',
    filter,
    onInsert: handleInsert as Parameters<typeof useRealtimeSubscription>[0]['onInsert'],
    onUpdate: handleUpdate as Parameters<typeof useRealtimeSubscription>[0]['onUpdate'],
    onDelete: handleDelete as Parameters<typeof useRealtimeSubscription>[0]['onDelete'],
  })

  return subscription
}

/**
 * Hook that provides a stateful list of requests with real-time updates
 * 
 * @param initialRequests - Initial list of requests
 * @param options - Subscription options
 * @returns Stateful requests array and connection state
 * 
 * @example
 * ```tsx
 * const { requests, isConnected } = useRequestsWithRealtime(initialRequests, {
 *   gsDivisionId: 123
 * })
 * ```
 */
export function useRequestsWithRealtime(
  initialRequests: Request[],
  options: UseRequestsSubscriptionOptions = {}
) {
  const [requests, setRequests] = useState<Request[]>(initialRequests)

  // Update requests when initial data changes
  useEffect(() => {
    setRequests(initialRequests)
  }, [initialRequests])

  const handleRequestAdded = useCallback((request: Request) => {
    setRequests((prev) => {
      // Check if request already exists (avoid duplicates)
      if (prev.some((r) => r.id === request.id)) {
        return prev
      }
      return [...prev, request]
    })
  }, [])

  const handleRequestUpdated = useCallback((request: Request) => {
    setRequests((prev) =>
      prev.map((r) => (r.id === request.id ? request : r))
    )
  }, [])

  const handleRequestDeleted = useCallback((requestId: number) => {
    setRequests((prev) => prev.filter((r) => r.id !== requestId))
  }, [])

  const subscription = useRequestsSubscription({
    ...options,
    onRequestAdded: handleRequestAdded,
    onRequestUpdated: handleRequestUpdated,
    onRequestDeleted: handleRequestDeleted,
  })

  return {
    requests,
    ...subscription,
  }
}

/**
 * Hook for tracking a single request by tracking code with real-time updates
 * 
 * @param trackingCode - The tracking code to monitor
 * @param initialRequest - Initial request data (optional)
 * @returns Stateful request and connection state
 * 
 * @example
 * ```tsx
 * const { request, isConnected } = useRequestTracking('ABC123')
 * ```
 */
export function useRequestTracking(
  trackingCode: string,
  initialRequest?: Request | null
) {
  // Initialize state with initialRequest
  const [request, setRequest] = useState<Request | null>(() => initialRequest || null)

  // Use a ref to track if we've already set the initial request
  const hasSetInitialRef = useState(false)[0]
  
  // Only update if initialRequest changes and we haven't set it yet
  if (initialRequest !== undefined && initialRequest !== request && !hasSetInitialRef) {
    setRequest(initialRequest)
  }

  const handleRequestUpdated = useCallback((updatedRequest: Request) => {
    setRequest(updatedRequest)
  }, [])

  const subscription = useRequestsSubscription({
    trackingCode,
    onRequestAdded: handleRequestUpdated,
    onRequestUpdated: handleRequestUpdated,
  })

  return {
    request,
    ...subscription,
  }
}
