'use client'

import { useState } from 'react'
import type { CollectionPoint } from '@/lib/types/database'
import { MapPin } from 'lucide-react'

interface CollectionPointMapProps {
  collectionPoints: CollectionPoint[]
  onPointClick: (point: CollectionPoint) => void
}

export function CollectionPointMap({
  collectionPoints,
  onPointClick,
}: CollectionPointMapProps) {
  const [selectedId, setSelectedId] = useState<number | null>(null)

  // Filter points with coordinates
  const pointsWithCoordinates = collectionPoints.filter(
    (point) => point.latitude && point.longitude
  )

  const handlePointClick = (point: CollectionPoint) => {
    setSelectedId(point.id)
    onPointClick(point)
  }

  // For now, we'll show a simple list-based map view
  // In a production app, you would integrate with a mapping library like Leaflet or Mapbox
  return (
    <div className="h-full w-full bg-gray-100 relative">
      {/* Map placeholder */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="text-center p-8">
          <MapPin className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
          <p className="text-muted-foreground mb-2">
            Map view coming soon
          </p>
          <p className="text-sm text-muted-foreground">
            {pointsWithCoordinates.length} of {collectionPoints.length} collection
            points have coordinates
          </p>
        </div>
      </div>

      {/* Overlay with collection points */}
      <div className="absolute bottom-0 left-0 right-0 bg-white border-t shadow-lg max-h-64 overflow-y-auto">
        <div className="p-4 space-y-2">
          {collectionPoints.map((point) => (
            <button
              key={point.id}
              onClick={() => handlePointClick(point)}
              className={`w-full text-left p-3 rounded-lg border transition-colors ${
                selectedId === point.id
                  ? 'bg-primary/10 border-primary'
                  : 'bg-white hover:bg-gray-50 border-gray-200'
              }`}
            >
              <div className="flex items-start gap-3">
                <MapPin
                  className={`h-5 w-5 mt-0.5 flex-shrink-0 ${
                    point.is_active ? 'text-green-600' : 'text-gray-400'
                  }`}
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="font-medium truncate">{point.name}</h4>
                    <span
                      className={`text-xs px-2 py-0.5 rounded-full flex-shrink-0 ${
                        point.is_active
                          ? 'bg-green-100 text-green-800'
                          : 'bg-gray-100 text-gray-800'
                      }`}
                    >
                      {point.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground truncate">
                    {point.address}
                  </p>
                  {point.latitude && point.longitude && (
                    <p className="text-xs text-muted-foreground mt-1">
                      {point.latitude.toFixed(4)}, {point.longitude.toFixed(4)}
                    </p>
                  )}
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
