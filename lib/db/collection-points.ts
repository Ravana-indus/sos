import { createClient } from '@/lib/supabase/server'
import type { CollectionPoint, CollectionPointStock, PaginatedResponse, PaginationParams } from '@/lib/types/database'

/**
 * Get all collection points with optional pagination
 */
export async function getCollectionPoints(
  pagination?: PaginationParams
): Promise<PaginatedResponse<CollectionPoint>> {
  const supabase = await createClient()
  
  let query = supabase
    .from('collection_points')
    .select('*', { count: 'exact' })
    .order('name')
  
  // Apply pagination
  const page = pagination?.page || 1
  const pageSize = pagination?.pageSize || 50
  const from = (page - 1) * pageSize
  const to = from + pageSize - 1
  
  query = query.range(from, to)
  
  const { data, error, count } = await query
  
  if (error) {
    console.error('Error fetching collection points:', error)
    throw error
  }
  
  return {
    data: data || [],
    count: count || 0,
    page,
    pageSize,
    totalPages: Math.ceil((count || 0) / pageSize),
  }
}

/**
 * Get active collection points only
 */
export async function getActiveCollectionPoints(): Promise<CollectionPoint[]> {
  const supabase = await createClient()
  
  const { data, error } = await supabase
    .from('collection_points')
    .select('*')
    .eq('is_active', true)
    .order('name')
  
  if (error) {
    console.error('Error fetching active collection points:', error)
    throw error
  }
  
  return data || []
}

/**
 * Get a single collection point by ID
 */
export async function getCollectionPointById(id: number): Promise<CollectionPoint | null> {
  const supabase = await createClient()
  
  const { data, error } = await supabase
    .from('collection_points')
    .select('*')
    .eq('id', id)
    .single()
  
  if (error) {
    console.error('Error fetching collection point:', error)
    return null
  }
  
  return data
}

/**
 * Create a new collection point (requires authentication)
 */
export async function createCollectionPoint(
  collectionPoint: Omit<CollectionPoint, 'id' | 'created_at' | 'updated_at'>
): Promise<CollectionPoint> {
  const supabase = await createClient()
  
  const { data, error } = await supabase
    .from('collection_points')
    .insert(collectionPoint)
    .select()
    .single()
  
  if (error) {
    console.error('Error creating collection point:', error)
    throw error
  }
  
  return data
}

/**
 * Update a collection point (requires authentication)
 */
export async function updateCollectionPoint(
  id: number,
  updates: Partial<Omit<CollectionPoint, 'id' | 'created_at' | 'created_by'>>
): Promise<CollectionPoint> {
  const supabase = await createClient()
  
  const { data, error } = await supabase
    .from('collection_points')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select()
    .single()
  
  if (error) {
    console.error('Error updating collection point:', error)
    throw error
  }
  
  return data
}

/**
 * Activate or deactivate a collection point
 */
export async function setCollectionPointActive(
  id: number,
  isActive: boolean
): Promise<CollectionPoint> {
  return updateCollectionPoint(id, { is_active: isActive })
}

/**
 * Get stock for a collection point
 */
export async function getCollectionPointStock(
  collectionPointId: number
): Promise<CollectionPointStock[]> {
  const supabase = await createClient()
  
  const { data, error } = await supabase
    .from('collection_point_stock')
    .select('*, collection_point:collection_points(*)')
    .eq('collection_point_id', collectionPointId)
    .order('item_type')
  
  if (error) {
    console.error('Error fetching collection point stock:', error)
    throw error
  }
  
  return data || []
}

/**
 * Get stock for a specific item at a collection point
 */
export async function getCollectionPointStockByItem(
  collectionPointId: number,
  itemType: string
): Promise<CollectionPointStock | null> {
  const supabase = await createClient()
  
  const { data, error } = await supabase
    .from('collection_point_stock')
    .select('*, collection_point:collection_points(*)')
    .eq('collection_point_id', collectionPointId)
    .eq('item_type', itemType)
    .single()
  
  if (error) {
    // If no stock record exists, return null (not an error)
    if (error.code === 'PGRST116') {
      return null
    }
    console.error('Error fetching collection point stock:', error)
    throw error
  }
  
  return data
}

/**
 * Update stock for a collection point
 */
export async function updateCollectionPointStock(
  collectionPointId: number,
  itemType: string,
  quantity: number
): Promise<CollectionPointStock> {
  const supabase = await createClient()
  
  // Check if stock record exists
  const existing = await getCollectionPointStockByItem(collectionPointId, itemType)
  
  if (existing) {
    // Update existing record
    const { data, error } = await supabase
      .from('collection_point_stock')
      .update({ quantity, updated_at: new Date().toISOString() })
      .eq('id', existing.id)
      .select('*, collection_point:collection_points(*)')
      .single()
    
    if (error) {
      console.error('Error updating collection point stock:', error)
      throw error
    }
    
    return data
  } else {
    // Create new record
    const { data, error } = await supabase
      .from('collection_point_stock')
      .insert({
        collection_point_id: collectionPointId,
        item_type: itemType,
        quantity,
      })
      .select('*, collection_point:collection_points(*)')
      .single()
    
    if (error) {
      console.error('Error creating collection point stock:', error)
      throw error
    }
    
    return data
  }
}

/**
 * Adjust stock quantity (add or subtract)
 */
export async function adjustCollectionPointStock(
  collectionPointId: number,
  itemType: string,
  adjustment: number
): Promise<CollectionPointStock> {
  const existing = await getCollectionPointStockByItem(collectionPointId, itemType)
  const currentQuantity = existing?.quantity || 0
  const newQuantity = currentQuantity + adjustment
  
  if (newQuantity < 0) {
    throw new Error('Stock quantity cannot be negative')
  }
  
  return updateCollectionPointStock(collectionPointId, itemType, newQuantity)
}
