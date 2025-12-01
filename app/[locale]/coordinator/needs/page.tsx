'use client'

import { useState, useEffect } from 'react'
import { useAppTranslations } from '@/lib/hooks/use-translations'
import { useToast } from '@/lib/hooks/use-toast'
import { useNeedsSubscription } from '@/lib/hooks/use-needs-subscription'
import { FloatingActionButton } from '@/components/mobile/floating-action-button'
import { Card } from '@/components/mobile/card'
import { PullToRefresh } from '@/components/mobile/pull-to-refresh'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { Plus, Edit, Trash2 } from 'lucide-react'
import { NeedFormSheet } from '@/components/coordinator/need-form-sheet'

interface Need {
  id: number
  gs_division_id?: number
  ds_division_id?: number
  item_type: string
  quantity_needed: number
  priority: 'high' | 'medium' | 'low'
  status: 'active' | 'fulfilled' | 'closed'
  created_by: string
  created_at: string
  updated_at: string
  gs_division?: {
    id: number
    name_en: string
    ds_division_id: number
    ds_division?: {
      id: number
      name_en: string
      district_id: number
    }
  }
  ds_division?: {
    id: number
    name_en: string
    district_id: number
  }
}

export default function NeedsManagementPage() {
  const t = useAppTranslations()
  const { toast } = useToast()
  
  const [needs, setNeeds] = useState<Need[]>([])
  const [filteredNeeds, setFilteredNeeds] = useState<Need[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingNeed, setEditingNeed] = useState<Need | null>(null)
  const [selectedFilter, setSelectedFilter] = useState<'all' | 'active' | 'fulfilled' | 'closed'>('all')
  const [selectedPriority, setSelectedPriority] = useState<'all' | 'high' | 'medium' | 'low'>('all')
  const [selectedNeeds, setSelectedNeeds] = useState<Set<number>>(new Set())
  const [isSelectionMode, setIsSelectionMode] = useState(false)

  // Subscribe to real-time updates
  useNeedsSubscription({
    onNeedAdded: (need) => {
      setNeeds((prev) => [need, ...prev])
    },
    onNeedUpdated: (need) => {
      setNeeds((prev) =>
        prev.map((n) => (n.id === need.id ? need : n))
      )
    },
    onNeedDeleted: (needId) => {
      setNeeds((prev) => prev.filter((n) => n.id !== needId))
    },
  })

  // Fetch initial needs
  useEffect(() => {
    fetchNeeds()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Apply filters
  useEffect(() => {
    let filtered = needs

    if (selectedFilter !== 'all') {
      filtered = filtered.filter((need) => need.status === selectedFilter)
    }

    if (selectedPriority !== 'all') {
      filtered = filtered.filter((need) => need.priority === selectedPriority)
    }

    setFilteredNeeds(filtered)
  }, [needs, selectedFilter, selectedPriority])

  const fetchNeeds = async () => {
    try {
      setIsLoading(true)
      const response = await fetch('/api/coordinator/needs')
      if (!response.ok) throw new Error('Failed to fetch needs')
      const data = await response.json()
      setNeeds(data.data || [])
    } catch (error) {
      console.error('Error fetching needs:', error)
      toast({
        title: t.common('error'),
        description: t.errors('generic'),
        variant: 'destructive',
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleCreateNeed = () => {
    setEditingNeed(null)
    setIsFormOpen(true)
  }

  const handleEditNeed = (need: Need) => {
    setEditingNeed(need)
    setIsFormOpen(true)
  }

  const handleDeleteNeed = async (needId: number) => {
    if (!confirm('Are you sure you want to delete this need?')) return

    try {
      const response = await fetch(`/api/coordinator/needs/${needId}`, {
        method: 'DELETE',
      })

      if (!response.ok) throw new Error('Failed to delete need')

      toast({
        title: t.common('success'),
        description: t.need('deleteSuccess'),
      })
    } catch (error) {
      console.error('Error deleting need:', error)
      toast({
        title: t.common('error'),
        description: t.errors('generic'),
        variant: 'destructive',
      })
    }
  }

  const handleBulkDelete = async () => {
    if (selectedNeeds.size === 0) return
    if (!confirm(`Delete ${selectedNeeds.size} selected needs?`)) return

    try {
      await Promise.all(
        Array.from(selectedNeeds).map((id) =>
          fetch(`/api/coordinator/needs/${id}`, { method: 'DELETE' })
        )
      )

      toast({
        title: t.common('success'),
        description: `${selectedNeeds.size} needs deleted successfully`,
      })

      setSelectedNeeds(new Set())
      setIsSelectionMode(false)
    } catch (error) {
      console.error('Error deleting needs:', error)
      toast({
        title: t.common('error'),
        description: t.errors('generic'),
        variant: 'destructive',
      })
    }
  }

  const toggleNeedSelection = (needId: number) => {
    const newSelection = new Set(selectedNeeds)
    if (newSelection.has(needId)) {
      newSelection.delete(needId)
    } else {
      newSelection.add(needId)
    }
    setSelectedNeeds(newSelection)
  }

  const handleLongPress = (needId: number) => {
    setIsSelectionMode(true)
    toggleNeedSelection(needId)
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'text-red-600 bg-red-50'
      case 'medium':
        return 'text-yellow-600 bg-yellow-50'
      case 'low':
        return 'text-green-600 bg-green-50'
      default:
        return 'text-gray-600 bg-gray-50'
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'text-blue-600 bg-blue-50'
      case 'fulfilled':
        return 'text-green-600 bg-green-50'
      case 'closed':
        return 'text-gray-600 bg-gray-50'
      default:
        return 'text-gray-600 bg-gray-50'
    }
  }

  const getLocationText = (need: Need) => {
    if (need.gs_division) {
      return need.gs_division.name_en
    }
    if (need.ds_division) {
      return need.ds_division.name_en
    }
    return 'Unknown'
  }

  return (
    <div className="space-y-4 pb-24 lg:pb-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">{t.need('title')}</h1>
        <p className="mt-1 text-sm text-gray-500">
          Manage relief needs in your assigned areas
        </p>
      </div>

      {/* Filter Chips */}
      <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
        <Button
          variant={selectedFilter === 'all' ? 'default' : 'outline'}
          size="sm"
          onClick={() => setSelectedFilter('all')}
          className="flex-shrink-0"
        >
          All
        </Button>
        <Button
          variant={selectedFilter === 'active' ? 'default' : 'outline'}
          size="sm"
          onClick={() => setSelectedFilter('active')}
          className="flex-shrink-0"
        >
          {t.need('statusTypes.active')}
        </Button>
        <Button
          variant={selectedFilter === 'fulfilled' ? 'default' : 'outline'}
          size="sm"
          onClick={() => setSelectedFilter('fulfilled')}
          className="flex-shrink-0"
        >
          {t.need('statusTypes.fulfilled')}
        </Button>
        <Button
          variant={selectedFilter === 'closed' ? 'default' : 'outline'}
          size="sm"
          onClick={() => setSelectedFilter('closed')}
          className="flex-shrink-0"
        >
          {t.need('statusTypes.closed')}
        </Button>
        <div className="border-l border-gray-300 mx-2" />
        <Button
          variant={selectedPriority === 'all' ? 'default' : 'outline'}
          size="sm"
          onClick={() => setSelectedPriority('all')}
          className="flex-shrink-0"
        >
          All Priority
        </Button>
        <Button
          variant={selectedPriority === 'high' ? 'default' : 'outline'}
          size="sm"
          onClick={() => setSelectedPriority('high')}
          className="flex-shrink-0"
        >
          {t.need('priorityLevels.high')}
        </Button>
        <Button
          variant={selectedPriority === 'medium' ? 'default' : 'outline'}
          size="sm"
          onClick={() => setSelectedPriority('medium')}
          className="flex-shrink-0"
        >
          {t.need('priorityLevels.medium')}
        </Button>
        <Button
          variant={selectedPriority === 'low' ? 'default' : 'outline'}
          size="sm"
          onClick={() => setSelectedPriority('low')}
          className="flex-shrink-0"
        >
          {t.need('priorityLevels.low')}
        </Button>
      </div>

      {/* Bulk Actions Bar */}
      {isSelectionMode && (
        <div className="fixed top-16 left-0 right-0 z-30 bg-blue-600 text-white p-4 shadow-lg lg:left-64">
          <div className="flex items-center justify-between">
            <span className="font-medium">
              {selectedNeeds.size} selected
            </span>
            <div className="flex gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={handleBulkDelete}
                className="text-white hover:bg-blue-700"
              >
                <Trash2 className="h-4 w-4 mr-2" />
                Delete
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setIsSelectionMode(false)
                  setSelectedNeeds(new Set())
                }}
                className="text-white hover:bg-blue-700"
              >
                Cancel
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Needs List */}
      <PullToRefresh onRefresh={fetchNeeds}>
        <div className="space-y-3">
          {isLoading ? (
            // Loading skeletons
            Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-32 w-full" />
            ))
          ) : filteredNeeds.length === 0 ? (
            // Empty state
            <div className="text-center py-12">
              <p className="text-gray-500">No needs found</p>
              <Button
                onClick={handleCreateNeed}
                className="mt-4"
                size="sm"
              >
                <Plus className="h-4 w-4 mr-2" />
                {t.need('createNeed')}
              </Button>
            </div>
          ) : (
            // Needs cards
            filteredNeeds.map((need) => (
              <Card
                key={need.id}
                onClick={() => {
                  if (isSelectionMode) {
                    toggleNeedSelection(need.id)
                  } else {
                    handleEditNeed(need)
                  }
                }}
                leftSwipeAction={{
                  icon: <Trash2 className="h-5 w-5" />,
                  label: 'Delete',
                  onClick: () => handleDeleteNeed(need.id),
                  color: 'destructive',
                }}
                rightSwipeAction={{
                  icon: <Edit className="h-5 w-5" />,
                  label: 'Edit',
                  onClick: () => handleEditNeed(need),
                  color: 'primary',
                }}
                className={selectedNeeds.has(need.id) ? 'ring-2 ring-blue-500' : ''}
              >
                <div
                  className="space-y-2"
                  onContextMenu={(e) => {
                    e.preventDefault()
                    handleLongPress(need.id)
                  }}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="font-semibold text-gray-900">
                        {need.item_type}
                      </h3>
                      <p className="text-sm text-gray-500">
                        {getLocationText(need)}
                      </p>
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-medium ${getPriorityColor(need.priority)}`}
                      >
                        {t.need(`priorityLevels.${need.priority}`)}
                      </span>
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(need.status)}`}
                      >
                        {t.need(`statusTypes.${need.status}`)}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">
                      Quantity: <span className="font-medium">{need.quantity_needed}</span>
                    </span>
                    <span className="text-gray-400 text-xs">
                      {new Date(need.created_at).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              </Card>
            ))
          )}
        </div>
      </PullToRefresh>

      {/* Floating Action Button */}
      <FloatingActionButton
        icon={<Plus className="h-6 w-6" />}
        onClick={handleCreateNeed}
        label={t.need('createNeed')}
      />

      {/* Need Form Sheet */}
      <NeedFormSheet
        isOpen={isFormOpen}
        onClose={() => {
          setIsFormOpen(false)
          setEditingNeed(null)
        }}
        need={editingNeed}
        onSuccess={() => {
          setIsFormOpen(false)
          setEditingNeed(null)
          fetchNeeds()
        }}
      />
    </div>
  )
}
