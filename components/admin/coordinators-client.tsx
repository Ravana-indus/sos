'use client'

import { useState, useEffect } from 'react'
import { Plus, Search } from 'lucide-react'
import { FloatingActionButton } from '@/components/mobile/floating-action-button'
import { StickyHeader } from '@/components/mobile/sticky-header'
import { Card } from '@/components/mobile/card'
import { CoordinatorFormSheet } from '@/components/admin/coordinator-form-sheet'
import { CoordinatorDetailSheet } from '@/components/admin/coordinator-detail-sheet'
import { useToast } from '@/lib/hooks/use-toast'
import { useSwipeGesture } from '@/lib/hooks/use-swipe-gesture'

interface Coordinator {
  id: string
  email: string
  name: string
  role: 'super_admin' | 'coordinator'
  is_active: boolean
  assigned_areas?: {
    districts?: any[]
    ds_divisions?: any[]
    gs_divisions?: any[]
  }
  created_at: string
  updated_at: string
}

export function CoordinatorsClient() {
  const [coordinators, setCoordinators] = useState<Coordinator[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [selectedCoordinator, setSelectedCoordinator] =
    useState<Coordinator | null>(null)
  const [isDetailOpen, setIsDetailOpen] = useState(false)
  const { toast } = useToast()

  useEffect(() => {
    fetchCoordinators()
  }, [])

  const fetchCoordinators = async () => {
    try {
      setIsLoading(true)
      const response = await fetch('/api/admin/coordinators')

      if (!response.ok) {
        throw new Error('Failed to fetch coordinators')
      }

      const data = await response.json()
      setCoordinators(data.coordinators || [])
    } catch (error) {
      console.error('Error fetching coordinators:', error)
      toast({
        title: 'Error',
        description: 'Failed to load coordinators',
        variant: 'destructive',
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleDeactivate = async (coordinatorId: string) => {
    try {
      const response = await fetch(`/api/admin/coordinators/${coordinatorId}`, {
        method: 'DELETE',
      })

      if (!response.ok) {
        throw new Error('Failed to deactivate coordinator')
      }

      toast({
        title: 'Success',
        description: 'Coordinator deactivated successfully',
      })

      fetchCoordinators()
    } catch (error) {
      console.error('Error deactivating coordinator:', error)
      toast({
        title: 'Error',
        description: 'Failed to deactivate coordinator',
        variant: 'destructive',
      })
    }
  }

  const handleCoordinatorClick = (coordinator: Coordinator) => {
    setSelectedCoordinator(coordinator)
    setIsDetailOpen(true)
  }

  const filteredCoordinators = coordinators.filter(
    (coordinator) =>
      coordinator.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      coordinator.email.toLowerCase().includes(searchQuery.toLowerCase())
  )

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <StickyHeader
        title="Coordinators"
        showBackButton={true}
        actions={
          <button
            onClick={() => setSearchQuery('')}
            className="p-2 hover:bg-gray-100 rounded-full"
          >
            <Search className="h-5 w-5" />
          </button>
        }
      />

      <div className="p-4">
        {/* Search Bar */}
        <div className="mb-4">
          <input
            type="text"
            placeholder="Search coordinators..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>

        {/* Coordinators List */}
        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="bg-white rounded-lg p-4 shadow-sm animate-pulse"
              >
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 bg-gray-200 rounded-full"></div>
                  <div className="flex-1 space-y-2">
                    <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                    <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : filteredCoordinators.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-500">No coordinators found</p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredCoordinators.map((coordinator) => (
              <CoordinatorCard
                key={coordinator.id}
                coordinator={coordinator}
                onClick={() => handleCoordinatorClick(coordinator)}
                onDeactivate={() => handleDeactivate(coordinator.id)}
              />
            ))}
          </div>
        )}
      </div>

      {/* Floating Action Button */}
      <FloatingActionButton
        icon={<Plus className="h-6 w-6" />}
        onClick={() => setIsFormOpen(true)}
        label="Add Coordinator"
      />

      {/* Coordinator Form Sheet */}
      <CoordinatorFormSheet
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        onSuccess={() => {
          setIsFormOpen(false)
          fetchCoordinators()
        }}
      />

      {/* Coordinator Detail Sheet */}
      {selectedCoordinator && (
        <CoordinatorDetailSheet
          isOpen={isDetailOpen}
          onClose={() => {
            setIsDetailOpen(false)
            setSelectedCoordinator(null)
          }}
          coordinator={selectedCoordinator}
          onUpdate={fetchCoordinators}
        />
      )}
    </div>
  )
}

interface CoordinatorCardProps {
  coordinator: Coordinator
  onClick: () => void
  onDeactivate: () => void
}

function CoordinatorCard({
  coordinator,
  onClick,
  onDeactivate,
}: CoordinatorCardProps) {
  const swipeHandlers = useSwipeGesture({
    onSwipeLeft: onDeactivate,
    threshold: 100,
  })

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2)
  }

  const getAreasCount = () => {
    const areas = coordinator.assigned_areas
    if (!areas) return 0
    return (
      (areas.districts?.length || 0) +
      (areas.ds_divisions?.length || 0) +
      (areas.gs_divisions?.length || 0)
    )
  }

  return (
    <div {...swipeHandlers}>
      <Card onClick={onClick} className="p-4">
        <div className="flex items-center space-x-4">
          {/* Avatar */}
          <div className="w-12 h-12 bg-blue-600 rounded-full flex items-center justify-center text-white font-semibold">
            {getInitials(coordinator.name)}
          </div>

          {/* Info */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center space-x-2">
              <h3 className="font-semibold text-gray-900 truncate">
                {coordinator.name}
              </h3>
              {!coordinator.is_active && (
                <span className="px-2 py-0.5 text-xs bg-red-100 text-red-800 rounded-full">
                  Inactive
                </span>
              )}
            </div>
            <p className="text-sm text-gray-600 truncate">{coordinator.email}</p>
            <div className="flex items-center space-x-2 mt-1">
              <span className="text-xs text-gray-500">
                {coordinator.role === 'super_admin' ? 'Super Admin' : 'Coordinator'}
              </span>
              {coordinator.role === 'coordinator' && (
                <>
                  <span className="text-xs text-gray-400">•</span>
                  <span className="text-xs text-gray-500">
                    {getAreasCount()} areas
                  </span>
                </>
              )}
            </div>
          </div>

          {/* Status Indicator */}
          <div
            className={`w-3 h-3 rounded-full ${
              coordinator.is_active ? 'bg-green-500' : 'bg-gray-300'
            }`}
          ></div>
        </div>
      </Card>
    </div>
  )
}
