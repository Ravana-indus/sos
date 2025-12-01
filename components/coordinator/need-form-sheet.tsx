'use client'

import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useAppTranslations } from '@/lib/hooks/use-translations'
import { useToast } from '@/lib/hooks/use-toast'
import { BottomSheet } from '@/components/mobile/bottom-sheet'
import { Button } from '@/components/ui/button'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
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

interface DSDivision {
  id: number
  name_en: string
  district_id: number
}

interface GSDivision {
  id: number
  name_en: string
  ds_division_id: number
}

const needFormSchema = z.object({
  location_type: z.enum(['gs', 'ds']),
  gs_division_id: z.number().optional(),
  ds_division_id: z.number().optional(),
  item_type: z.string().min(1, 'Item type is required').max(100),
  quantity_needed: z.number().int().positive('Quantity must be positive'),
  priority: z.enum(['high', 'medium', 'low']),
  status: z.enum(['active', 'fulfilled', 'closed']).optional(),
})

type NeedFormData = z.infer<typeof needFormSchema>

interface NeedFormSheetProps {
  isOpen: boolean
  onClose: () => void
  need?: Need | null
  onSuccess: () => void
}

export function NeedFormSheet({
  isOpen,
  onClose,
  need,
  onSuccess,
}: NeedFormSheetProps) {
  const t = useAppTranslations()
  const { toast } = useToast()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [dsDivisions, setDsDivisions] = useState<DSDivision[]>([])
  const [gsDivisions, setGsDivisions] = useState<GSDivision[]>([])
  const [selectedDsDivision, setSelectedDsDivision] = useState<number | null>(null)

  const form = useForm<NeedFormData>({
    resolver: zodResolver(needFormSchema),
    defaultValues: {
      location_type: 'gs',
      item_type: '',
      quantity_needed: 1,
      priority: 'medium',
      status: 'active',
    },
  })

  const locationType = form.watch('location_type')

  // Load form data when editing
  useEffect(() => {
    if (need) {
      form.reset({
        location_type: need.gs_division_id ? 'gs' : 'ds',
        gs_division_id: need.gs_division_id || undefined,
        ds_division_id: need.ds_division_id || undefined,
        item_type: need.item_type,
        quantity_needed: need.quantity_needed,
        priority: need.priority as 'high' | 'medium' | 'low',
        status: need.status as 'active' | 'fulfilled' | 'closed',
      })
      
      if (need.gs_division_id && need.gs_division?.ds_division_id) {
        setSelectedDsDivision(need.gs_division.ds_division_id)
      }
    } else {
      form.reset({
        location_type: 'gs',
        item_type: '',
        quantity_needed: 1,
        priority: 'medium',
        status: 'active',
      })
      setSelectedDsDivision(null)
    }
  }, [need, form])

  // Fetch DS divisions
  useEffect(() => {
    const fetchDsDivisions = async () => {
      try {
        const response = await fetch('/api/geographic/ds-divisions')
        if (!response.ok) throw new Error('Failed to fetch DS divisions')
        const data = await response.json()
        setDsDivisions(data)
      } catch (error) {
        console.error('Error fetching DS divisions:', error)
      }
    }
    fetchDsDivisions()
  }, [])

  // Fetch GS divisions when DS division is selected
  useEffect(() => {
    if (selectedDsDivision) {
      const fetchGsDivisions = async () => {
        try {
          const response = await fetch(
            `/api/geographic/gs-divisions?ds_division_id=${selectedDsDivision}`
          )
          if (!response.ok) throw new Error('Failed to fetch GS divisions')
          const data = await response.json()
          setGsDivisions(data)
        } catch (error) {
          console.error('Error fetching GS divisions:', error)
        }
      }
      fetchGsDivisions()
    } else {
      setGsDivisions([])
    }
  }, [selectedDsDivision])

  const onSubmit = async (data: NeedFormData) => {
    try {
      setIsSubmitting(true)

      // Prepare payload
      const payload: {
        item_type: string
        quantity_needed: number
        priority: string
        status: string
        gs_division_id?: number
        ds_division_id?: number
      } = {
        item_type: data.item_type,
        quantity_needed: data.quantity_needed,
        priority: data.priority,
        status: data.status || 'active',
      }

      if (data.location_type === 'gs') {
        if (!data.gs_division_id) {
          toast({
            title: t.common('error'),
            description: 'Please select a GS division',
            variant: 'destructive',
          })
          return
        }
        payload.gs_division_id = data.gs_division_id
        payload.ds_division_id = undefined
      } else {
        if (!data.ds_division_id) {
          toast({
            title: t.common('error'),
            description: 'Please select a DS division',
            variant: 'destructive',
          })
          return
        }
        payload.ds_division_id = data.ds_division_id
        payload.gs_division_id = undefined
      }

      const url = need
        ? `/api/coordinator/needs/${need.id}`
        : '/api/coordinator/needs'
      const method = need ? 'PUT' : 'POST'

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to save need')
      }

      toast({
        title: t.common('success'),
        description: need ? t.need('updateSuccess') : t.need('createSuccess'),
      })

      onSuccess()
    } catch (error) {
      console.error('Error saving need:', error)
      toast({
        title: t.common('error'),
        description: error instanceof Error ? error.message : t.errors('generic'),
        variant: 'destructive',
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <BottomSheet
      isOpen={isOpen}
      onClose={onClose}
      title={need ? t.need('editNeed') : t.need('createNeed')}
    >
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          {/* Location Type */}
          <FormField
            control={form.control}
            name="location_type"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Location Type</FormLabel>
                <Select
                  onValueChange={field.onChange}
                  defaultValue={field.value}
                >
                  <FormControl>
                    <SelectTrigger className="h-12">
                      <SelectValue placeholder="Select location type" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="gs">GS Division</SelectItem>
                    <SelectItem value="ds">DS Division</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* DS Division Selector (for GS location type) */}
          {locationType === 'gs' && (
            <div>
              <label className="text-sm font-medium">DS Division</label>
              <Select
                value={selectedDsDivision?.toString() || ''}
                onValueChange={(value) => {
                  setSelectedDsDivision(Number(value))
                  form.setValue('gs_division_id', undefined)
                }}
              >
                <SelectTrigger className="h-12 mt-2">
                  <SelectValue placeholder="Select DS Division" />
                </SelectTrigger>
                <SelectContent>
                  {dsDivisions.map((ds) => (
                    <SelectItem key={ds.id} value={ds.id.toString()}>
                      {ds.name_en}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {/* GS Division Selector */}
          {locationType === 'gs' && (
            <FormField
              control={form.control}
              name="gs_division_id"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>GS Division</FormLabel>
                  <Select
                    onValueChange={(value) => field.onChange(Number(value))}
                    value={field.value?.toString() || ''}
                    disabled={!selectedDsDivision}
                  >
                    <FormControl>
                      <SelectTrigger className="h-12">
                        <SelectValue placeholder={t.gsDivision('title')} />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {gsDivisions.map((gs) => (
                        <SelectItem key={gs.id} value={gs.id.toString()}>
                          {gs.name_en}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
          )}

          {/* DS Division Selector (for DS location type) */}
          {locationType === 'ds' && (
            <FormField
              control={form.control}
              name="ds_division_id"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>DS Division</FormLabel>
                  <Select
                    onValueChange={(value) => field.onChange(Number(value))}
                    value={field.value?.toString() || ''}
                  >
                    <FormControl>
                      <SelectTrigger className="h-12">
                        <SelectValue placeholder={t.dsDivision('title')} />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {dsDivisions.map((ds) => (
                        <SelectItem key={ds.id} value={ds.id.toString()}>
                          {ds.name_en}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
          )}

          {/* Item Type */}
          <FormField
            control={form.control}
            name="item_type"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t.need('itemType')}</FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    placeholder="e.g., Rice, Water, Blankets"
                    className="h-12"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Quantity */}
          <FormField
            control={form.control}
            name="quantity_needed"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t.need('quantityNeeded')}</FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    type="number"
                    min="1"
                    onChange={(e) => field.onChange(Number(e.target.value))}
                    className="h-12"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Priority */}
          <FormField
            control={form.control}
            name="priority"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t.need('priority')}</FormLabel>
                <Select
                  onValueChange={field.onChange}
                  defaultValue={field.value}
                >
                  <FormControl>
                    <SelectTrigger className="h-12">
                      <SelectValue placeholder="Select priority" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="high">
                      {t.need('priorityLevels.high')}
                    </SelectItem>
                    <SelectItem value="medium">
                      {t.need('priorityLevels.medium')}
                    </SelectItem>
                    <SelectItem value="low">
                      {t.need('priorityLevels.low')}
                    </SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Status (only when editing) */}
          {need && (
            <FormField
              control={form.control}
              name="status"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t.need('status')}</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                  >
                    <FormControl>
                      <SelectTrigger className="h-12">
                        <SelectValue placeholder="Select status" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="active">
                        {t.need('statusTypes.active')}
                      </SelectItem>
                      <SelectItem value="fulfilled">
                        {t.need('statusTypes.fulfilled')}
                      </SelectItem>
                      <SelectItem value="closed">
                        {t.need('statusTypes.closed')}
                      </SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
          )}

          {/* Submit Button */}
          <div className="sticky bottom-0 bg-background pt-4 pb-2 border-t">
            <Button
              type="submit"
              className="w-full h-12"
              disabled={isSubmitting}
            >
              {isSubmitting
                ? t.common('loading')
                : need
                  ? t.common('save')
                  : t.common('submit')}
            </Button>
          </div>
        </form>
      </Form>
    </BottomSheet>
  )
}
