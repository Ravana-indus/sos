'use client'

import { useState, useEffect } from 'react'
import { useAppTranslations } from '@/lib/hooks/use-translations'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useToast } from '@/lib/hooks/use-toast'
import type { CollectionPoint, GSDivision } from '@/lib/types/database'

interface DispatchFormSheetProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  collectionPoints: CollectionPoint[]
  onSuccess?: () => void
}

export function DispatchFormSheet({
  open,
  onOpenChange,
  collectionPoints,
  onSuccess,
}: DispatchFormSheetProps) {
  const t = useAppTranslations()
  const { toast } = useToast()
  const [loading, setLoading] = useState(false)
  const [gsDivisions, setGsDivisions] = useState<GSDivision[]>([])
  const [selectedCollectionPoint, setSelectedCollectionPoint] = useState<string>('')
  const [selectedGsDivision, setSelectedGsDivision] = useState<string>('')
  const [itemType, setItemType] = useState('')
  const [quantity, setQuantity] = useState('')
  const [availableStock, setAvailableStock] = useState<Record<string, number>>({})

  // Fetch GS divisions
  useEffect(() => {
    async function fetchGsDivisions() {
      try {
        const response = await fetch('/api/geographic/gs-divisions')
        if (response.ok) {
          const data = await response.json()
          setGsDivisions(data)
        }
      } catch (error) {
        console.error('Error fetching GS divisions:', error)
      }
    }
    fetchGsDivisions()
  }, [])

  // Fetch stock for selected collection point
  useEffect(() => {
    async function fetchStock() {
      if (!selectedCollectionPoint) {
        setAvailableStock({})
        return
      }

      try {
        const response = await fetch(
          `/api/coordinator/collection-points/${selectedCollectionPoint}/stock`
        )
        if (response.ok) {
          const data = await response.json()
          const stockMap: Record<string, number> = {}
          data.forEach((item: { item_type: string; quantity: number }) => {
            stockMap[item.item_type] = item.quantity
          })
          setAvailableStock(stockMap)
        }
      } catch (error) {
        console.error('Error fetching stock:', error)
      }
    }
    fetchStock()
  }, [selectedCollectionPoint])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const dispatchData = {
        collection_point_id: parseInt(selectedCollectionPoint),
        gs_division_id: parseInt(selectedGsDivision),
        item_type: itemType,
        quantity: parseInt(quantity),
      }

      // Check if sufficient stock
      const available = availableStock[itemType] || 0
      if (available < dispatchData.quantity) {
        toast({
          title: t.common('error'),
          description: `Insufficient stock. Available: ${available}`,
          variant: 'destructive',
        })
        setLoading(false)
        return
      }

      const response = await fetch('/api/coordinator/dispatches', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(dispatchData),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to create dispatch')
      }

      toast({
        title: t.common('success'),
        description: 'Dispatch created successfully',
      })

      // Reset form
      setSelectedCollectionPoint('')
      setSelectedGsDivision('')
      setItemType('')
      setQuantity('')
      setAvailableStock({})

      onOpenChange(false)
      onSuccess?.()
    } catch (error: unknown) {
      console.error('Error creating dispatch:', error)
      toast({
        title: t.common('error'),
        description: error instanceof Error ? error.message : 'Failed to create dispatch',
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
    }
  }

  const currentStock = itemType ? availableStock[itemType] || 0 : 0

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" className="h-[90vh] overflow-y-auto">
        <SheetHeader>
          <SheetTitle>Create Dispatch</SheetTitle>
          <SheetDescription>
            Create a new dispatch from a collection point to a GS division
          </SheetDescription>
        </SheetHeader>

        <form onSubmit={handleSubmit} className="space-y-6 mt-6">
          {/* Collection Point Selector */}
          <div className="space-y-2">
            <Label htmlFor="collection_point">Collection Point *</Label>
            <Select
              value={selectedCollectionPoint}
              onValueChange={setSelectedCollectionPoint}
              required
            >
              <SelectTrigger id="collection_point" className="h-12">
                <SelectValue placeholder="Select collection point" />
              </SelectTrigger>
              <SelectContent>
                {collectionPoints.map((cp) => (
                  <SelectItem key={cp.id} value={cp.id.toString()}>
                    {cp.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* GS Division Selector */}
          <div className="space-y-2">
            <Label htmlFor="gs_division">GS Division *</Label>
            <Select
              value={selectedGsDivision}
              onValueChange={setSelectedGsDivision}
              required
            >
              <SelectTrigger id="gs_division" className="h-12">
                <SelectValue placeholder="Select GS division" />
              </SelectTrigger>
              <SelectContent>
                {gsDivisions.map((gs) => (
                  <SelectItem key={gs.id} value={gs.id.toString()}>
                    {gs.name_en}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Item Type */}
          <div className="space-y-2">
            <Label htmlFor="item_type">Item Type *</Label>
            <Input
              id="item_type"
              value={itemType}
              onChange={(e) => setItemType(e.target.value)}
              placeholder="e.g., Rice, Water, Medicine"
              required
              className="h-12"
            />
            {selectedCollectionPoint && itemType && (
              <p className="text-sm text-muted-foreground">
                Available stock: {currentStock}
              </p>
            )}
          </div>

          {/* Quantity */}
          <div className="space-y-2">
            <Label htmlFor="quantity">Quantity *</Label>
            <Input
              id="quantity"
              type="number"
              min="1"
              max={currentStock}
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              placeholder="Enter quantity"
              required
              className="h-12"
            />
          </div>

          {/* Submit Button */}
          <div className="sticky bottom-0 bg-background pt-4 pb-2 border-t">
            <Button
              type="submit"
              className="w-full h-12"
              disabled={loading || !selectedCollectionPoint || !selectedGsDivision || !itemType || !quantity}
            >
              {loading ? 'Creating...' : 'Create Dispatch'}
            </Button>
          </div>
        </form>
      </SheetContent>
    </Sheet>
  )
}
