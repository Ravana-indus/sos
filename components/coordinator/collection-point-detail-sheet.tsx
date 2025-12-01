'use client'

import { useState, useCallback } from 'react'
import { useAppTranslations } from '@/lib/hooks/use-translations'
import { useCollectionPointStockWithRealtime } from '@/lib/hooks/use-collection-points-subscription'
import type { CollectionPoint, CollectionPointStock } from '@/lib/types/database'
import { BottomSheet } from '@/components/mobile/bottom-sheet'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { MapPin, Phone, Clock, Edit, Power, Package } from 'lucide-react'
import { useToast } from '@/lib/hooks/use-toast'
import { StockManagementSheet } from './stock-management-sheet'

interface CollectionPointDetailSheetProps {
  isOpen: boolean
  onClose: () => void
  collectionPoint: CollectionPoint
  onEdit: (point: CollectionPoint) => void
}

export function CollectionPointDetailSheet({
  isOpen,
  onClose,
  collectionPoint,
  onEdit,
}: CollectionPointDetailSheetProps) {
  const t = useAppTranslations()
  const { toast } = useToast()
  const [isStockSheetOpen, setIsStockSheetOpen] = useState(false)
  const [isTogglingActive, setIsTogglingActive] = useState(false)

  // Fetch stock with real-time updates
  const [stock, setStock] = useState<CollectionPointStock[]>([])

  // Fetch stock on mount
  useState(() => {
    fetch(`/api/coordinator/collection-points/${collectionPoint.id}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.data?.collection_point_stock) {
          setStock(data.data.collection_point_stock)
        }
      })
      .catch((error) => {
        console.error('Error fetching stock:', error)
      })
  })

  // Real-time stock updates
  useCollectionPointStockWithRealtime(stock, {
    collectionPointId: collectionPoint.id,
  })

  const handleToggleActive = useCallback(async () => {
    setIsTogglingActive(true)
    try {
      const response = await fetch(
        `/api/coordinator/collection-points/${collectionPoint.id}`,
        {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ is_active: !collectionPoint.is_active }),
        }
      )

      if (!response.ok) {
        throw new Error('Failed to update collection point')
      }

      toast({
        title: t.common('success'),
        description: collectionPoint.is_active
          ? 'Collection point deactivated'
          : 'Collection point activated',
      })

      onClose()
    } catch (error) {
      console.error('Error toggling active status:', error)
      toast({
        title: t.common('error'),
        description: t.errors('generic'),
        variant: 'destructive',
      })
    } finally {
      setIsTogglingActive(false)
    }
  }, [collectionPoint, onClose, t, toast])

  const handleManageStock = useCallback(() => {
    setIsStockSheetOpen(true)
  }, [])

  const handleStockSheetClose = useCallback(() => {
    setIsStockSheetOpen(false)
  }, [])

  return (
    <>
      <BottomSheet
        isOpen={isOpen}
        onClose={onClose}
        title={collectionPoint.name}
      >
        <div className="space-y-6 pb-6">
          {/* Status Badge */}
          <div className="flex items-center justify-between">
            <span
              className={`text-sm px-3 py-1 rounded-full ${
                collectionPoint.is_active
                  ? 'bg-green-100 text-green-800'
                  : 'bg-gray-100 text-gray-800'
              }`}
            >
              {collectionPoint.is_active
                ? t.collectionPoint('active')
                : t.collectionPoint('inactive')}
            </span>
          </div>

          {/* Details */}
          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <MapPin className="h-5 w-5 text-muted-foreground mt-0.5" />
              <div>
                <p className="text-sm font-medium">{t.collectionPoint('address')}</p>
                <p className="text-sm text-muted-foreground">
                  {collectionPoint.address}
                </p>
                {collectionPoint.latitude && collectionPoint.longitude && (
                  <p className="text-xs text-muted-foreground mt-1">
                    {collectionPoint.latitude.toFixed(4)},{' '}
                    {collectionPoint.longitude.toFixed(4)}
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Phone className="h-5 w-5 text-muted-foreground mt-0.5" />
              <div>
                <p className="text-sm font-medium">
                  {t.collectionPoint('contactInfo')}
                </p>
                <p className="text-sm text-muted-foreground">
                  {collectionPoint.contact_info}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Clock className="h-5 w-5 text-muted-foreground mt-0.5" />
              <div>
                <p className="text-sm font-medium">
                  {t.collectionPoint('operatingHours')}
                </p>
                <p className="text-sm text-muted-foreground">
                  {collectionPoint.operating_hours}
                </p>
              </div>
            </div>
          </div>

          {/* Stock Levels */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-medium flex items-center gap-2">
                <Package className="h-4 w-4" />
                {t.collectionPoint('stockLevels')}
              </h3>
              <Button
                variant="outline"
                size="sm"
                onClick={handleManageStock}
              >
                {t.collectionPoint('manageStock')}
              </Button>
            </div>
            {stock.length > 0 ? (
              <div className="space-y-3">
                {stock.map((item) => (
                  <StockItem key={item.id} stock={item} />
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground text-center py-4">
                No stock items yet
              </p>
            )}
          </div>

          {/* Actions */}
          <div className="flex gap-2 pt-4 border-t">
            <Button
              variant="outline"
              className="flex-1"
              onClick={() => onEdit(collectionPoint)}
            >
              <Edit className="h-4 w-4 mr-2" />
              {t.common('edit')}
            </Button>
            <Button
              variant={collectionPoint.is_active ? 'destructive' : 'default'}
              className="flex-1"
              onClick={handleToggleActive}
              disabled={isTogglingActive}
            >
              <Power className="h-4 w-4 mr-2" />
              {collectionPoint.is_active
                ? t.collectionPoint('deactivate')
                : t.collectionPoint('activate')}
            </Button>
          </div>
        </div>
      </BottomSheet>

      {/* Stock Management Sheet */}
      <StockManagementSheet
        isOpen={isStockSheetOpen}
        onClose={handleStockSheetClose}
        collectionPoint={collectionPoint}
        currentStock={stock}
      />
    </>
  )
}

interface StockItemProps {
  stock: CollectionPointStock
}

function StockItem({ stock }: StockItemProps) {
  // Calculate progress (assuming max of 1000 for visualization)
  const maxQuantity = 1000
  const progress = Math.min((stock.quantity / maxQuantity) * 100, 100)

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium">{stock.item_type}</span>
        <span className="text-sm text-muted-foreground">{stock.quantity}</span>
      </div>
      <Progress value={progress} className="h-2" />
    </div>
  )
}
