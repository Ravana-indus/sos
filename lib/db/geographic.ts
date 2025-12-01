import { createClient } from '@/lib/supabase/server'
import type { District, DSDivision, GSDivision } from '@/lib/types/database'

/**
 * Get all districts
 */
export async function getDistricts(): Promise<District[]> {
  const supabase = await createClient()
  
  const { data, error } = await supabase
    .from('districts')
    .select('*')
    .order('name_en')
  
  if (error) {
    console.error('Error fetching districts:', error)
    throw error
  }
  
  return data || []
}

/**
 * Get a single district by ID
 */
export async function getDistrictById(id: number): Promise<District | null> {
  const supabase = await createClient()
  
  const { data, error } = await supabase
    .from('districts')
    .select('*')
    .eq('id', id)
    .single()
  
  if (error) {
    console.error('Error fetching district:', error)
    return null
  }
  
  return data
}

/**
 * Get a district by code
 */
export async function getDistrictByCode(code: string): Promise<District | null> {
  const supabase = await createClient()
  
  const { data, error } = await supabase
    .from('districts')
    .select('*')
    .eq('code', code)
    .single()
  
  if (error) {
    console.error('Error fetching district:', error)
    return null
  }
  
  return data
}

/**
 * Get all DS divisions for a district
 */
export async function getDSDivisionsByDistrict(districtId: number): Promise<DSDivision[]> {
  const supabase = await createClient()
  
  const { data, error } = await supabase
    .from('ds_divisions')
    .select('*, district:districts(*)')
    .eq('district_id', districtId)
    .order('name_en')
  
  if (error) {
    console.error('Error fetching DS divisions:', error)
    throw error
  }
  
  return data || []
}

/**
 * Get a single DS division by ID
 */
export async function getDSDivisionById(id: number): Promise<DSDivision | null> {
  const supabase = await createClient()
  
  const { data, error } = await supabase
    .from('ds_divisions')
    .select('*, district:districts(*)')
    .eq('id', id)
    .single()
  
  if (error) {
    console.error('Error fetching DS division:', error)
    return null
  }
  
  return data
}

/**
 * Get a DS division by code
 */
export async function getDSDivisionByCode(code: string): Promise<DSDivision | null> {
  const supabase = await createClient()
  
  const { data, error } = await supabase
    .from('ds_divisions')
    .select('*, district:districts(*)')
    .eq('code', code)
    .single()
  
  if (error) {
    console.error('Error fetching DS division:', error)
    return null
  }
  
  return data
}

/**
 * Get all GS divisions for a DS division
 */
export async function getGSDivisionsByDSDivision(dsDivisionId: number): Promise<GSDivision[]> {
  const supabase = await createClient()
  
  const { data, error } = await supabase
    .from('gs_divisions')
    .select('*, ds_division:ds_divisions(*, district:districts(*))')
    .eq('ds_division_id', dsDivisionId)
    .order('name_en')
  
  if (error) {
    console.error('Error fetching GS divisions:', error)
    throw error
  }
  
  return data || []
}

/**
 * Get a single GS division by ID
 */
export async function getGSDivisionById(id: number): Promise<GSDivision | null> {
  const supabase = await createClient()
  
  const { data, error } = await supabase
    .from('gs_divisions')
    .select('*, ds_division:ds_divisions(*, district:districts(*))')
    .eq('id', id)
    .single()
  
  if (error) {
    console.error('Error fetching GS division:', error)
    return null
  }
  
  return data
}

/**
 * Get a GS division by code
 */
export async function getGSDivisionByCode(code: string): Promise<GSDivision | null> {
  const supabase = await createClient()
  
  const { data, error } = await supabase
    .from('gs_divisions')
    .select('*, ds_division:ds_divisions(*, district:districts(*))')
    .eq('code', code)
    .single()
  
  if (error) {
    console.error('Error fetching GS division:', error)
    return null
  }
  
  return data
}

/**
 * Get all GS divisions for a district (across all DS divisions)
 */
export async function getGSDivisionsByDistrict(districtId: number): Promise<GSDivision[]> {
  const supabase = await createClient()
  
  const { data, error } = await supabase
    .from('gs_divisions')
    .select('*, ds_division:ds_divisions!inner(*, district:districts!inner(*))')
    .eq('ds_division.district_id', districtId)
    .order('name_en')
  
  if (error) {
    console.error('Error fetching GS divisions:', error)
    throw error
  }
  
  return data || []
}
