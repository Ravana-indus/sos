'use client'

import { useState, useCallback, useEffect } from 'react'
import { useAppTranslations } from '@/lib/hooks/use-translations'
import type { CollectionPoint, CollectionPointStock } from '@/lib/types/database'
import { BottomSheet } from '@/components/mobile/bottom-sheet'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card } from '@/components/ui/card'
import { Plus, Minus, Trash2, Package } from 'lucide-react'
import { useToast } from '@/lib/hooks/use-toast'

interface StockManagementSheetProps {
  isOpen: boolean
  onClose: () => void
  collectionPoint: CollectionPoint
  currentStock: CollectionPointStock[]
}

interface StockItem {
  id?: number
  item_type: string
  quantity: number
  isNew?: boolean
}

export function StockManagementSheet({
  isOpen,
  onClose,
  collectionPoint,
  currentStock,
}: StockManagementSheetProps) {
  const t = useAppTranslations()
  const { toast } = useToast()
  const [stockItems, setStockItems] = useState<StockItem[]>([])
  const [newItemType, setNewItemType] = useState('')
  const [isAddingItem, setIsAddingItem] = useState(false)

  // Initialize stock items from current stock
  useEffect(() => {
    setStockItems(
      currentStock.map((stock) => ({
        id: stock.id,
        item_type: stock.item_type,
        quantity: stock.quantity,
      }))
    )
  }, [currentStock])

  const handleAddItem = useCallback(() => {
    if (!newItemType.trim()) {
      toast({
        title: t.common('error'),
        description: 'Please enter an item type',
        variant: 'destructive',
      })
      return
    }

    // Check if item already exists
    if (stockItems.some((item) => item.item_type === newItemType.trim())) {
      toast({
        title: t.common('error'),
        description: 'This item type already exists',
        variant: 'destructive',
      })
      return
    }

    setStockItems((prev) => [
      ...prev,
      {
        item_type: newItemType.trim(),
        quantity: 0,
        isNew: true,
      },
    ])
    setNewItemType('')
    setIsAddingItem(false)
  }, [newItemType, stockItems, t, toast])

  const handleQuantityChange = useCallback(
    async (index: number, newQuantity: number) => {
      if (newQuantity < 0) {
        toast({
          title: t.common('error'),
          description: 'Quantity cannot be negative',
          variant: 'destructive',
        })
        return
      }

      const item = stockItems[index]
      if (!item) return

      try {
        // Update on server
        const response = await fetch(
          `/api/coordinator/collection-points/${collectionPoint.id}/stock`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              item_type: item.item_type,
              quantity: newQuantity,
            }),
          }
        )

        if (!response.ok) {
          throw new Error('Failed to update stock')
        }

        // Update local state
        setStockItems((prev) =>
          prev.map((item, i) =>
            i === index ? { ...item, quantity: newQuantity, isNew: false } : item
          )
        )

        toast({
          title: t.common('success'),
          description: t.collectionPoint('updateStock'),
        })
      } catch (error) {
        console.error('Error updating stock:', error)
        toast({
          title: t.common('error'),
          description: t.errors('generic'),
          variant: 'destructive',
        })
      }
    },
    [stockItems, collectionPoint.id, t, toast]
  )

  const handleIncrement = useCallback(
    (index: number, amount: number = 1) => {
      const item = stockItems[index]
      if (!item) return
      handleQuantityChange(index, item.quantity + amount)
    },
    [stockItems, handleQuantityChange]
  )

  const handleDecrement = useCallback(
    (index: number, amount: number = 1) => {
      const item = stockItems[index]
      if (!item) return
      handleQuantityChange(index, Math.max(0, item.quantity - amount))
    },
    [stockItems, handleQuantityChange]
  )

  const handleDirectInput = useCallback(
    (index: number, value: string) => {
      const quantity = parseInt(value)
      if (!isNaN(quantity)) {
        handleQuantityChange(index, quantity)
      }
    },
    [handleQuantityChange]
  )

  const handleRemoveItem = useCallback(
    (index: number) => {
      const item = stockItems[index]
      if (!item) return
      if (item.isNew) {
        // Just remove from local state if it's a new item
        setStockItems((prev) => prev.filter((_, i) => i !== index))
      } else {
        // Set quantity to 0 for existing items
        handleQuantityChange(index, 0)
      }
    },
    [stockItems, handleQuantityChange]
  )

  return (
    <BottomSheet
      isOpen={isOpen}
      onClose={onClose}
      title={t.collectionPoint('manageStock')}
    >
      <div className="space-y-6 pb-6">
        {/* Stock Items */}
        <div className="space-y-3">
          {stockItems.length > 0 ? (
            stockItems.map((item, index) => (
              <StockItemCard
                key={item.id || item.item_type}
                item={item}
                onIncrement={() => handleIncrement(index)}
                onDecrement={() => handleDecrement(index)}
                onDirectInput={(value) => handleDirectInput(index, value)}
                onRemove={() => handleRemoveItem(index)}
              />
            ))
          ) : (
            <div className="text-center py-8">
              <Package className="h-12 w-12 text-muted-foreground mx-auto mb-2" />
              <p className="text-sm text-muted-foreground">
                No stock items yet. Add one below.
              </p>
            </div>
          )}
        </div>

        {/* Add New Item */}
        {isAddingItem ? (
          <Card className="p-4">
            <div className="space-y-3">
              <Label htmlFor="new-item-type">Item Type</Label>
              <Input
                id="new-item-type"
                value={newItemType}
                onChange={(e) => setNewItemType(e.target.value)}
                placeholder="e.g., Rice, Water, Blankets"
                autoFocus
              />
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  onClick={() => {
                    setIsAddingItem(false)
                    setNewItemType('')
                  }}
                  className="flex-1"
                >
                  {t.common('cancel')}
                </Button>
                <Button onClick={handleAddItem} className="flex-1">
                  {t.common('save')}
                </Button>
              </div>
            </div>
          </Card>
        ) : (
          <Button
            variant="outline"
            onClick={() => setIsAddingItem(true)}
            className="w-full"
          >
            <Plus className="h-4 w-4 mr-2" />
            Add Item Type
          </Button>
        )}

        {/* Close Button */}
        <Button onClick={onClose} className="w-full">
          {t.common('close')}
        </Button>
      </div>
    </BottomSheet>
  )
}

interface StockItemCardProps {
  item: StockItem
  onIncrement: () => void
  onDecrement: () => void
  onDirectInput: (value: string) => void
  onRemove: () => void
}

function StockItemCard({
  item,
  onIncrement,
  onDecrement,
  onDirectInput,
  onRemove,
}: StockItemCardProps) {
  const [isEditing, setIsEditing] = useState(false)
  const [inputValue, setInputValue] = useState(item.quantity.toString())

  const handleBlur = () => {
    setIsEditing(false)
    onDirectInput(inputValue)
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleBlur()
    }
  }

  return (
    <Card className="p-4">
      <div className="flex items-center justify-between gap-4">
        <div className="flex-1 min-w-0">
          <h4 className="font-medium truncate">{item.item_type}</h4>
          {item.isNew && (
            <span className="text-xs text-muted-foreground">New item</span>
          )}
        </div>

        <div className="flex items-center gap-2">
          {/* Decrement Button */}
          <Button
            variant="outline"
            size="sm"
            onClick={onDecrement}
            disabled={item.quantity === 0}
            className="h-10 w-10 p-0"
          >
            <Minus className="h-4 w-4" />
          </Button>

          {/* Quantity Display/Input */}
          {isEditing ? (
            <Input
              type="number"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onBlur={handleBlur}
              onKeyDown={handleKeyDown}
              className="w-20 text-center"
              autoFocus
            />
          ) : (
            <button
              onClick={() => {
                setIsEditing(true)
                setInputValue(item.quantity.toString())
              }}
              className="w-20 text-center font-semibold text-lg hover:bg-gray-100 rounded px-2 py-1"
            >
              {item.quantity}
            </button>
          )}

          {/* Increment Button */}
          <Button
            variant="outline"
            size="sm"
            onClick={onIncrement}
            className="h-10 w-10 p-0"
          >
            <Plus className="h-4 w-4" />
          </Button>

          {/* Remove Button */}
          <Button
            variant="ghost"
            size="sm"
            onClick={onRemove}
            className="h-10 w-10 p-0 text-destructive hover:text-destructive"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </Card>
  )
}
