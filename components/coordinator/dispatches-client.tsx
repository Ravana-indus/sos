'use client'

import { useState, useEffect, useMemo } from 'react'
import { useDispatchesSubscription } from '@/lib/hooks/use-dispatches-subscription'
import { useSwipeGesture } from '@/lib/hooks/use-swipe-gesture'
import { FloatingActionButton } from '@/components/mobile/floating-action-button'
import { Card } from '@/components/mobile/card'
import { PullToRefresh } from '@/components/mobile/pull-to-refresh'
import { DispatchFormSheet } from './dispatch-form-sheet'
import { DispatchDetailSheet } from './dispatch-detail-sheet'
import type { Dispatch, CollectionPoint } from '@/lib/types/database'
import { format } from 'date-fns'
import { Plus, Package, MapPin, Calendar, CheckCircle2, Truck } from 'lucide-react'

interface DispatchesClientProps {
  initialDispatches: Dispatch[]
  collectionPoints: CollectionPoint[]
}

export function DispatchesClient({
  initialDispatches,
  collectionPoints,
}: DispatchesClientProps) {
  const [dispatches, setDispatches] = useState<Dispatch[]>(initialDispatches)
  const [filteredDispatches, setFilteredDispatches] = useState<Dispatch[]>(initialDispatches)
  const [selectedFilter, setSelectedFilter] = useState<'all' | 'in-transit' | 'delivered'>('all')
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [selectedDispatch, setSelectedDispatch] = useState<Dispatch | null>(null)
  const [isDetailOpen, setIsDetailOpen] = useState(false)

  // Subscribe to real-time updates
  useDispatchesSubscription({
    onDispatchAdded: (dispatch) => {
      setDispatches((prev) => [dispatch, ...prev])
    },
    onDispatchUpdated: (dispatch) => {
      setDispatches((prev) =>
        prev.map((d) => (d.id === dispatch.id ? dispatch : d))
      )
    },
    onDispatchDeleted: (dispatchId) => {
      setDispatches((prev) => prev.filter((d) => d.id !== dispatchId))
    },
  })

  // Apply filters using useMemo instead of useEffect
  const filteredDispatchesList = useMemo(() => {
    if (selectedFilter === 'all') {
      return dispatches
    } else {
      return dispatches.filter((d) => d.status === selectedFilter)
    }
  }, [dispatches, selectedFilter])

  // Update state only when the computed value changes
  useEffect(() => {
    setFilteredDispatches(filteredDispatchesList)
  }, [filteredDispatchesList])

  const handleRefresh = async () => {
    try {
      const response = await fetch('/api/coordinator/dispatches')
      if (response.ok) {
        const data = await response.json()
        setDispatches(data.data || [])
      }
    } catch (error) {
      console.error('Error refreshing dispatches:', error)
    }
  }

  const handleDispatchClick = (dispatch: Dispatch) => {
    setSelectedDispatch(dispatch)
    setIsDetailOpen(true)
  }

  const handleMarkDelivered = async (dispatch: Dispatch) => {
    try {
      const response = await fetch(`/api/coordinator/dispatches/${dispatch.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ action: 'mark_delivered' }),
      })

      if (response.ok) {
        // Update will come through real-time subscription
      }
    } catch (error) {
      console.error('Error marking dispatch as delivered:', error)
    }
  }

  const filters = [
    { value: 'all' as const, label: 'All', count: dispatches.length },
    {
      value: 'in-transit' as const,
      label: 'In Transit',
      count: dispatches.filter((d) => d.status === 'in-transit').length,
    },
    {
      value: 'delivered' as const,
      label: 'Delivered',
      count: dispatches.filter((d) => d.status === 'delivered').length,
    },
  ]

  return (
    <div className="min-h-screen bg-background pb-20">
      {/* Filter Chips */}
      <div className="sticky top-0 z-10 bg-background border-b">
        <div className="flex gap-2 p-4 overflow-x-auto">
          {filters.map((filter) => (
            <button
              key={filter.value}
              onClick={() => setSelectedFilter(filter.value)}
              className={`flex-shrink-0 px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                selectedFilter === filter.value
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-muted text-muted-foreground hover:bg-muted/80'
              }`}
            >
              {filter.label} ({filter.count})
            </button>
          ))}
        </div>
      </div>

      {/* Dispatches Timeline */}
      <PullToRefresh onRefresh={handleRefresh}>
        <div className="container mx-auto p-4 space-y-4">
          {filteredDispatches.length === 0 ? (
            <div className="text-center py-12">
              <Package className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
              <p className="text-muted-foreground">
                {selectedFilter === 'all'
                  ? 'No dispatches yet'
                  : `No ${selectedFilter} dispatches`}
              </p>
            </div>
          ) : (
            filteredDispatches.map((dispatch) => (
              <DispatchCard
                key={dispatch.id}
                dispatch={dispatch}
                onClick={() => handleDispatchClick(dispatch)}
                onMarkDelivered={() => handleMarkDelivered(dispatch)}
              />
            ))
          )}
        </div>
      </PullToRefresh>

      {/* Floating Action Button */}
      <FloatingActionButton
        icon={<Plus className="h-6 w-6" />}
        onClick={() => setIsFormOpen(true)}
        label="Create Dispatch"
      />

      {/* Create Dispatch Form */}
      <DispatchFormSheet
        open={isFormOpen}
        onOpenChange={setIsFormOpen}
        collectionPoints={collectionPoints}
        onSuccess={handleRefresh}
      />

      {/* Dispatch Detail Sheet */}
      <DispatchDetailSheet
        open={isDetailOpen}
        onOpenChange={setIsDetailOpen}
        dispatch={selectedDispatch}
        onSuccess={handleRefresh}
      />
    </div>
  )
}

interface DispatchCardProps {
  dispatch: Dispatch
  onClick: () => void
  onMarkDelivered: () => void
}

function DispatchCard({ dispatch, onClick, onMarkDelivered }: DispatchCardProps) {
  const swipeHandlers = useSwipeGesture({
    onSwipeLeft: () => {
      if (dispatch.status === 'in-transit') {
        onMarkDelivered()
      }
    },
  })

  const statusConfig = {
    'in-transit': {
      color: 'bg-blue-100 text-blue-800 border-blue-200',
      icon: <Truck className="h-4 w-4" />,
      label: 'In Transit',
    },
    delivered: {
      color: 'bg-green-100 text-green-800 border-green-200',
      icon: <CheckCircle2 className="h-4 w-4" />,
      label: 'Delivered',
    },
  }

  const config = statusConfig[dispatch.status]

  return (
    <Card
      {...swipeHandlers}
      onClick={onClick}
      className="relative overflow-hidden"
    >
      {/* Status Badge */}
      <div className="flex items-center justify-between mb-3">
        <span
          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border ${config.color}`}
        >
          {config.icon}
          {config.label}
        </span>
        <span className="text-xs text-muted-foreground">
          {format(new Date(dispatch.created_at), 'MMM d, h:mm a')}
        </span>
      </div>

      {/* Item Info */}
      <div className="mb-3">
        <div className="flex items-center gap-2 mb-1">
          <Package className="h-4 w-4 text-muted-foreground" />
          <span className="font-medium">{dispatch.item_type}</span>
        </div>
        <p className="text-sm text-muted-foreground ml-6">
          Quantity: {dispatch.quantity}
        </p>
      </div>

      {/* Route Info */}
      <div className="space-y-2">
        <div className="flex items-start gap-2">
          <MapPin className="h-4 w-4 text-muted-foreground mt-0.5" />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium truncate">
              {dispatch.collection_point?.name}
            </p>
            <p className="text-xs text-muted-foreground">From</p>
          </div>
        </div>

        <div className="flex items-start gap-2">
          <MapPin className="h-4 w-4 text-primary mt-0.5" />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium truncate">
              {dispatch.gs_division?.name_en}
            </p>
            <p className="text-xs text-muted-foreground">To</p>
          </div>
        </div>
      </div>

      {/* Delivered Info */}
      {dispatch.delivered_at && (
        <div className="mt-3 pt-3 border-t flex items-center gap-2 text-xs text-muted-foreground">
          <Calendar className="h-3 w-3" />
          <span>Delivered {format(new Date(dispatch.delivered_at), 'PPp')}</span>
        </div>
      )}

      {/* Swipe Hint */}
      {dispatch.status === 'in-transit' && (
        <div className="mt-2 text-xs text-muted-foreground text-center">
          ← Swipe left to mark as delivered
        </div>
      )}
    </Card>
  )
}
