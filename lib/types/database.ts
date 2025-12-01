// Database types for the flood relief platform

export interface District {
  id: number
  name_en: string
  name_si: string
  name_ta: string
  code: string
  created_at: string
}

export interface DSDivision {
  id: number
  district_id: number
  name_en: string
  name_si: string
  name_ta: string
  code: string
  created_at: string
  district?: District
}

export interface GSDivision {
  id: number
  ds_division_id: number
  name_en: string
  name_si: string
  name_ta: string
  code: string
  created_at: string
  ds_division?: DSDivision
}

export interface Need {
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
  gs_division?: GSDivision
  ds_division?: DSDivision
}

export interface Donation {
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
  gs_division?: GSDivision
  collection_point?: CollectionPoint
}

export interface Request {
  id: number
  gs_division_id: number
  tracking_code: string
  display_name: string
  phone?: string
  address: string
  situation_description: string
  items_needed: Record<string, number>
  status: 'pending' | 'in-progress' | 'fulfilled' | 'closed'
  closure_reason?: string
  assigned_to?: string
  created_at: string
  updated_at: string
  gs_division?: GSDivision
}

export interface CollectionPoint {
  id: number
  name: string
  address: string
  contact_info: string
  operating_hours: string
  latitude?: number
  longitude?: number
  is_active: boolean
  created_by: string
  created_at: string
  updated_at: string
}

export interface CollectionPointStock {
  id: number
  collection_point_id: number
  item_type: string
  quantity: number
  updated_at: string
  collection_point?: CollectionPoint
}

export interface Dispatch {
  id: number
  collection_point_id: number
  gs_division_id: number
  item_type: string
  quantity: number
  status: 'in-transit' | 'delivered'
  created_by: string
  delivered_by?: string
  created_at: string
  delivered_at?: string
  collection_point?: CollectionPoint
  gs_division?: GSDivision
}

export interface CoordinatorArea {
  id: number
  user_id: string
  district_id?: number
  ds_division_id?: number
  gs_division_id?: number
  created_at: string
}

export interface AuditLog {
  id: number
  user_id: string
  action: string
  table_name: string
  record_id: number
  old_values?: Record<string, unknown>
  new_values?: Record<string, unknown>
  created_at: string
}

// Pagination types
export interface PaginationParams {
  page?: number
  pageSize?: number
}

export interface PaginatedResponse<T> {
  data: T[]
  count: number
  page: number
  pageSize: number
  totalPages: number
}

// Filter types
export interface NeedFilters {
  gs_division_id?: number
  ds_division_id?: number
  district_id?: number
  status?: Need['status']
  priority?: Need['priority']
  item_type?: string
}

export interface DonationFilters {
  gs_division_id?: number
  collection_point_id?: number
  district_id?: number
  status?: Donation['status']
  item_type?: string
}

export interface RequestFilters {
  gs_division_id?: number
  ds_division_id?: number
  district_id?: number
  status?: Request['status']
  assigned_to?: string
}

export interface DispatchFilters {
  collection_point_id?: number
  gs_division_id?: number
  status?: Dispatch['status']
}
