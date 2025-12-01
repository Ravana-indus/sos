'use client'

import { useState, useEffect } from 'react'
import { BottomSheet } from '@/components/mobile/bottom-sheet'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useAppTranslations } from '@/lib/hooks/use-translations'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import type { GSDivision, CollectionPoint } from '@/lib/types/database'

interface DonationFormProps {
  isOpen: boolean
  onClose: () => void
  onSubmit: (data: DonationFormData) => Promise<void>
  gsDivisions?: GSDivision[]
  collectionPoints?: CollectionPoint[]
  preselectedGSDivisionId?: number
  preselectedCollectionPointId?: number
}

export interface DonationFormData {
  gs_division_id?: number
  collection_point_id?: number
  donor_name: string
  donor_contact: string
  donor_organization?: string
  item_type: string
  quantity: number
}

type Step = 'location' | 'details' | 'items'

const STORAGE_KEY = 'donation_form_draft'

export function DonationForm({
  isOpen,
  onClose,
  onSubmit,
  gsDivisions = [],
  collectionPoints = [],
  preselectedGSDivisionId,
  preselectedCollectionPointId,
}: DonationFormProps) {
  const t = useAppTranslations()
  const [currentStep, setCurrentStep] = useState<Step>('location')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})

  // Form data
  const [locationType, setLocationType] = useState<'gs_division' | 'collection_point'>('gs_division')
  const [gsDivisionId, setGsDivisionId] = useState<number | undefined>(preselectedGSDivisionId)
  const [collectionPointId, setCollectionPointId] = useState<number | undefined>(preselectedCollectionPointId)
  const [donorName, setDonorName] = useState('')
  const [donorContact, setDonorContact] = useState('')
  const [donorOrganization, setDonorOrganization] = useState('')
  const [itemType, setItemType] = useState('')
  const [quantity, setQuantity] = useState('')

  // Load draft from localStorage on mount
  useEffect(() => {
    if (isOpen) {
      const draft = localStorage.getItem(STORAGE_KEY)
      if (draft) {
        try {
          const data = JSON.parse(draft)
          setLocationType(data.locationType || 'gs_division')
          setGsDivisionId(data.gs_division_id)
          setCollectionPointId(data.collection_point_id)
          setDonorName(data.donor_name || '')
          setDonorContact(data.donor_contact || '')
          setDonorOrganization(data.donor_organization || '')
          setItemType(data.item_type || '')
          setQuantity(data.quantity?.toString() || '')
        } catch (e) {
          console.error('Failed to load draft:', e)
        }
      }
    }
  }, [isOpen])

  // Auto-save to localStorage
  useEffect(() => {
    if (isOpen) {
      const draft = {
        locationType,
        gs_division_id: gsDivisionId,
        collection_point_id: collectionPointId,
        donor_name: donorName,
        donor_contact: donorContact,
        donor_organization: donorOrganization,
        item_type: itemType,
        quantity: quantity ? parseInt(quantity) : undefined,
      }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(draft))
    }
  }, [isOpen, locationType, gsDivisionId, collectionPointId, donorName, donorContact, donorOrganization, itemType, quantity])

  const validateStep = (step: Step): boolean => {
    const newErrors: Record<string, string> = {}

    if (step === 'location') {
      if (locationType === 'gs_division' && !gsDivisionId) {
        newErrors.gs_division_id = t.errors('required')
      }
      if (locationType === 'collection_point' && !collectionPointId) {
        newErrors.collection_point_id = t.errors('required')
      }
    }

    if (step === 'details') {
      if (!donorName.trim()) {
        newErrors.donor_name = t.errors('required')
      } else if (donorName.length > 200) {
        newErrors.donor_name = t.errors('maxLength', { max: 200 })
      }

      if (!donorContact.trim()) {
        newErrors.donor_contact = t.errors('required')
      } else if (donorContact.length > 50) {
        newErrors.donor_contact = t.errors('maxLength', { max: 50 })
      }

      if (donorOrganization && donorOrganization.length > 200) {
        newErrors.donor_organization = t.errors('maxLength', { max: 200 })
      }
    }

    if (step === 'items') {
      if (!itemType.trim()) {
        newErrors.item_type = t.errors('required')
      } else if (itemType.length > 100) {
        newErrors.item_type = t.errors('maxLength', { max: 100 })
      }

      const qty = parseInt(quantity)
      if (!quantity || isNaN(qty) || qty <= 0) {
        newErrors.quantity = t.errors('positiveNumber')
      }
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleNext = () => {
    if (!validateStep(currentStep)) return

    if (currentStep === 'location') {
      setCurrentStep('details')
    } else if (currentStep === 'details') {
      setCurrentStep('items')
    }
  }

  const handleBack = () => {
    if (currentStep === 'items') {
      setCurrentStep('details')
    } else if (currentStep === 'details') {
      setCurrentStep('location')
    }
  }

  const handleSubmit = async () => {
    if (!validateStep(currentStep)) return

    setIsSubmitting(true)
    try {
      const data: DonationFormData = {
        donor_name: donorName.trim(),
        donor_contact: donorContact.trim(),
        donor_organization: donorOrganization.trim() || undefined,
        item_type: itemType.trim(),
        quantity: parseInt(quantity),
      }

      if (locationType === 'gs_division') {
        data.gs_division_id = gsDivisionId
      } else {
        data.collection_point_id = collectionPointId
      }

      await onSubmit(data)

      // Clear form and draft
      localStorage.removeItem(STORAGE_KEY)
      resetForm()
      onClose()
    } catch (error) {
      console.error('Failed to submit donation:', error)
      setErrors({ submit: t.donation('submitError') })
    } finally {
      setIsSubmitting(false)
    }
  }

  const resetForm = () => {
    setCurrentStep('location')
    setLocationType('gs_division')
    setGsDivisionId(preselectedGSDivisionId)
    setCollectionPointId(preselectedCollectionPointId)
    setDonorName('')
    setDonorContact('')
    setDonorOrganization('')
    setItemType('')
    setQuantity('')
    setErrors({})
  }

  const handleClose = () => {
    resetForm()
    onClose()
  }

  const renderProgressIndicator = () => {
    const steps: Step[] = ['location', 'details', 'items']
    const currentIndex = steps.indexOf(currentStep)
    const stepNames = {
      location: t.donation('location'),
      details: t.donation('donorInfo'),
      items: t.donation('itemDetails'),
    }

    return (
      <div
        className="flex items-center justify-center gap-2 py-4"
        role="progressbar"
        aria-valuenow={currentIndex + 1}
        aria-valuemin={1}
        aria-valuemax={steps.length}
        aria-label={`Step ${currentIndex + 1} of ${steps.length}: ${stepNames[currentStep]}`}
      >
        {steps.map((step, index) => (
          <div
            key={step}
            className={`h-2 flex-1 rounded-full transition-colors ${
              index <= currentIndex ? 'bg-primary' : 'bg-muted'
            }`}
            aria-hidden="true"
          />
        ))}
      </div>
    )
  }

  const renderLocationStep = () => (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold mb-4">{t.donation('location')}</h3>
        
        <div className="space-y-4">
          <div className="flex gap-2">
            <Button
              type="button"
              variant={locationType === 'gs_division' ? 'default' : 'outline'}
              className="flex-1 h-12"
              onClick={() => setLocationType('gs_division')}
            >
              {t.donation('selectGSDivision')}
            </Button>
            <Button
              type="button"
              variant={locationType === 'collection_point' ? 'default' : 'outline'}
              className="flex-1 h-12"
              onClick={() => setLocationType('collection_point')}
            >
              {t.donation('selectCollectionPoint')}
            </Button>
          </div>

          {locationType === 'gs_division' && (
            <div>
              <Label htmlFor="gs_division">{t.donation('selectGSDivision')}</Label>
              <Select
                value={gsDivisionId?.toString()}
                onValueChange={(value) => setGsDivisionId(parseInt(value))}
              >
                <SelectTrigger id="gs_division" className="h-12 mt-2">
                  <SelectValue placeholder={t.donation('selectGSDivision')} />
                </SelectTrigger>
                <SelectContent>
                  {gsDivisions.map((gs) => (
                    <SelectItem key={gs.id} value={gs.id.toString()}>
                      {gs.name_en}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.gs_division_id && (
                <p className="text-sm text-destructive mt-1">{errors.gs_division_id}</p>
              )}
            </div>
          )}

          {locationType === 'collection_point' && (
            <div>
              <Label htmlFor="collection_point">{t.donation('selectCollectionPoint')}</Label>
              <Select
                value={collectionPointId?.toString()}
                onValueChange={(value) => setCollectionPointId(parseInt(value))}
              >
                <SelectTrigger id="collection_point" className="h-12 mt-2">
                  <SelectValue placeholder={t.donation('selectCollectionPoint')} />
                </SelectTrigger>
                <SelectContent>
                  {collectionPoints.map((cp) => (
                    <SelectItem key={cp.id} value={cp.id.toString()}>
                      {cp.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.collection_point_id && (
                <p className="text-sm text-destructive mt-1">{errors.collection_point_id}</p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )

  const renderDetailsStep = () => (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold mb-4">{t.donation('donorInfo')}</h3>
        
        <div className="space-y-4">
          <div>
            <Label htmlFor="donor_name">{t.donation('donorName')}</Label>
            <Input
              id="donor_name"
              type="text"
              value={donorName}
              onChange={(e) => setDonorName(e.target.value)}
              placeholder={t.donation('donorNamePlaceholder')}
              className="h-12 mt-2"
            />
            {errors.donor_name && (
              <p className="text-sm text-destructive mt-1">{errors.donor_name}</p>
            )}
          </div>

          <div>
            <Label htmlFor="donor_contact">{t.donation('donorContact')}</Label>
            <Input
              id="donor_contact"
              type="tel"
              value={donorContact}
              onChange={(e) => setDonorContact(e.target.value)}
              placeholder={t.donation('donorContactPlaceholder')}
              className="h-12 mt-2"
            />
            {errors.donor_contact && (
              <p className="text-sm text-destructive mt-1">{errors.donor_contact}</p>
            )}
          </div>

          <div>
            <Label htmlFor="donor_organization">{t.donation('donorOrganization')}</Label>
            <Input
              id="donor_organization"
              type="text"
              value={donorOrganization}
              onChange={(e) => setDonorOrganization(e.target.value)}
              placeholder={t.donation('donorOrganizationPlaceholder')}
              className="h-12 mt-2"
            />
            {errors.donor_organization && (
              <p className="text-sm text-destructive mt-1">{errors.donor_organization}</p>
            )}
          </div>
        </div>
      </div>
    </div>
  )

  const renderItemsStep = () => (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold mb-4">{t.donation('itemDetails')}</h3>
        
        <div className="space-y-4">
          <div>
            <Label htmlFor="item_type">{t.donation('itemType')}</Label>
            <Input
              id="item_type"
              type="text"
              value={itemType}
              onChange={(e) => setItemType(e.target.value)}
              placeholder={t.donation('itemTypePlaceholder')}
              className="h-12 mt-2"
            />
            {errors.item_type && (
              <p className="text-sm text-destructive mt-1">{errors.item_type}</p>
            )}
          </div>

          <div>
            <Label htmlFor="quantity">{t.donation('quantity')}</Label>
            <Input
              id="quantity"
              type="number"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              placeholder={t.donation('quantityPlaceholder')}
              className="h-12 mt-2"
              min="1"
            />
            {errors.quantity && (
              <p className="text-sm text-destructive mt-1">{errors.quantity}</p>
            )}
          </div>
        </div>
      </div>

      {errors.submit && (
        <div className="rounded-md bg-destructive/10 p-3">
          <p className="text-sm text-destructive">{errors.submit}</p>
        </div>
      )}
    </div>
  )

  return (
    <BottomSheet
      isOpen={isOpen}
      onClose={handleClose}
      title={t.donation('title')}
      snapPoints={[90]}
    >
      <div className="flex flex-col h-full">
        {renderProgressIndicator()}

        <div
          className="flex-1 overflow-y-auto pb-20"
          role="region"
          aria-label={`Donation form step ${currentStep}`}
        >
          {currentStep === 'location' && renderLocationStep()}
          {currentStep === 'details' && renderDetailsStep()}
          {currentStep === 'items' && renderItemsStep()}
        </div>

        {/* Sticky bottom action bar */}
        <div className="fixed bottom-0 left-0 right-0 bg-background border-t p-4 flex gap-2">
          {currentStep !== 'location' && (
            <Button
              type="button"
              variant="outline"
              onClick={handleBack}
              className="h-12 flex-1"
              disabled={isSubmitting}
            >
              <ChevronLeft className="h-5 w-5 mr-1" />
              {t.common('previous')}
            </Button>
          )}

          {currentStep !== 'items' ? (
            <Button
              type="button"
              onClick={handleNext}
              className="h-12 flex-1"
            >
              {t.common('next')}
              <ChevronRight className="h-5 w-5 ml-1" />
            </Button>
          ) : (
            <Button
              type="button"
              onClick={handleSubmit}
              className="h-12 flex-1"
              disabled={isSubmitting}
            >
              {isSubmitting ? t.common('loading') : t.common('submit')}
            </Button>
          )}
        </div>
      </div>
    </BottomSheet>
  )
}
