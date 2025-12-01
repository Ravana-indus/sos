'use client'

import { useState, useCallback } from 'react'
import { useAppTranslations } from '@/lib/hooks/use-translations'
import type { CollectionPoint } from '@/lib/types/database'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { MapPin, Loader2 } from 'lucide-react'
import { useToast } from '@/lib/hooks/use-toast'

interface CollectionPointFormProps {
  collectionPoint?: CollectionPoint | null
  onSuccess: () => void
  onCancel: () => void
}

interface FormData {
  name: string
  address: string
  contact_info: string
  operating_hours: string
  latitude?: number
  longitude?: number
}

export function CollectionPointForm({
  collectionPoint,
  onSuccess,
  onCancel,
}: CollectionPointFormProps) {
  const t = useAppTranslations()
  const { toast } = useToast()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isGettingLocation, setIsGettingLocation] = useState(false)
  const [errors, setErrors] = useState<Partial<Record<keyof FormData, string>>>({})

  const [formData, setFormData] = useState<FormData>({
    name: collectionPoint?.name || '',
    address: collectionPoint?.address || '',
    contact_info: collectionPoint?.contact_info || '',
    operating_hours: collectionPoint?.operating_hours || '',
    latitude: collectionPoint?.latitude || undefined,
    longitude: collectionPoint?.longitude || undefined,
  })

  const handleChange = useCallback(
    (field: keyof FormData, value: string | number) => {
      setFormData((prev) => ({ ...prev, [field]: value }))
      // Clear error for this field
      setErrors((prev) => ({ ...prev, [field]: undefined }))
    },
    []
  )

  const handleGetLocation = useCallback(() => {
    if (!navigator.geolocation) {
      toast({
        title: t.common('error'),
        description: 'Geolocation is not supported by your browser',
        variant: 'destructive',
      })
      return
    }

    setIsGettingLocation(true)
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setFormData((prev) => ({
          ...prev,
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        }))
        setIsGettingLocation(false)
        toast({
          title: t.common('success'),
          description: 'Location obtained successfully',
        })
      },
      (error) => {
        console.error('Error getting location:', error)
        setIsGettingLocation(false)
        toast({
          title: t.common('error'),
          description: 'Failed to get location. Please try again.',
          variant: 'destructive',
        })
      }
    )
  }, [t, toast])

  const validateForm = useCallback((): boolean => {
    const newErrors: Partial<Record<keyof FormData, string>> = {}

    if (!formData.name.trim()) {
      newErrors.name = t.errors('required')
    }
    if (!formData.address.trim()) {
      newErrors.address = t.errors('required')
    }
    if (!formData.contact_info.trim()) {
      newErrors.contact_info = t.errors('required')
    }
    if (!formData.operating_hours.trim()) {
      newErrors.operating_hours = t.errors('required')
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }, [formData, t])

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault()

      if (!validateForm()) {
        return
      }

      setIsSubmitting(true)

      try {
        const url = collectionPoint
          ? `/api/coordinator/collection-points/${collectionPoint.id}`
          : '/api/coordinator/collection-points'

        const method = collectionPoint ? 'PATCH' : 'POST'

        const response = await fetch(url, {
          method,
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData),
        })

        if (!response.ok) {
          const errorData = await response.json()
          throw new Error(errorData.error || 'Failed to save collection point')
        }

        onSuccess()
      } catch (error) {
        console.error('Error saving collection point:', error)
        toast({
          title: t.common('error'),
          description:
            error instanceof Error ? error.message : t.errors('generic'),
          variant: 'destructive',
        })
      } finally {
        setIsSubmitting(false)
      }
    },
    [formData, collectionPoint, validateForm, onSuccess, t, toast]
  )

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Name */}
      <div className="space-y-2">
        <Label htmlFor="name">
          {t.collectionPoint('name')} <span className="text-destructive">*</span>
        </Label>
        <Input
          id="name"
          value={formData.name}
          onChange={(e) => handleChange('name', e.target.value)}
          placeholder="Enter collection point name"
          className={errors.name ? 'border-destructive' : ''}
        />
        {errors.name && (
          <p className="text-sm text-destructive">{errors.name}</p>
        )}
      </div>

      {/* Address */}
      <div className="space-y-2">
        <Label htmlFor="address">
          {t.collectionPoint('address')} <span className="text-destructive">*</span>
        </Label>
        <Textarea
          id="address"
          value={formData.address}
          onChange={(e) => handleChange('address', e.target.value)}
          placeholder="Enter full address"
          rows={3}
          className={errors.address ? 'border-destructive' : ''}
        />
        {errors.address && (
          <p className="text-sm text-destructive">{errors.address}</p>
        )}
      </div>

      {/* Contact Info */}
      <div className="space-y-2">
        <Label htmlFor="contact_info">
          {t.collectionPoint('contactInfo')}{' '}
          <span className="text-destructive">*</span>
        </Label>
        <Input
          id="contact_info"
          value={formData.contact_info}
          onChange={(e) => handleChange('contact_info', e.target.value)}
          placeholder="Phone number or email"
          className={errors.contact_info ? 'border-destructive' : ''}
        />
        {errors.contact_info && (
          <p className="text-sm text-destructive">{errors.contact_info}</p>
        )}
      </div>

      {/* Operating Hours */}
      <div className="space-y-2">
        <Label htmlFor="operating_hours">
          {t.collectionPoint('operatingHours')}{' '}
          <span className="text-destructive">*</span>
        </Label>
        <Input
          id="operating_hours"
          value={formData.operating_hours}
          onChange={(e) => handleChange('operating_hours', e.target.value)}
          placeholder="e.g., 9:00 AM - 5:00 PM"
          className={errors.operating_hours ? 'border-destructive' : ''}
        />
        {errors.operating_hours && (
          <p className="text-sm text-destructive">{errors.operating_hours}</p>
        )}
      </div>

      {/* Geolocation */}
      <div className="space-y-2">
        <Label>Location Coordinates (Optional)</Label>
        <div className="flex gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={handleGetLocation}
            disabled={isGettingLocation}
            className="flex-1"
          >
            {isGettingLocation ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Getting location...
              </>
            ) : (
              <>
                <MapPin className="h-4 w-4 mr-2" />
                Get Current Location
              </>
            )}
          </Button>
        </div>
        {formData.latitude && formData.longitude && (
          <p className="text-sm text-muted-foreground">
            Latitude: {formData.latitude.toFixed(6)}, Longitude:{' '}
            {formData.longitude.toFixed(6)}
          </p>
        )}
      </div>

      {/* Actions */}
      <div className="flex gap-2 pt-4 sticky bottom-0 bg-background">
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          disabled={isSubmitting}
          className="flex-1"
        >
          {t.common('cancel')}
        </Button>
        <Button type="submit" disabled={isSubmitting} className="flex-1">
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              {t.common('loading')}
            </>
          ) : (
            t.common('save')
          )}
        </Button>
      </div>
    </form>
  )
}
