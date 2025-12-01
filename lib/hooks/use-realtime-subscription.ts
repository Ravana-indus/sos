'use client'

import { useEffect, useRef, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import type { RealtimeChannel, RealtimePostgresChangesPayload } from '@supabase/supabase-js'

export type RealtimeEvent = 'INSERT' | 'UPDATE' | 'DELETE' | '*'

export interface UseRealtimeSubscriptionOptions<T extends { [key: string]: unknown } = { [key: string]: unknown }> {
  table: string
  event?: RealtimeEvent
  filter?: string
  schema?: string
  onInsert?: (payload: RealtimePostgresChangesPayload<T>) => void
  onUpdate?: (payload: RealtimePostgresChangesPayload<T>) => void
  onDelete?: (payload: RealtimePostgresChangesPayload<T>) => void
  onChange?: (payload: RealtimePostgresChangesPayload<T>) => void
}

export interface UseRealtimeSubscriptionReturn {
  isConnected: boolean
  isConnecting: boolean
  error: Error | null
  reconnect: () => void
}

/**
 * Generic hook for subscribing to real-time Postgres changes via Supabase Realtime
 * 
 * @param options - Configuration for the subscription
 * @returns Connection state and control functions
 * 
 * @example
 * ```tsx
 * const { isConnected, error } = useRealtimeSubscription({
 *   table: 'donations',
 *   event: '*',
 *   filter: 'gs_division_id=eq.123',
 *   onChange: (payload) => {
 *     console.log('Change detected:', payload)
 *   }
 * })
 * ```
 */
export function useRealtimeSubscription<T extends { [key: string]: unknown } = { [key: string]: unknown }>(
  options: UseRealtimeSubscriptionOptions<T>
): UseRealtimeSubscriptionReturn {
  const {
    table,
    event = '*',
    filter,
    schema = 'public',
    onInsert,
    onUpdate,
    onDelete,
    onChange,
  } = options

  const [isConnected, setIsConnected] = useState(false)
  const [isConnecting, setIsConnecting] = useState(true)
  const [error, setError] = useState<Error | null>(null)
  
  const channelRef = useRef<RealtimeChannel | null>(null)
  const supabase = createClient()
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | undefined>(undefined)

  const connect = () => {
    try {
      setIsConnecting(true)
      setError(null)

      // Create unique channel name
      const channelName = `${table}-${event}${filter ? `-${filter}` : ''}-${Date.now()}`

      // Create channel
      const channel = supabase.channel(channelName)

      // Configure postgres changes subscription
      const config: {
        event: RealtimeEvent
        schema: string
        table: string
        filter?: string
      } = {
        event,
        schema,
        table,
      }
      
      if (filter) {
        config.filter = filter
      }

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (channel as any).on(
        'postgres_changes',
        config,
        (payload: RealtimePostgresChangesPayload<T>) => {
          // Call specific event handlers
          if (payload.eventType === 'INSERT' && onInsert) {
            onInsert(payload)
          } else if (payload.eventType === 'UPDATE' && onUpdate) {
            onUpdate(payload)
          } else if (payload.eventType === 'DELETE' && onDelete) {
            onDelete(payload)
          }

          // Call generic change handler
          if (onChange) {
            onChange(payload)
          }
        }
      )

      // Subscribe and handle connection state
      channel
        .subscribe((status) => {
          if (status === 'SUBSCRIBED') {
            setIsConnected(true)
            setIsConnecting(false)
            setError(null)
          } else if (status === 'CHANNEL_ERROR') {
            setIsConnected(false)
            setIsConnecting(false)
            setError(new Error('Channel subscription error'))
            
            // Attempt reconnection after 5 seconds
            reconnectTimeoutRef.current = setTimeout(() => {
              reconnect()
            }, 5000)
          } else if (status === 'TIMED_OUT') {
            setIsConnected(false)
            setIsConnecting(false)
            setError(new Error('Channel subscription timed out'))
            
            // Attempt reconnection after 5 seconds
            reconnectTimeoutRef.current = setTimeout(() => {
              reconnect()
            }, 5000)
          } else if (status === 'CLOSED') {
            setIsConnected(false)
            setIsConnecting(false)
          }
        })

      channelRef.current = channel
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Unknown error'))
      setIsConnecting(false)
      setIsConnected(false)
    }
  }

  const disconnect = () => {
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current)
    }

    if (channelRef.current) {
      supabase.removeChannel(channelRef.current)
      channelRef.current = null
    }

    setIsConnected(false)
    setIsConnecting(false)
  }

  const reconnect = () => {
    disconnect()
    connect()
  }

  // Connect on mount
  useEffect(() => {
    connect()

    // Cleanup on unmount
    return () => {
      disconnect()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [table, event, filter, schema])

  return {
    isConnected,
    isConnecting,
    error,
    reconnect,
  }
}
