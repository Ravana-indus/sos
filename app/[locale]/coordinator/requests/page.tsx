'use client'

import { useState, useEffect } from 'react'
import { useAppTranslations } from '@/lib/hooks/use-translations'
import { useToast } from '@/lib/hooks/use-toast'
import { useRequestsSubscription } from '@/lib/hooks/use-requests-subscription'
import { Card } from '@/components/mobile/card'
import { PullToRefresh } from '@/components/mobile/pull-to-refresh'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { Eye, CheckCircle, Clock, XCircle } from 'lucide-react'
import { RequestDetailSheet } from '@/components/coordinator/request-detail-sheet'

interface Request {
  id: number
  gs_division_id: number
  tracking_code: string
  display_name: string
  phone?: string
  address: string
  situation_description: string
  items_needed: Record<string, number>
  status: 'pending' | 'in-progress' | 'fulfilled' | 'closed'
  closure_reason?: string
  assigned_to?: string
  created_at: string
  updated_at: string
  gs_division?: {
    id: number
    name_en: string
    ds_division?: {
      id: number
      name_en: string
      district?: {
        id: number
        name_en: string
      }
    }
  }
}

export default function RequestManagementPage() {
  const t = useAppTranslations()
  const { toast } = useToast()
  
  const [requests, setRequests] = useState<Request[]>([])
  const [filteredRequests, setFilteredRequests] = useState<Request[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [selectedFilter, setSelectedFilter] = useState<'all' | 'pending' | 'in-progress' | 'fulfilled' | 'closed'>('all')
  const [selectedRequest, setSelectedRequest] = useState<Request | null>(null)
  const [isDetailOpen, setIsDetailOpen] = useState(false)

  // Subscribe to real-time updates
  useRequestsSubscription({
    onRequestAdded: (request) => {
      setRequests((prev) => [request, ...prev])
    },
    onRequestUpdated: (request) => {
      setRequests((prev) =>
        prev.map((r) => (r.id === request.id ? request : r))
      )
    },
  })

  // Fetch initial requests
  useEffect(() => {
    fetchRequests()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Apply filters
  useEffect(() => {
    let filtered = requests

    if (selectedFilter !== 'all') {
      filtered = filtered.filter((r) => r.status === selectedFilter)
    }

    setFilteredRequests(filtered)
  }, [requests, selectedFilter])

  const fetchRequests = async () => {
    try {
      setIsLoading(true)
      const response = await fetch('/api/coordinator/requests')
      if (!response.ok) throw new Error('Failed to fetch requests')
      const result = await response.json()
      setRequests(result.data || [])
    } catch (error) {
      console.error('Error fetching requests:', error)
      toast({
        title: t.common('error'),
        description: t.errors('generic'),
        variant: 'destructive',
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleUpdateStatus = async (requestId: number, status: Request['status']) => {
    // Optimistic update
    const originalRequests = [...requests]
    setRequests((prev) =>
      prev.map((r) =>
        r.id === requestId ? { ...r, status } : r
      )
    )

    try {
      const response = await fetch(`/api/coordinator/requests/${requestId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      })

      if (!response.ok) {
        // Rollback on error
        setRequests(originalRequests)
        throw new Error('Failed to update request status')
      }

      toast({
        title: t.common('success'),
        description: 'Request status updated successfully',
      })
    } catch (error) {
      console.error('Error updating request status:', error)
      toast({
        title: t.common('error'),
        description: t.errors('generic'),
        variant: 'destructive',
      })
    }
  }

  const handleCloseRequest = async (requestId: number, closureReason: string) => {
    // Optimistic update
    const originalRequests = [...requests]
    setRequests((prev) =>
      prev.map((r) =>
        r.id === requestId
          ? { ...r, status: 'closed' as const, closure_reason: closureReason }
          : r
      )
    )

    try {
      const response = await fetch(`/api/coordinator/requests/${requestId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'closed', closure_reason: closureReason }),
      })

      if (!response.ok) {
        // Rollback on error
        setRequests(originalRequests)
        throw new Error('Failed to close request')
      }

      toast({
        title: t.common('success'),
        description: 'Request closed successfully',
      })
    } catch (error) {
      console.error('Error closing request:', error)
      toast({
        title: t.common('error'),
        description: t.errors('generic'),
        variant: 'destructive',
      })
    }
  }

  const handleViewDetails = (request: Request) => {
    setSelectedRequest(request)
    setIsDetailOpen(true)
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'text-yellow-600 bg-yellow-50 border-yellow-200'
      case 'in-progress':
        return 'text-blue-600 bg-blue-50 border-blue-200'
      case 'fulfilled':
        return 'text-green-600 bg-green-50 border-green-200'
      case 'closed':
        return 'text-gray-600 bg-gray-50 border-gray-200'
      default:
        return 'text-gray-600 bg-gray-50 border-gray-200'
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending':
        return <Clock className="h-4 w-4" />
      case 'in-progress':
        return <Clock className="h-4 w-4" />
      case 'fulfilled':
        return <CheckCircle className="h-4 w-4" />
      case 'closed':
        return <XCircle className="h-4 w-4" />
      default:
        return null
    }
  }

  const getLocationText = (request: Request) => {
    if (request.gs_division) {
      const parts = [request.gs_division.name_en]
      if (request.gs_division.ds_division) {
        parts.push(request.gs_division.ds_division.name_en)
      }
      return parts.join(', ')
    }
    return 'Unknown'
  }

  const getItemsSummary = (items: Record<string, number>) => {
    const itemCount = Object.keys(items).length
    if (itemCount === 0) return 'No items'
    if (itemCount === 1) return Object.keys(items)[0]
    return `${itemCount} items`
  }

  return (
    <div className="space-y-4 pb-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Request Management</h1>
        <p className="mt-1 text-sm text-gray-500">
          Manage and track help requests from affected individuals
        </p>
      </div>

      {/* Filter Chips */}
      <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
        <Button
          size="sm"
          variant={selectedFilter === 'all' ? 'default' : 'outline'}
          onClick={() => setSelectedFilter('all')}
          className="whitespace-nowrap"
        >
          All
          {requests.length > 0 && (
            <span className="ml-2 px-2 py-0.5 text-xs bg-white/20 rounded-full">
              {requests.length}
            </span>
          )}
        </Button>
        <Button
          size="sm"
          variant={selectedFilter === 'pending' ? 'default' : 'outline'}
          onClick={() => setSelectedFilter('pending')}
          className="whitespace-nowrap"
        >
          Pending
          {requests.filter((r) => r.status === 'pending').length > 0 && (
            <span className="ml-2 px-2 py-0.5 text-xs bg-white/20 rounded-full">
              {requests.filter((r) => r.status === 'pending').length}
            </span>
          )}
        </Button>
        <Button
          size="sm"
          variant={selectedFilter === 'in-progress' ? 'default' : 'outline'}
          onClick={() => setSelectedFilter('in-progress')}
          className="whitespace-nowrap"
        >
          In Progress
        </Button>
        <Button
          size="sm"
          variant={selectedFilter === 'fulfilled' ? 'default' : 'outline'}
          onClick={() => setSelectedFilter('fulfilled')}
          className="whitespace-nowrap"
        >
          Fulfilled
        </Button>
        <Button
          size="sm"
          variant={selectedFilter === 'closed' ? 'default' : 'outline'}
          onClick={() => setSelectedFilter('closed')}
          className="whitespace-nowrap"
        >
          Closed
        </Button>
      </div>

      {/* Requests List */}
      <PullToRefresh onRefresh={fetchRequests}>
        <div className="space-y-3">
          {isLoading ? (
            // Loading skeletons
            Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-48 w-full" />
            ))
          ) : filteredRequests.length === 0 ? (
            // Empty state
            <div className="text-center py-12">
              <p className="text-gray-500">
                {selectedFilter === 'all' && 'No requests found'}
                {selectedFilter === 'pending' && 'No pending requests'}
                {selectedFilter === 'in-progress' && 'No requests in progress'}
                {selectedFilter === 'fulfilled' && 'No fulfilled requests'}
                {selectedFilter === 'closed' && 'No closed requests'}
              </p>
            </div>
          ) : (
            // Request cards
            filteredRequests.map((request) => (
              <Card
                key={request.id}
                onClick={() => handleViewDetails(request)}
                className={`border-l-4 ${getStatusColor(request.status)}`}
                rightSwipeAction={
                  request.status === 'pending'
                    ? {
                        icon: <CheckCircle className="h-5 w-5" />,
                        label: 'Start',
                        onClick: () => handleUpdateStatus(request.id, 'in-progress'),
                        color: 'success',
                      }
                    : request.status === 'in-progress'
                    ? {
                        icon: <CheckCircle className="h-5 w-5" />,
                        label: 'Fulfill',
                        onClick: () => handleUpdateStatus(request.id, 'fulfilled'),
                        color: 'success',
                      }
                    : undefined
                }
                leftSwipeAction={
                  request.status !== 'closed' && request.status !== 'fulfilled'
                    ? {
                        icon: <XCircle className="h-5 w-5" />,
                        label: 'Close',
                        onClick: () => handleViewDetails(request),
                        color: 'destructive',
                      }
                    : undefined
                }
              >
                <div className="space-y-3">
                  {/* Header */}
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <h3 className="font-semibold text-gray-900">
                          {request.display_name}
                        </h3>
                        <span className="text-xs text-gray-400 font-mono">
                          {request.tracking_code}
                        </span>
                      </div>
                      <p className="text-sm text-gray-500 mt-1">
                        {getLocationText(request)}
                      </p>
                    </div>
                    <span
                      className={`flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium border ${getStatusColor(request.status)}`}
                    >
                      {getStatusIcon(request.status)}
                      {request.status}
                    </span>
                  </div>

                  {/* Situation Description */}
                  <div className="space-y-1">
                    <p className="text-sm text-gray-700 line-clamp-2">
                      {request.situation_description}
                    </p>
                  </div>

                  {/* Items Needed */}
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">Items needed:</span>
                    <span className="font-medium text-gray-900">
                      {getItemsSummary(request.items_needed)}
                    </span>
                  </div>

                  {/* Contact and Date */}
                  <div className="flex items-center justify-between pt-2 border-t border-gray-100">
                    {request.phone && (
                      <span className="text-sm text-gray-600">
                        {request.phone}
                      </span>
                    )}
                    <span className="text-xs text-gray-400 ml-auto">
                      {new Date(request.created_at).toLocaleDateString()}
                    </span>
                  </div>

                  {/* Closure Reason */}
                  {request.closure_reason && (
                    <div className="pt-2 border-t border-gray-100">
                      <p className="text-xs text-gray-500">
                        <span className="font-medium">Closure reason:</span> {request.closure_reason}
                      </p>
                    </div>
                  )}

                  {/* Quick Actions */}
                  <div className="flex gap-2 pt-2">
                    <Button
                      size="sm"
                      variant="outline"
                      className="flex-1"
                      onClick={(e) => {
                        e.stopPropagation()
                        handleViewDetails(request)
                      }}
                    >
                      <Eye className="h-4 w-4 mr-2" />
                      View Details
                    </Button>
                  </div>
                </div>
              </Card>
            ))
          )}
        </div>
      </PullToRefresh>

      {/* Request Detail Sheet */}
      {selectedRequest && (
        <RequestDetailSheet
          isOpen={isDetailOpen}
          onClose={() => {
            setIsDetailOpen(false)
            setSelectedRequest(null)
          }}
          request={selectedRequest}
          onUpdateStatus={handleUpdateStatus}
          onCloseRequest={handleCloseRequest}
        />
      )}
    </div>
  )
}
