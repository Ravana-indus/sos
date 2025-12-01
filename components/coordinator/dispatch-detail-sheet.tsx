'use client'

import { useState } from 'react'
import { useAppTranslations } from '@/lib/hooks/use-translations'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { Button } from '@/components/ui/button'
import { useToast } from '@/lib/hooks/use-toast'
import type { Dispatch } from '@/lib/types/database'
import { format } from 'date-fns'

interface DispatchDetailSheetProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  dispatch: Dispatch | null
  onSuccess?: () => void
}

export function DispatchDetailSheet({
  open,
  onOpenChange,
  dispatch,
  onSuccess,
}: DispatchDetailSheetProps) {
  const t = useAppTranslations()
  const { toast } = useToast()
  const [loading, setLoading] = useState(false)

  if (!dispatch) return null

  const handleMarkDelivered = async () => {
    setLoading(true)

    try {
      const response = await fetch(`/api/coordinator/dispatches/${dispatch.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ action: 'mark_delivered' }),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to mark dispatch as delivered')
      }

      toast({
        title: t.common('success'),
        description: 'Dispatch marked as delivered',
      })

      onOpenChange(false)
      onSuccess?.()
    } catch (error: unknown) {
      console.error('Error marking dispatch as delivered:', error)
      toast({
        title: t.common('error'),
        description: error instanceof Error ? error.message : 'Failed to update dispatch',
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
    }
  }

  const statusColor = {
    'in-transit': 'bg-blue-100 text-blue-800',
    delivered: 'bg-green-100 text-green-800',
  }[dispatch.status]

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" className="h-[80vh] overflow-y-auto">
        <SheetHeader>
          <SheetTitle>Dispatch Details</SheetTitle>
          <SheetDescription>
            View and manage dispatch information
          </SheetDescription>
        </SheetHeader>

        <div className="space-y-6 mt-6">
          {/* Status Badge */}
          <div>
            <span
              className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${statusColor}`}
            >
              {dispatch.status === 'in-transit' ? 'In Transit' : 'Delivered'}
            </span>
          </div>

          {/* Collection Point */}
          <div className="space-y-1">
            <p className="text-sm text-muted-foreground">From Collection Point</p>
            <p className="font-medium">{dispatch.collection_point?.name}</p>
            <p className="text-sm text-muted-foreground">
              {dispatch.collection_point?.address}
            </p>
          </div>

          {/* Destination */}
          <div className="space-y-1">
            <p className="text-sm text-muted-foreground">To GS Division</p>
            <p className="font-medium">{dispatch.gs_division?.name_en}</p>
            <p className="text-sm text-muted-foreground">
              {dispatch.gs_division?.ds_division?.name_en},{' '}
              {dispatch.gs_division?.ds_division?.district?.name_en}
            </p>
          </div>

          {/* Item Details */}
          <div className="space-y-1">
            <p className="text-sm text-muted-foreground">Item Type</p>
            <p className="font-medium">{dispatch.item_type}</p>
          </div>

          <div className="space-y-1">
            <p className="text-sm text-muted-foreground">Quantity</p>
            <p className="font-medium">{dispatch.quantity}</p>
          </div>

          {/* Timestamps */}
          <div className="space-y-1">
            <p className="text-sm text-muted-foreground">Created At</p>
            <p className="font-medium">
              {format(new Date(dispatch.created_at), 'PPp')}
            </p>
          </div>

          {dispatch.delivered_at && (
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">Delivered At</p>
              <p className="font-medium">
                {format(new Date(dispatch.delivered_at), 'PPp')}
              </p>
            </div>
          )}

          {/* Actions */}
          {dispatch.status === 'in-transit' && (
            <div className="sticky bottom-0 bg-background pt-4 pb-2 border-t">
              <Button
                onClick={handleMarkDelivered}
                className="w-full h-12"
                disabled={loading}
              >
                {loading ? 'Updating...' : 'Mark as Delivered'}
              </Button>
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  )
}
