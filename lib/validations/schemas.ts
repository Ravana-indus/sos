import { z } from 'zod'

/**
 * Donation submission schema
 */
export const donationSchema = z
  .object({
    gs_division_id: z.number().int().positive().optional(),
    collection_point_id: z.number().int().positive().optional(),
    donor_name: z.string().min(1, 'Donor name is required').max(200),
    donor_contact: z.string().min(1, 'Contact information is required').max(50),
    donor_organization: z.string().max(200).optional(),
    item_type: z.string().min(1, 'Item type is required').max(100),
    quantity: z.number().int().positive('Quantity must be positive'),
  })
  .refine((data) => data.gs_division_id || data.collection_point_id, {
    message: 'Either GS division or collection point must be specified',
    path: ['gs_division_id'],
  })

/**
 * Request submission schema
 */
export const requestSchema = z.object({
  gs_division_id: z.number().int().positive('GS division is required'),
  display_name: z.string().min(1, 'Name is required').max(200),
  phone: z.string().max(50).optional(),
  address: z.string().min(1, 'Address is required').max(500),
  situation_description: z.string().min(1, 'Situation description is required').max(2000),
  items_needed: z.record(z.string(), z.number().int().positive()),
})

/**
 * Need creation schema
 */
export const needSchema = z
  .object({
    gs_division_id: z.number().int().positive().optional(),
    ds_division_id: z.number().int().positive().optional(),
    item_type: z.string().min(1, 'Item type is required').max(100),
    quantity_needed: z.number().int().positive('Quantity must be positive'),
    priority: z.enum(['high', 'medium', 'low']),
  })
  .refine((data) => data.gs_division_id || data.ds_division_id, {
    message: 'Either GS division or DS division must be specified',
    path: ['gs_division_id'],
  })

/**
 * Collection point creation schema
 */
export const collectionPointSchema = z.object({
  name: z.string().min(1, 'Name is required').max(200),
  address: z.string().min(1, 'Address is required').max(500),
  contact_info: z.string().min(1, 'Contact information is required').max(200),
  operating_hours: z.string().min(1, 'Operating hours are required').max(200),
  latitude: z.number().optional(),
  longitude: z.number().optional(),
})

/**
 * Dispatch creation schema
 */
export const dispatchSchema = z.object({
  collection_point_id: z.number().int().positive('Collection point is required'),
  gs_division_id: z.number().int().positive('GS division is required'),
  item_type: z.string().min(1, 'Item type is required').max(100),
  quantity: z.number().int().positive('Quantity must be positive'),
})

/**
 * Stock update schema
 */
export const stockUpdateSchema = z.object({
  collection_point_id: z.number().int().positive('Collection point is required'),
  item_type: z.string().min(1, 'Item type is required').max(100),
  quantity: z.number().int().min(0, 'Quantity cannot be negative'),
})

/**
 * Request status update schema
 */
export const requestStatusSchema = z.object({
  status: z.enum(['pending', 'in-progress', 'fulfilled', 'closed']),
  closure_reason: z.string().optional(),
}).refine(
  (data) => {
    if (data.status === 'closed') {
      return data.closure_reason && data.closure_reason.trim().length > 0
    }
    return true
  },
  {
    message: 'Closure reason is required when closing a request',
    path: ['closure_reason'],
  }
)

/**
 * Donation verification schema
 */
export const donationVerificationSchema = z.object({
  status: z.enum(['approved', 'rejected']),
  rejection_reason: z.string().optional(),
}).refine(
  (data) => {
    if (data.status === 'rejected') {
      return data.rejection_reason && data.rejection_reason.trim().length > 0
    }
    return true
  },
  {
    message: 'Rejection reason is required when rejecting a donation',
    path: ['rejection_reason'],
  }
)

/**
 * Coordinator creation schema
 */
export const coordinatorSchema = z.object({
  email: z.string().email('Invalid email address'),
  name: z.string().min(1, 'Name is required').max(200),
  role: z.enum(['coordinator', 'super_admin']),
  password: z.string().min(8, 'Password must be at least 8 characters').optional(),
})

/**
 * Coordinator area assignment schema
 */
export const coordinatorAreaSchema = z.object({
  user_id: z.string().uuid('Invalid user ID'),
  district_id: z.number().int().positive().optional(),
  ds_division_id: z.number().int().positive().optional(),
  gs_division_id: z.number().int().positive().optional(),
}).refine(
  (data) => data.district_id || data.ds_division_id || data.gs_division_id,
  {
    message: 'At least one geographic area must be assigned',
    path: ['district_id'],
  }
)

/**
 * Request note schema
 */
export const requestNoteSchema = z.object({
  request_id: z.number().int().positive('Request ID is required'),
  note: z.string().min(1, 'Note cannot be empty').max(1000),
})

/**
 * Dispatch status update schema
 */
export const dispatchStatusSchema = z.object({
  status: z.enum(['in-transit', 'delivered']),
})

/**
 * Need update schema
 */
export const needUpdateSchema = z.object({
  item_type: z.string().min(1, 'Item type is required').max(100).optional(),
  quantity_needed: z.number().int().positive('Quantity must be positive').optional(),
  priority: z.enum(['high', 'medium', 'low']).optional(),
  status: z.enum(['active', 'fulfilled', 'closed']).optional(),
}).refine(
  (data) => Object.keys(data).length > 0,
  {
    message: 'At least one field must be provided for update',
  }
)

/**
 * Collection point update schema
 */
export const collectionPointUpdateSchema = z.object({
  name: z.string().min(1, 'Name is required').max(200).optional(),
  address: z.string().min(1, 'Address is required').max(500).optional(),
  contact_info: z.string().min(1, 'Contact information is required').max(200).optional(),
  operating_hours: z.string().min(1, 'Operating hours are required').max(200).optional(),
  latitude: z.number().optional(),
  longitude: z.number().optional(),
  is_active: z.boolean().optional(),
}).refine(
  (data) => Object.keys(data).length > 0,
  {
    message: 'At least one field must be provided for update',
  }
)

/**
 * Pagination schema
 */
export const paginationSchema = z.object({
  page: z.number().int().positive().default(1),
  limit: z.number().int().positive().max(100).default(20),
})

/**
 * Date range schema
 */
export const dateRangeSchema = z.object({
  start_date: z.string().datetime().optional(),
  end_date: z.string().datetime().optional(),
}).refine(
  (data) => {
    if (data.start_date && data.end_date) {
      return new Date(data.start_date) <= new Date(data.end_date)
    }
    return true
  },
  {
    message: 'Start date must be before or equal to end date',
    path: ['start_date'],
  }
)
