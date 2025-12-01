'use client'

import { useState, useEffect } from 'react'
import { useAppTranslations } from '@/lib/hooks/use-translations'
import { useToast } from '@/lib/hooks/use-toast'
import { useDonationsSubscription } from '@/lib/hooks/use-donations-subscription'
import { Card } from '@/components/mobile/card'
import { PullToRefresh } from '@/components/mobile/pull-to-refresh'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { Check, X, Eye } from 'lucide-react'
import { DonationDetailSheet } from '@/components/coordinator/donation-detail-sheet'

interface Donation {
  id: number
  gs_division_id?: number
  collection_point_id?: number
  donor_name: string
  donor_contact: string
  donor_organization?: string
  item_type: string
  quantity: number
  status: 'pledged' | 'approved' | 'delivered' | 'rejected'
  delivery_proof_url?: string
  verified_by?: string
  rejection_reason?: string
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
  collection_point?: {
    id: number
    name: string
    address: string
  }
}

export default function DonationVerificationPage() {
  const t = useAppTranslations()
  const { toast } = useToast()
  
  const [donations, setDonations] = useState<Donation[]>([])
  const [filteredDonations, setFilteredDonations] = useState<Donation[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [selectedFilter, setSelectedFilter] = useState<'pending' | 'approved' | 'rejected'>('pending')
  const [selectedDonation, setSelectedDonation] = useState<Donation | null>(null)
  const [isDetailOpen, setIsDetailOpen] = useState(false)

  // Subscribe to real-time updates
  useDonationsSubscription({
    onDonationAdded: (donation) => {
      setDonations((prev) => [donation, ...prev])
    },
    onDonationUpdated: (donation) => {
      setDonations((prev) =>
        prev.map((d) => (d.id === donation.id ? donation : d))
      )
    },
  })

  // Fetch initial donations
  useEffect(() => {
    fetchDonations()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Apply filters
  useEffect(() => {
    let filtered = donations

    if (selectedFilter === 'pending') {
      filtered = filtered.filter((d) => d.status === 'pledged')
    } else if (selectedFilter === 'approved') {
      filtered = filtered.filter((d) => d.status === 'approved' || d.status === 'delivered')
    } else if (selectedFilter === 'rejected') {
      filtered = filtered.filter((d) => d.status === 'rejected')
    }

    setFilteredDonations(filtered)
  }, [donations, selectedFilter])

  const fetchDonations = async () => {
    try {
      setIsLoading(true)
      const response = await fetch('/api/coordinator/donations')
      if (!response.ok) throw new Error('Failed to fetch donations')
      const result = await response.json()
      setDonations(result.data || [])
    } catch (error) {
      console.error('Error fetching donations:', error)
      toast({
        title: t.common('error'),
        description: t.errors('generic'),
        variant: 'destructive',
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleApproveDonation = async (donationId: number) => {
    // Optimistic update
    const originalDonations = [...donations]
    setDonations((prev) =>
      prev.map((d) =>
        d.id === donationId ? { ...d, status: 'approved' as const } : d
      )
    )

    try {
      const response = await fetch(`/api/coordinator/donations/${donationId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'approved' }),
      })

      if (!response.ok) {
        // Rollback on error
        setDonations(originalDonations)
        throw new Error('Failed to approve donation')
      }

      toast({
        title: t.common('success'),
        description: 'Donation approved successfully',
      })
    } catch (error) {
      console.error('Error approving donation:', error)
      toast({
        title: t.common('error'),
        description: t.errors('generic'),
        variant: 'destructive',
      })
    }
  }

  const handleRejectDonation = async (donationId: number, reason: string) => {
    // Optimistic update
    const originalDonations = [...donations]
    setDonations((prev) =>
      prev.map((d) =>
        d.id === donationId
          ? { ...d, status: 'rejected' as const, rejection_reason: reason }
          : d
      )
    )

    try {
      const response = await fetch(`/api/coordinator/donations/${donationId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'rejected', rejection_reason: reason }),
      })

      if (!response.ok) {
        // Rollback on error
        setDonations(originalDonations)
        throw new Error('Failed to reject donation')
      }

      toast({
        title: t.common('success'),
        description: 'Donation rejected',
      })
    } catch (error) {
      console.error('Error rejecting donation:', error)
      toast({
        title: t.common('error'),
        description: t.errors('generic'),
        variant: 'destructive',
      })
    }
  }

  const handleViewDetails = (donation: Donation) => {
    setSelectedDonation(donation)
    setIsDetailOpen(true)
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pledged':
        return 'text-yellow-600 bg-yellow-50'
      case 'approved':
        return 'text-blue-600 bg-blue-50'
      case 'delivered':
        return 'text-green-600 bg-green-50'
      case 'rejected':
        return 'text-red-600 bg-red-50'
      default:
        return 'text-gray-600 bg-gray-50'
    }
  }

  const getLocationText = (donation: Donation) => {
    if (donation.gs_division) {
      return donation.gs_division.name_en
    }
    if (donation.collection_point) {
      return donation.collection_point.name
    }
    return 'Unknown'
  }

  return (
    <div className="space-y-4 pb-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Donation Verification</h1>
        <p className="mt-1 text-sm text-gray-500">
          Review and verify donation submissions
        </p>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2 border-b border-gray-200">
        <Button
          variant="ghost"
          className={`flex-1 rounded-none border-b-2 ${
            selectedFilter === 'pending'
              ? 'border-primary text-primary'
              : 'border-transparent text-gray-500'
          }`}
          onClick={() => setSelectedFilter('pending')}
        >
          Pending
          {donations.filter((d) => d.status === 'pledged').length > 0 && (
            <span className="ml-2 px-2 py-0.5 text-xs bg-yellow-100 text-yellow-800 rounded-full">
              {donations.filter((d) => d.status === 'pledged').length}
            </span>
          )}
        </Button>
        <Button
          variant="ghost"
          className={`flex-1 rounded-none border-b-2 ${
            selectedFilter === 'approved'
              ? 'border-primary text-primary'
              : 'border-transparent text-gray-500'
          }`}
          onClick={() => setSelectedFilter('approved')}
        >
          Approved
        </Button>
        <Button
          variant="ghost"
          className={`flex-1 rounded-none border-b-2 ${
            selectedFilter === 'rejected'
              ? 'border-primary text-primary'
              : 'border-transparent text-gray-500'
          }`}
          onClick={() => setSelectedFilter('rejected')}
        >
          Rejected
        </Button>
      </div>

      {/* Donations List */}
      <PullToRefresh onRefresh={fetchDonations}>
        <div className="space-y-3">
          {isLoading ? (
            // Loading skeletons
            Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-40 w-full" />
            ))
          ) : filteredDonations.length === 0 ? (
            // Empty state
            <div className="text-center py-12">
              <p className="text-gray-500">
                {selectedFilter === 'pending' && 'No pending donations'}
                {selectedFilter === 'approved' && 'No approved donations'}
                {selectedFilter === 'rejected' && 'No rejected donations'}
              </p>
            </div>
          ) : (
            // Donation cards
            filteredDonations.map((donation) => (
              <Card
                key={donation.id}
                onClick={() => handleViewDetails(donation)}
                rightSwipeAction={
                  donation.status === 'pledged'
                    ? {
                        icon: <Check className="h-5 w-5" />,
                        label: 'Approve',
                        onClick: () => handleApproveDonation(donation.id),
                        color: 'success',
                      }
                    : undefined
                }
                leftSwipeAction={
                  donation.status === 'pledged'
                    ? {
                        icon: <X className="h-5 w-5" />,
                        label: 'Reject',
                        onClick: () => handleViewDetails(donation),
                        color: 'destructive',
                      }
                    : undefined
                }
              >
                <div className="space-y-3">
                  {/* Header */}
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="font-semibold text-gray-900">
                        {donation.item_type}
                      </h3>
                      <p className="text-sm text-gray-500">
                        {getLocationText(donation)}
                      </p>
                    </div>
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(donation.status)}`}
                    >
                      {t.donation(`status.${donation.status}`)}
                    </span>
                  </div>

                  {/* Donor Info */}
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-600">Donor:</span>
                      <span className="font-medium text-gray-900">
                        {donation.donor_name}
                      </span>
                    </div>
                    {donation.donor_organization && (
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600">Organization:</span>
                        <span className="font-medium text-gray-900">
                          {donation.donor_organization}
                        </span>
                      </div>
                    )}
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-600">Contact:</span>
                      <span className="font-medium text-gray-900">
                        {donation.donor_contact}
                      </span>
                    </div>
                  </div>

                  {/* Quantity and Date */}
                  <div className="flex items-center justify-between pt-2 border-t border-gray-100">
                    <span className="text-sm text-gray-600">
                      Quantity: <span className="font-medium text-gray-900">{donation.quantity}</span>
                    </span>
                    <span className="text-xs text-gray-400">
                      {new Date(donation.created_at).toLocaleDateString()}
                    </span>
                  </div>

                  {/* Delivery Proof Indicator */}
                  {donation.delivery_proof_url && (
                    <div className="flex items-center gap-2 text-sm text-green-600">
                      <Check className="h-4 w-4" />
                      <span>Delivery proof uploaded</span>
                    </div>
                  )}

                  {/* Quick Actions for Pending */}
                  {donation.status === 'pledged' && (
                    <div className="flex gap-2 pt-2">
                      <Button
                        size="sm"
                        variant="outline"
                        className="flex-1"
                        onClick={(e) => {
                          e.stopPropagation()
                          handleViewDetails(donation)
                        }}
                      >
                        <Eye className="h-4 w-4 mr-2" />
                        View Details
                      </Button>
                    </div>
                  )}
                </div>
              </Card>
            ))
          )}
        </div>
      </PullToRefresh>

      {/* Donation Detail Sheet */}
      {selectedDonation && (
        <DonationDetailSheet
          isOpen={isDetailOpen}
          onClose={() => {
            setIsDetailOpen(false)
            setSelectedDonation(null)
          }}
          donation={selectedDonation}
          onApprove={handleApproveDonation}
          onReject={handleRejectDonation}
        />
      )}
    </div>
  )
}
