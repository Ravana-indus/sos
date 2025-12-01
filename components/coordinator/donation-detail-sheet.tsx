'use client'

import { useState } from 'react'
import { BottomSheet } from '@/components/mobile/bottom-sheet'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { useAppTranslations } from '@/lib/hooks/use-translations'
import { Check, X, MapPin, User, Phone, Building2, Package, Calendar, Image as ImageIcon } from 'lucide-react'
import Image from 'next/image'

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

interface DonationDetailSheetProps {
  isOpen: boolean
  onClose: () => void
  donation: Donation
  onApprove: (donationId: number) => Promise<void>
  onReject: (donationId: number, reason: string) => Promise<void>
}

export function DonationDetailSheet({
  isOpen,
  onClose,
  donation,
  onApprove,
  onReject,
}: DonationDetailSheetProps) {
  const t = useAppTranslations()
  const [isApproving, setIsApproving] = useState(false)
  const [isRejecting, setIsRejecting] = useState(false)
  const [showRejectForm, setShowRejectForm] = useState(false)
  const [rejectionReason, setRejectionReason] = useState('')
  const [imageZoomed, setImageZoomed] = useState(false)

  const handleApprove = async () => {
    setIsApproving(true)
    try {
      await onApprove(donation.id)
      onClose()
    } catch (error) {
      console.error('Error approving donation:', error)
    } finally {
      setIsApproving(false)
    }
  }

  const handleReject = async () => {
    if (!rejectionReason.trim()) {
      return
    }

    setIsRejecting(true)
    try {
      await onReject(donation.id, rejectionReason)
      onClose()
    } catch (error) {
      console.error('Error rejecting donation:', error)
    } finally {
      setIsRejecting(false)
    }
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

  const getLocationText = () => {
    if (donation.gs_division) {
      const parts = [donation.gs_division.name_en]
      if (donation.gs_division.ds_division) {
        parts.push(donation.gs_division.ds_division.name_en)
        if (donation.gs_division.ds_division.district) {
          parts.push(donation.gs_division.ds_division.district.name_en)
        }
      }
      return parts.join(', ')
    }
    if (donation.collection_point) {
      return `${donation.collection_point.name} - ${donation.collection_point.address}`
    }
    return 'Unknown'
  }

  return (
    <>
      <BottomSheet
        isOpen={isOpen && !imageZoomed}
        onClose={onClose}
        title="Donation Details"
        snapPoints={[90]}
      >
        <div className="space-y-6 pb-24">
          {/* Status Badge */}
          <div className="flex items-center justify-between">
            <span
              className={`px-3 py-1.5 rounded-full text-sm font-medium ${getStatusColor(donation.status)}`}
            >
              {t.donation(`status.${donation.status}`)}
            </span>
            <span className="text-sm text-gray-500">
              ID: #{donation.id}
            </span>
          </div>

          {/* Item Information */}
          <div className="space-y-4">
            <h3 className="font-semibold text-gray-900">Item Information</h3>
            
            <div className="space-y-3">
              <div className="flex items-start gap-3">
                <Package className="h-5 w-5 text-gray-400 mt-0.5" />
                <div className="flex-1">
                  <p className="text-sm text-gray-600">Item Type</p>
                  <p className="font-medium text-gray-900">{donation.item_type}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Package className="h-5 w-5 text-gray-400 mt-0.5" />
                <div className="flex-1">
                  <p className="text-sm text-gray-600">Quantity</p>
                  <p className="font-medium text-gray-900">{donation.quantity}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <MapPin className="h-5 w-5 text-gray-400 mt-0.5" />
                <div className="flex-1">
                  <p className="text-sm text-gray-600">Location</p>
                  <p className="font-medium text-gray-900">{getLocationText()}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Donor Information */}
          <div className="space-y-4">
            <h3 className="font-semibold text-gray-900">Donor Information</h3>
            
            <div className="space-y-3">
              <div className="flex items-start gap-3">
                <User className="h-5 w-5 text-gray-400 mt-0.5" />
                <div className="flex-1">
                  <p className="text-sm text-gray-600">Name</p>
                  <p className="font-medium text-gray-900">{donation.donor_name}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Phone className="h-5 w-5 text-gray-400 mt-0.5" />
                <div className="flex-1">
                  <p className="text-sm text-gray-600">Contact</p>
                  <p className="font-medium text-gray-900">{donation.donor_contact}</p>
                </div>
              </div>

              {donation.donor_organization && (
                <div className="flex items-start gap-3">
                  <Building2 className="h-5 w-5 text-gray-400 mt-0.5" />
                  <div className="flex-1">
                    <p className="text-sm text-gray-600">Organization</p>
                    <p className="font-medium text-gray-900">{donation.donor_organization}</p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Delivery Proof */}
          {donation.delivery_proof_url && (
            <div className="space-y-4">
              <h3 className="font-semibold text-gray-900">Delivery Proof</h3>
              
              <div
                className="relative aspect-video rounded-lg overflow-hidden bg-gray-100 cursor-pointer"
                onClick={() => setImageZoomed(true)}
              >
                <Image
                  src={donation.delivery_proof_url}
                  alt="Delivery proof"
                  fill
                  className="object-contain"
                />
                <div className="absolute inset-0 flex items-center justify-center bg-black/0 hover:bg-black/10 transition-colors">
                  <ImageIcon className="h-8 w-8 text-white opacity-0 hover:opacity-100 transition-opacity" />
                </div>
              </div>
              <p className="text-xs text-gray-500 text-center">
                Tap to view full size
              </p>
            </div>
          )}

          {/* Timestamps */}
          <div className="space-y-2 pt-4 border-t border-gray-200">
            <div className="flex items-center gap-3 text-sm">
              <Calendar className="h-4 w-4 text-gray-400" />
              <span className="text-gray-600">Submitted:</span>
              <span className="font-medium text-gray-900">
                {new Date(donation.created_at).toLocaleString()}
              </span>
            </div>
            {donation.updated_at !== donation.created_at && (
              <div className="flex items-center gap-3 text-sm">
                <Calendar className="h-4 w-4 text-gray-400" />
                <span className="text-gray-600">Updated:</span>
                <span className="font-medium text-gray-900">
                  {new Date(donation.updated_at).toLocaleString()}
                </span>
              </div>
            )}
          </div>

          {/* Rejection Reason (if rejected) */}
          {donation.status === 'rejected' && donation.rejection_reason && (
            <div className="space-y-2 p-4 bg-red-50 rounded-lg">
              <h4 className="font-semibold text-red-900">Rejection Reason</h4>
              <p className="text-sm text-red-700">{donation.rejection_reason}</p>
            </div>
          )}

          {/* Rejection Form */}
          {showRejectForm && donation.status === 'pledged' && (
            <div className="space-y-4 p-4 bg-gray-50 rounded-lg">
              <div>
                <Label htmlFor="rejection_reason">Rejection Reason *</Label>
                <Textarea
                  id="rejection_reason"
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  placeholder="Please provide a reason for rejecting this donation..."
                  className="mt-2 min-h-[100px]"
                />
              </div>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={() => {
                    setShowRejectForm(false)
                    setRejectionReason('')
                  }}
                >
                  Cancel
                </Button>
                <Button
                  variant="destructive"
                  className="flex-1"
                  onClick={handleReject}
                  disabled={!rejectionReason.trim() || isRejecting}
                >
                  {isRejecting ? 'Rejecting...' : 'Confirm Rejection'}
                </Button>
              </div>
            </div>
          )}
        </div>

        {/* Action Buttons (sticky bottom) */}
        {donation.status === 'pledged' && !showRejectForm && (
          <div className="fixed bottom-0 left-0 right-0 bg-background border-t p-4 flex gap-2">
            <Button
              variant="outline"
              className="flex-1 h-12"
              onClick={() => setShowRejectForm(true)}
              disabled={isApproving}
            >
              <X className="h-5 w-5 mr-2" />
              Reject
            </Button>
            <Button
              className="flex-1 h-12 bg-green-600 hover:bg-green-700"
              onClick={handleApprove}
              disabled={isApproving}
            >
              <Check className="h-5 w-5 mr-2" />
              {isApproving ? 'Approving...' : 'Approve'}
            </Button>
          </div>
        )}
      </BottomSheet>

      {/* Full-screen Image Viewer */}
      {imageZoomed && donation.delivery_proof_url && (
        <div
          className="fixed inset-0 z-50 bg-black flex items-center justify-center"
          onClick={() => setImageZoomed(false)}
        >
          <div className="relative w-full h-full">
            <Image
              src={donation.delivery_proof_url}
              alt="Delivery proof"
              fill
              className="object-contain"
              style={{ touchAction: 'pinch-zoom' }}
            />
          </div>
          <Button
            variant="ghost"
            className="absolute top-4 right-4 text-white hover:bg-white/20"
            onClick={() => setImageZoomed(false)}
          >
            <X className="h-6 w-6" />
          </Button>
        </div>
      )}
    </>
  )
}
