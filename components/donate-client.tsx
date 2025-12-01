'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { DonationForm } from '@/components/donation-form'
import { useToast } from '@/lib/hooks/use-toast'
import type { District, CollectionPoint } from '@/lib/types/database'

interface DonateClientProps {
  districts: District[]
  collectionPoints: CollectionPoint[]
}

export function DonateClient({ districts, collectionPoints }: DonateClientProps) {
  const router = useRouter()
  const { toast } = useToast()
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async (data: any) => {
    setIsSubmitting(true)
    try {
      const response = await fetch('/api/donations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })

      if (!response.ok) throw new Error('Failed to submit donation')

      toast({
        title: 'Success',
        description: 'Your donation has been recorded. Thank you!',
      })

      router.push('/en/dashboard')
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to submit donation. Please try again.',
        variant: 'destructive',
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <DonationForm
      isOpen={true}
      onClose={() => router.back()}
      onSubmit={handleSubmit}
      collectionPoints={collectionPoints}
    />
  )
}
