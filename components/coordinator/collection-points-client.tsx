'use client'

import { useState, useCallback } from 'react'
import { useAppTranslations } from '@/lib/hooks/use-translations'
import { useCollectionPointsWithRealtime } from '@/lib/hooks/use-collection-points-subscription'
import type { CollectionPoint } from '@/lib/types/database'
import { FloatingActionButton } from '@/components/mobile/floating-action-button'
import { BottomSheet } from '@/components/mobile/bottom-sheet'
import { CollectionPointForm } from './collection-point-form'
import { CollectionPointDetailSheet } from './collection-point-detail-sheet'
import { CollectionPointMap } from './collection-point-map'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Plus, MapPin, List } from 'lucide-react'
import { useToast } from '@/lib/hooks/use-toast'

interface CollectionPointsClientProps {
  initialCollectionPoints: CollectionPoint[]
}

type ViewMode = 'map' | 'list'

export function CollectionPointsClient({
  initialCollectionPoints,
}: CollectionPointsClientProps) {
  const t = useAppTranslations()
  const { toast } = useToast()
  const [viewMode, setViewMode] = useState<ViewMode>('map')
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [isDetailOpen, setIsDetailOpen] = useState(false)
  const [selectedPoint, setSelectedPoint] = useState<CollectionPoint | null>(null)
  const [editingPoint, setEditingPoint] = useState<CollectionPoint | null>(null)

  // Real-time subscription
  const { collectionPoints } = useCollectionPointsWithRealtime(
    initialCollectionPoints
  )

  const handlePointClick = useCallback((point: CollectionPoint) => {
    setSelectedPoint(point)
    setIsDetailOpen(true)
  }, [])

  const handleCreatePoint = useCallback(() => {
    setEditingPoint(null)
    setIsFormOpen(true)
  }, [])

  const handleEditPoint = useCallback((point: CollectionPoint) => {
    setEditingPoint(point)
    setIsFormOpen(true)
    setIsDetailOpen(false)
  }, [])

  const handleFormSuccess = useCallback(() => {
    setIsFormOpen(false)
    setEditingPoint(null)
    toast({
      title: t.common('success'),
      description: editingPoint
        ? t.collectionPoint('updateSuccess')
        : t.collectionPoint('createSuccess'),
    })
  }, [editingPoint, t, toast])

  const handleFormCancel = useCallback(() => {
    setIsFormOpen(false)
    setEditingPoint(null)
  }, [])

  const handleDetailClose = useCallback(() => {
    setIsDetailOpen(false)
    setSelectedPoint(null)
  }, [])

  return (
    <div className="flex flex-col h-[calc(100vh-4rem)]">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-background border-b">
        <div className="container mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-semibold">
              {t.collectionPoint('title')}
            </h1>
            <div className="flex gap-2">
              <Button
                variant={viewMode === 'map' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setViewMode('map')}
              >
                <MapPin className="h-4 w-4 mr-2" />
                Map
              </Button>
              <Button
                variant={viewMode === 'list' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setViewMode('list')}
              >
                <List className="h-4 w-4 mr-2" />
                List
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-hidden">
        {viewMode === 'map' ? (
          <CollectionPointMap
            collectionPoints={collectionPoints}
            onPointClick={handlePointClick}
          />
        ) : (
          <div className="container mx-auto px-4 py-4 overflow-y-auto h-full">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {collectionPoints.map((point) => (
                <CollectionPointCard
                  key={point.id}
                  point={point}
                  onClick={() => handlePointClick(point)}
                />
              ))}
            </div>
            {collectionPoints.length === 0 && (
              <div className="flex flex-col items-center justify-center h-64 text-center">
                <MapPin className="h-12 w-12 text-muted-foreground mb-4" />
                <p className="text-muted-foreground">
                  {t.gsDivision('noCollectionPoints')}
                </p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Floating Action Button */}
      <FloatingActionButton
        icon={<Plus className="h-6 w-6" />}
        onClick={handleCreatePoint}
        label={t.collectionPoint('createPoint')}
      />

      {/* Create/Edit Form */}
      <BottomSheet
        isOpen={isFormOpen}
        onClose={handleFormCancel}
        title={
          editingPoint
            ? t.collectionPoint('editPoint')
            : t.collectionPoint('createPoint')
        }
      >
        <CollectionPointForm
          collectionPoint={editingPoint}
          onSuccess={handleFormSuccess}
          onCancel={handleFormCancel}
        />
      </BottomSheet>

      {/* Detail Sheet */}
      {selectedPoint && (
        <CollectionPointDetailSheet
          isOpen={isDetailOpen}
          onClose={handleDetailClose}
          collectionPoint={selectedPoint}
          onEdit={handleEditPoint}
        />
      )}
    </div>
  )
}

interface CollectionPointCardProps {
  point: CollectionPoint
  onClick: () => void
}

function CollectionPointCard({ point, onClick }: CollectionPointCardProps) {
  const t = useAppTranslations()

  return (
    <Card
      className="p-4 cursor-pointer hover:shadow-lg transition-shadow"
      onClick={onClick}
    >
      <div className="flex items-start justify-between mb-2">
        <h3 className="font-semibold text-lg">{point.name}</h3>
        <span
          className={`text-xs px-2 py-1 rounded-full ${
            point.is_active
              ? 'bg-green-100 text-green-800'
              : 'bg-gray-100 text-gray-800'
          }`}
        >
          {point.is_active ? t.collectionPoint('active') : t.collectionPoint('inactive')}
        </span>
      </div>
      <p className="text-sm text-muted-foreground mb-2">{point.address}</p>
      <div className="text-sm space-y-1">
        <p>
          <span className="font-medium">{t.collectionPoint('contactInfo')}:</span>{' '}
          {point.contact_info}
        </p>
        <p>
          <span className="font-medium">{t.collectionPoint('operatingHours')}:</span>{' '}
          {point.operating_hours}
        </p>
      </div>
    </Card>
  )
}
