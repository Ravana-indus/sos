'use client'

import { useState } from 'react'
import { DonationForm } from '@/components/donation-form'
import { RequestForm } from '@/components/request-form'
import { FloatingActionButton } from '@/components/mobile/floating-action-button'
import { BottomSheet } from '@/components/mobile/bottom-sheet'
import { Button } from '@/components/ui/button'
import { submitDonation } from '@/lib/api/donations'
import { useToast } from '@/lib/hooks/use-toast'
import { useAppTranslations } from '@/lib/hooks/use-translations'
import { Plus, Gift, HandHeart } from 'lucide-react'
import type { GSDivision, CollectionPoint, District } from '@/lib/types/database'

interface GSDivisionClientProps {
  gsDivision: GSDivision
  collectionPoints: CollectionPoint[]
  districts: District[]
  children: React.ReactNode
}

export function GSDivisionClient({
  gsDivision,
  collectionPoints,
  districts,
  children,
}: GSDivisionClientProps) {
  const [isActionMenuOpen, setIsActionMenuOpen] = useState(false)
  const [isDonationFormOpen, setIsDonationFormOpen] = useState(false)
  const [isRequestFormOpen, setIsRequestFormOpen] = useState(false)
  const { toast } = useToast()
  const t = useAppTranslations()

  const handleDonationSubmit = async (data: Parameters<typeof submitDonation>[0]) => {
    try {
      await submitDonation(data)
      
      toast({
        title: t.common('success'),
        description: t.donation('submitSuccess'),
      })
      
      // Refresh the page to show the new donation
      window.location.reload()
    } catch (error) {
      console.error('Failed to submit donation:', error)
      toast({
        title: t.common('error'),
        description: t.donation('submitError'),
        variant: 'destructive',
      })
      throw error
    }
  }

  const handleRequestSubmit = async (data: {
    gs_division_id: number
    display_name: string
    phone?: string
    address: string
    situation_description: string
    items_needed: Record<string, number>
  }) => {
    try {
      const response = await fetch('/api/requests', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      })

      if (!response.ok) {
        throw new Error('Failed to submit request')
      }

      const result = await response.json()
      
      toast({
        title: t.common('success'),
        description: t.request('submitSuccess'),
      })
      
      return result
    } catch (error) {
      console.error('Failed to submit request:', error)
      toast({
        title: t.common('error'),
        description: t.request('submitError'),
        variant: 'destructive',
      })
      throw error
    }
  }

  const handleActionMenuOpen = () => {
    setIsActionMenuOpen(true)
  }

  const handleDonateClick = () => {
    setIsActionMenuOpen(false)
    setIsDonationFormOpen(true)
  }

  const handleRequestClick = () => {
    setIsActionMenuOpen(false)
    setIsRequestFormOpen(true)
  }

  return (
    <>
      {children}
      
      <FloatingActionButton
        onClick={handleActionMenuOpen}
        icon={<Plus className="h-6 w-6" />}
        label="Quick Action"
      />

      {/* Action Menu */}
      <BottomSheet
        isOpen={isActionMenuOpen}
        onClose={() => setIsActionMenuOpen(false)}
        title="Quick Action"
        snapPoints={[40]}
      >
        <div className="space-y-3 p-4">
          <Button
            onClick={handleDonateClick}
            className="w-full h-14 text-base"
            variant="default"
          >
            <Gift className="h-5 w-5 mr-2" />
            {t.donation('title')}
          </Button>
          <Button
            onClick={handleRequestClick}
            className="w-full h-14 text-base"
            variant="outline"
          >
            <HandHeart className="h-5 w-5 mr-2" />
            {t.request('title')}
          </Button>
        </div>
      </BottomSheet>

      <DonationForm
        isOpen={isDonationFormOpen}
        onClose={() => setIsDonationFormOpen(false)}
        onSubmit={handleDonationSubmit}
        gsDivisions={[gsDivision]}
        collectionPoints={collectionPoints}
        preselectedGSDivisionId={gsDivision.id}
      />

      <RequestForm
        isOpen={isRequestFormOpen}
        onClose={() => setIsRequestFormOpen(false)}
        onSubmit={handleRequestSubmit}
        districts={districts}
        preselectedGSDivisionId={gsDivision.id}
      />
    </>
  )
}
