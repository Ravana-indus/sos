'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { RequestForm } from '@/components/request-form'
import { useToast } from '@/lib/hooks/use-toast'
import type { District } from '@/lib/types/database'

interface RequestClientProps {
  districts: District[]
}

export function RequestClient({ districts }: RequestClientProps) {
  const router = useRouter()
  const { toast } = useToast()
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async (data: any) => {
    setIsSubmitting(true)
    try {
      const response = await fetch('/api/requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })

      if (!response.ok) throw new Error('Failed to submit request')

      const result = await response.json()

      toast({
        title: 'Success',
        description: `Request submitted! Tracking code: ${result.tracking_code}`,
      })

      router.push('/en/dashboard')
      return result
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to submit request. Please try again.',
        variant: 'destructive',
      })
      throw error
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <RequestForm
      isOpen={true}
      onClose={() => router.back()}
      onSubmit={handleSubmit}
      districts={districts}
    />
  )
}
