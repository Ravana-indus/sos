'use client'

import { useState, useEffect } from 'react'
import { BottomSheet } from '@/components/mobile/bottom-sheet'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useAppTranslations } from '@/lib/hooks/use-translations'
import { ChevronLeft, ChevronRight, Copy, Share2, Check } from 'lucide-react'
import type { District, DSDivision, GSDivision } from '@/lib/types/database'

interface RequestFormProps {
  isOpen: boolean
  onClose: () => void
  onSubmit: (data: RequestFormData) => Promise<{ tracking_code: string }>
  districts?: District[]
  preselectedGSDivisionId?: number
}

export interface RequestFormData {
  gs_division_id: number
  display_name: string
  phone?: string
  address: string
  situation_description: string
  items_needed: Record<string, number>
}

type Step = 'location' | 'contact' | 'situation' | 'items'

const STORAGE_KEY = 'request_form_draft'
const RECENT_CODES_KEY = 'recent_tracking_codes'

export function RequestForm({
  isOpen,
  onClose,
  onSubmit,
  districts = [],
  preselectedGSDivisionId,
}: RequestFormProps) {
  const t = useAppTranslations()
  const [currentStep, setCurrentStep] = useState<Step>('location')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [trackingCode, setTrackingCode] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)

  // Location data
  const [selectedDistrictId, setSelectedDistrictId] = useState<number | undefined>()
  const [selectedDSDivisionId, setSelectedDSDivisionId] = useState<number | undefined>()
  const [selectedGSDivisionId, setSelectedGSDivisionId] = useState<number | undefined>(preselectedGSDivisionId)
  const [dsDivisions, setDSDivisions] = useState<DSDivision[]>([])
  const [gsDivisions, setGsDivisions] = useState<GSDivision[]>([])
  const [loadingDSDivisions, setLoadingDSDivisions] = useState(false)
  const [loadingGSDivisions, setLoadingGSDivisions] = useState(false)

  // Form data
  const [displayName, setDisplayName] = useState('')
  const [phone, setPhone] = useState('')
  const [address, setAddress] = useState('')
  const [situationDescription, setSituationDescription] = useState('')
  const [items, setItems] = useState<Array<{ type: string; quantity: string }>>([{ type: '', quantity: '' }])

  // Load draft from localStorage on mount
  useEffect(() => {
    if (isOpen && !trackingCode) {
      const draft = localStorage.getItem(STORAGE_KEY)
      if (draft) {
        try {
          const data = JSON.parse(draft)
          setSelectedDistrictId(data.district_id)
          setSelectedDSDivisionId(data.ds_division_id)
          setSelectedGSDivisionId(data.gs_division_id)
          setDisplayName(data.display_name || '')
          setPhone(data.phone || '')
          setAddress(data.address || '')
          setSituationDescription(data.situation_description || '')
          setItems(data.items || [{ type: '', quantity: '' }])
        } catch (e) {
          console.error('Failed to load draft:', e)
        }
      }
    }
  }, [isOpen, trackingCode])

  // Auto-save to localStorage
  useEffect(() => {
    if (isOpen && !trackingCode) {
      const draft = {
        district_id: selectedDistrictId,
        ds_division_id: selectedDSDivisionId,
        gs_division_id: selectedGSDivisionId,
        display_name: displayName,
        phone,
        address,
        situation_description: situationDescription,
        items,
      }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(draft))
    }
  }, [isOpen, trackingCode, selectedDistrictId, selectedDSDivisionId, selectedGSDivisionId, displayName, phone, address, situationDescription, items])

  // Fetch DS divisions when district changes
  useEffect(() => {
    if (selectedDistrictId) {
      setLoadingDSDivisions(true)
      fetch(`/api/geographic/ds-divisions?district_id=${selectedDistrictId}`)
        .then(res => res.json())
        .then(data => {
          setDSDivisions(data.data || [])
          setLoadingDSDivisions(false)
        })
        .catch(err => {
          console.error('Failed to fetch DS divisions:', err)
          setLoadingDSDivisions(false)
        })
      
      // Reset dependent selections
      setSelectedDSDivisionId(undefined)
      setSelectedGSDivisionId(undefined)
      setGsDivisions([])
    } else {
      setDSDivisions([])
      setGsDivisions([])
    }
  }, [selectedDistrictId])

  // Fetch GS divisions when DS division changes
  useEffect(() => {
    if (selectedDSDivisionId) {
      setLoadingGSDivisions(true)
      fetch(`/api/geographic/gs-divisions?ds_division_id=${selectedDSDivisionId}`)
        .then(res => res.json())
        .then(data => {
          setGsDivisions(data.data || [])
          setLoadingGSDivisions(false)
        })
        .catch(err => {
          console.error('Failed to fetch GS divisions:', err)
          setLoadingGSDivisions(false)
        })
      
      // Reset dependent selection
      setSelectedGSDivisionId(undefined)
    } else {
      setGsDivisions([])
    }
  }, [selectedDSDivisionId])

  const validateStep = (step: Step): boolean => {
    const newErrors: Record<string, string> = {}

    if (step === 'location') {
      if (!selectedDistrictId) {
        newErrors.district_id = t.errors('required')
      }
      if (!selectedDSDivisionId) {
        newErrors.ds_division_id = t.errors('required')
      }
      if (!selectedGSDivisionId) {
        newErrors.gs_division_id = t.errors('required')
      }
    }

    if (step === 'contact') {
      if (!displayName.trim()) {
        newErrors.display_name = t.errors('required')
      } else if (displayName.length > 200) {
        newErrors.display_name = t.errors('maxLength', { max: 200 })
      }

      if (phone && phone.length > 50) {
        newErrors.phone = t.errors('maxLength', { max: 50 })
      }

      if (!address.trim()) {
        newErrors.address = t.errors('required')
      } else if (address.length > 500) {
        newErrors.address = t.errors('maxLength', { max: 500 })
      }
    }

    if (step === 'situation') {
      if (!situationDescription.trim()) {
        newErrors.situation_description = t.errors('required')
      } else if (situationDescription.length > 2000) {
        newErrors.situation_description = t.errors('maxLength', { max: 2000 })
      }
    }

    if (step === 'items') {
      const validItems = items.filter(item => item.type.trim() && item.quantity.trim())
      if (validItems.length === 0) {
        newErrors.items = t.errors('required')
      }

      items.forEach((item, index) => {
        if (item.type.trim() && !item.quantity.trim()) {
          newErrors[`item_quantity_${index}`] = t.errors('required')
        }
        if (item.quantity.trim() && !item.type.trim()) {
          newErrors[`item_type_${index}`] = t.errors('required')
        }
        const qty = parseInt(item.quantity)
        if (item.quantity.trim() && (isNaN(qty) || qty <= 0)) {
          newErrors[`item_quantity_${index}`] = t.errors('positiveNumber')
        }
      })
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleNext = () => {
    if (!validateStep(currentStep)) return

    if (currentStep === 'location') {
      setCurrentStep('contact')
    } else if (currentStep === 'contact') {
      setCurrentStep('situation')
    } else if (currentStep === 'situation') {
      setCurrentStep('items')
    }
  }

  const handleBack = () => {
    if (currentStep === 'items') {
      setCurrentStep('situation')
    } else if (currentStep === 'situation') {
      setCurrentStep('contact')
    } else if (currentStep === 'contact') {
      setCurrentStep('location')
    }
  }

  const handleSubmit = async () => {
    if (!validateStep(currentStep)) return

    setIsSubmitting(true)
    try {
      // Build items_needed object
      const itemsNeeded: Record<string, number> = {}
      items.forEach(item => {
        if (item.type.trim() && item.quantity.trim()) {
          itemsNeeded[item.type.trim()] = parseInt(item.quantity)
        }
      })

      const data: RequestFormData = {
        gs_division_id: selectedGSDivisionId!,
        display_name: displayName.trim(),
        phone: phone.trim() || undefined,
        address: address.trim(),
        situation_description: situationDescription.trim(),
        items_needed: itemsNeeded,
      }

      const result = await onSubmit(data)

      // Store tracking code in recent codes
      const recentCodes = JSON.parse(localStorage.getItem(RECENT_CODES_KEY) || '[]')
      recentCodes.unshift({
        code: result.tracking_code,
        timestamp: new Date().toISOString(),
        name: displayName.trim(),
      })
      // Keep only last 10
      localStorage.setItem(RECENT_CODES_KEY, JSON.stringify(recentCodes.slice(0, 10)))

      // Clear form draft
      localStorage.removeItem(STORAGE_KEY)

      // Show success screen with tracking code
      setTrackingCode(result.tracking_code)
    } catch (error) {
      console.error('Failed to submit request:', error)
      setErrors({ submit: t.request('submitError') })
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleCopyCode = async () => {
    if (trackingCode) {
      try {
        await navigator.clipboard.writeText(trackingCode)
        setCopied(true)
        setTimeout(() => setCopied(false), 2000)
      } catch (err) {
        console.error('Failed to copy:', err)
      }
    }
  }

  const handleShare = async () => {
    if (trackingCode && typeof window !== 'undefined' && 'share' in navigator) {
      try {
        await navigator.share({
          title: t.request('trackingCode'),
          text: `${t.request('trackingCodeInfo')}: ${trackingCode}`,
        })
      } catch (err) {
        console.error('Failed to share:', err)
      }
    }
  }

  const resetForm = () => {
    setCurrentStep('location')
    setSelectedDistrictId(undefined)
    setSelectedDSDivisionId(undefined)
    setSelectedGSDivisionId(preselectedGSDivisionId)
    setDisplayName('')
    setPhone('')
    setAddress('')
    setSituationDescription('')
    setItems([{ type: '', quantity: '' }])
    setErrors({})
    setTrackingCode(null)
    setCopied(false)
  }

  const handleClose = () => {
    resetForm()
    onClose()
  }

  const addItem = () => {
    setItems([...items, { type: '', quantity: '' }])
  }

  const removeItem = (index: number) => {
    if (items.length > 1) {
      setItems(items.filter((_, i) => i !== index))
    }
  }

  const updateItem = (index: number, field: 'type' | 'quantity', value: string) => {
    const newItems = [...items]
    if (newItems[index]) {
      newItems[index][field] = value
      setItems(newItems)
    }
  }

  const renderProgressIndicator = () => {
    const steps: Step[] = ['location', 'contact', 'situation', 'items']
    const currentIndex = steps.indexOf(currentStep)

    return (
      <div className="flex items-center justify-center gap-2 py-4">
        {steps.map((step, index) => (
          <div
            key={step}
            className={`h-2 flex-1 rounded-full transition-colors ${
              index <= currentIndex ? 'bg-primary' : 'bg-muted'
            }`}
          />
        ))}
      </div>
    )
  }

  const renderLocationStep = () => (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold mb-4">{t.request('location')}</h3>
        
        <div className="space-y-4">
          <div>
            <Label htmlFor="district">{t.request('selectDistrict')}</Label>
            <Select
              value={selectedDistrictId?.toString()}
              onValueChange={(value) => setSelectedDistrictId(parseInt(value))}
            >
              <SelectTrigger id="district" className="h-12 mt-2">
                <SelectValue placeholder={t.request('selectDistrict')} />
              </SelectTrigger>
              <SelectContent>
                {districts.map((district) => (
                  <SelectItem key={district.id} value={district.id.toString()}>
                    {district.name_en}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.district_id && (
              <p className="text-sm text-destructive mt-1">{errors.district_id}</p>
            )}
          </div>

          <div>
            <Label htmlFor="ds_division">{t.request('selectDSDivision')}</Label>
            <Select
              value={selectedDSDivisionId?.toString()}
              onValueChange={(value) => setSelectedDSDivisionId(parseInt(value))}
              disabled={!selectedDistrictId || loadingDSDivisions}
            >
              <SelectTrigger id="ds_division" className="h-12 mt-2">
                <SelectValue placeholder={
                  loadingDSDivisions ? t.common('loading') : t.request('selectDSDivision')
                } />
              </SelectTrigger>
              <SelectContent>
                {dsDivisions.map((ds) => (
                  <SelectItem key={ds.id} value={ds.id.toString()}>
                    {ds.name_en}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.ds_division_id && (
              <p className="text-sm text-destructive mt-1">{errors.ds_division_id}</p>
            )}
          </div>

          <div>
            <Label htmlFor="gs_division">{t.request('selectGSDivision')}</Label>
            <Select
              value={selectedGSDivisionId?.toString()}
              onValueChange={(value) => setSelectedGSDivisionId(parseInt(value))}
              disabled={!selectedDSDivisionId || loadingGSDivisions}
            >
              <SelectTrigger id="gs_division" className="h-12 mt-2">
                <SelectValue placeholder={
                  loadingGSDivisions ? t.common('loading') : t.request('selectGSDivision')
                } />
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
        </div>
      </div>
    </div>
  )

  const renderContactStep = () => (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold mb-4">{t.request('personalInfo')}</h3>
        
        <div className="space-y-4">
          <div>
            <Label htmlFor="display_name">{t.request('displayName')}</Label>
            <Input
              id="display_name"
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder={t.request('displayNamePlaceholder')}
              className="h-12 mt-2"
            />
            {errors.display_name && (
              <p className="text-sm text-destructive mt-1">{errors.display_name}</p>
            )}
          </div>

          <div>
            <Label htmlFor="phone">{t.request('phone')}</Label>
            <Input
              id="phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder={t.request('phonePlaceholder')}
              className="h-12 mt-2"
            />
            {errors.phone && (
              <p className="text-sm text-destructive mt-1">{errors.phone}</p>
            )}
          </div>

          <div>
            <Label htmlFor="address">{t.request('address')}</Label>
            <Textarea
              id="address"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder={t.request('addressPlaceholder')}
              className="min-h-[100px] mt-2"
              rows={4}
            />
            {errors.address && (
              <p className="text-sm text-destructive mt-1">{errors.address}</p>
            )}
          </div>
        </div>
      </div>
    </div>
  )

  const renderSituationStep = () => {
    const charCount = situationDescription.length
    const maxChars = 2000

    return (
      <div className="space-y-6">
        <div>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold">{t.request('situation')}</h3>
            <span className="text-sm text-muted-foreground">
              {charCount}/{maxChars}
            </span>
          </div>
          
          <div className="space-y-4">
            <div>
              <Textarea
                id="situation_description"
                value={situationDescription}
                onChange={(e) => setSituationDescription(e.target.value)}
                placeholder={t.request('situationPlaceholder')}
                className="min-h-[200px]"
                rows={8}
                maxLength={maxChars}
              />
              {errors.situation_description && (
                <p className="text-sm text-destructive mt-1">{errors.situation_description}</p>
              )}
            </div>
          </div>
        </div>
      </div>
    )
  }

  const renderItemsStep = () => (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold mb-4">{t.request('itemsNeeded')}</h3>
        
        <div className="space-y-4">
          {items.map((item, index) => (
            <div key={index} className="flex gap-2">
              <div className="flex-1">
                <Input
                  type="text"
                  value={item.type}
                  onChange={(e) => updateItem(index, 'type', e.target.value)}
                  placeholder={t.donation('itemTypePlaceholder')}
                  className="h-12"
                />
                {errors[`item_type_${index}`] && (
                  <p className="text-sm text-destructive mt-1">{errors[`item_type_${index}`]}</p>
                )}
              </div>
              <div className="w-24">
                <Input
                  type="number"
                  value={item.quantity}
                  onChange={(e) => updateItem(index, 'quantity', e.target.value)}
                  placeholder={t.donation('quantity')}
                  className="h-12"
                  min="1"
                />
                {errors[`item_quantity_${index}`] && (
                  <p className="text-sm text-destructive mt-1">{errors[`item_quantity_${index}`]}</p>
                )}
              </div>
              {items.length > 1 && (
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  onClick={() => removeItem(index)}
                  className="h-12 w-12 shrink-0"
                >
                  ×
                </Button>
              )}
            </div>
          ))}

          <Button
            type="button"
            variant="outline"
            onClick={addItem}
            className="w-full h-12"
          >
            + {t.request('addItem')}
          </Button>

          {errors.items && (
            <p className="text-sm text-destructive">{errors.items}</p>
          )}
        </div>
      </div>

      {errors.submit && (
        <div className="rounded-md bg-destructive/10 p-3">
          <p className="text-sm text-destructive">{errors.submit}</p>
        </div>
      )}
    </div>
  )

  const renderSuccessScreen = () => (
    <div className="flex flex-col items-center justify-center py-8 space-y-6">
      <div className="rounded-full bg-green-100 p-4 dark:bg-green-900">
        <Check className="h-12 w-12 text-green-600 dark:text-green-300" />
      </div>

      <div className="text-center space-y-2">
        <h3 className="text-xl font-semibold">{t.request('submitSuccess')}</h3>
        <p className="text-muted-foreground">{t.request('trackingCodeInfo')}</p>
      </div>

      <div className="w-full space-y-3">
        <div className="rounded-lg border-2 border-primary bg-primary/5 p-4 text-center">
          <p className="text-sm text-muted-foreground mb-1">{t.request('trackingCode')}</p>
          <p className="text-2xl font-bold font-mono">{trackingCode}</p>
        </div>

        <div className="flex gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={handleCopyCode}
            className="flex-1 h-12"
          >
            {copied ? <Check className="h-5 w-5 mr-2" /> : <Copy className="h-5 w-5 mr-2" />}
            {copied ? t.request('copied') : t.request('copyCode')}
          </Button>

          {typeof window !== 'undefined' && 'share' in navigator && (
            <Button
              type="button"
              variant="outline"
              onClick={handleShare}
              className="flex-1 h-12"
            >
              <Share2 className="h-5 w-5 mr-2" />
              {t.request('shareCode')}
            </Button>
          )}
        </div>

        <Button
          type="button"
          onClick={handleClose}
          className="w-full h-12"
        >
          {t.common('close')}
        </Button>
      </div>
    </div>
  )

  if (trackingCode) {
    return (
      <BottomSheet
        isOpen={isOpen}
        onClose={handleClose}
        title={t.request('submitSuccess')}
        snapPoints={[70]}
      >
        {renderSuccessScreen()}
      </BottomSheet>
    )
  }

  return (
    <BottomSheet
      isOpen={isOpen}
      onClose={handleClose}
      title={t.request('title')}
      snapPoints={[90]}
    >
      <div className="flex flex-col h-full">
        {renderProgressIndicator()}

        <div className="flex-1 overflow-y-auto pb-20">
          {currentStep === 'location' && renderLocationStep()}
          {currentStep === 'contact' && renderContactStep()}
          {currentStep === 'situation' && renderSituationStep()}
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
