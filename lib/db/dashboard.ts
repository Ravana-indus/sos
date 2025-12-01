import { createClient } from '@/lib/supabase/server'

/**
 * Get national dashboard statistics
 */
export async function getNationalStats() {
  const supabase = await createClient()
  
  // Get counts for all entities
  const [needsResult, donationsResult, requestsResult, collectionPointsResult] = await Promise.all([
    supabase.from('needs').select('*', { count: 'exact', head: true }),
    supabase.from('donations').select('*', { count: 'exact', head: true }),
    supabase.from('requests').select('*', { count: 'exact', head: true }),
    supabase.from('collection_points').select('*', { count: 'exact', head: true }).eq('is_active', true),
  ])
  
  return {
    totalNeeds: needsResult.count || 0,
    totalDonations: donationsResult.count || 0,
    totalRequests: requestsResult.count || 0,
    activeCollectionPoints: collectionPointsResult.count || 0,
  }
}

/**
 * Get district-level statistics
 */
export async function getDistrictStats(districtId: number) {
  const supabase = await createClient()
  
  // Get all DS divisions for this district
  const { data: dsDivisions } = await supabase
    .from('ds_divisions')
    .select('id')
    .eq('district_id', districtId)
  
  const dsDivisionIds = dsDivisions?.map(ds => ds.id) || []
  
  // Get all GS divisions for these DS divisions
  const { data: gsDivisions } = await supabase
    .from('gs_divisions')
    .select('id')
    .in('ds_division_id', dsDivisionIds)
  
  const gsDivisionIds = gsDivisions?.map(gs => gs.id) || []
  
  // Get counts for entities in this district
  const [needsResult, donationsResult, requestsResult] = await Promise.all([
    supabase
      .from('needs')
      .select('*', { count: 'exact', head: true })
      .or(`ds_division_id.in.(${dsDivisionIds.join(',')}),gs_division_id.in.(${gsDivisionIds.join(',')})`),
    supabase
      .from('donations')
      .select('*', { count: 'exact', head: true })
      .in('gs_division_id', gsDivisionIds),
    supabase
      .from('requests')
      .select('*', { count: 'exact', head: true })
      .in('gs_division_id', gsDivisionIds),
  ])
  
  return {
    totalNeeds: needsResult.count || 0,
    totalDonations: donationsResult.count || 0,
    totalRequests: requestsResult.count || 0,
    dsDivisionsCount: dsDivisions?.length || 0,
    gsDivisionsCount: gsDivisions?.length || 0,
  }
}

/**
 * Get DS division-level statistics
 */
export async function getDSDivisionStats(dsDivisionId: number) {
  const supabase = await createClient()
  
  // Get all GS divisions for this DS division
  const { data: gsDivisions } = await supabase
    .from('gs_divisions')
    .select('id')
    .eq('ds_division_id', dsDivisionId)
  
  const gsDivisionIds = gsDivisions?.map(gs => gs.id) || []
  
  // Get counts for entities in this DS division
  const [needsResult, donationsResult, requestsResult] = await Promise.all([
    supabase
      .from('needs')
      .select('*', { count: 'exact', head: true })
      .or(`ds_division_id.eq.${dsDivisionId},gs_division_id.in.(${gsDivisionIds.join(',')})`),
    supabase
      .from('donations')
      .select('*', { count: 'exact', head: true })
      .in('gs_division_id', gsDivisionIds),
    supabase
      .from('requests')
      .select('*', { count: 'exact', head: true })
      .in('gs_division_id', gsDivisionIds),
  ])
  
  return {
    totalNeeds: needsResult.count || 0,
    totalDonations: donationsResult.count || 0,
    totalRequests: requestsResult.count || 0,
    gsDivisionsCount: gsDivisions?.length || 0,
  }
}

/**
 * Get GS division-level statistics
 */
export async function getGSDivisionStats(gsDivisionId: number) {
  const supabase = await createClient()
  
  // Get counts for entities in this GS division
  const [needsResult, donationsResult, requestsResult, collectionPointsResult, dispatchesResult] = await Promise.all([
    supabase
      .from('needs')
      .select('*', { count: 'exact', head: true })
      .eq('gs_division_id', gsDivisionId),
    supabase
      .from('donations')
      .select('*', { count: 'exact', head: true })
      .eq('gs_division_id', gsDivisionId),
    supabase
      .from('requests')
      .select('*', { count: 'exact', head: true })
      .eq('gs_division_id', gsDivisionId),
    supabase
      .from('collection_points')
      .select('*', { count: 'exact', head: true })
      .eq('is_active', true),
    supabase
      .from('dispatches')
      .select('*', { count: 'exact', head: true })
      .eq('gs_division_id', gsDivisionId),
  ])
  
  return {
    totalNeeds: needsResult.count || 0,
    totalDonations: donationsResult.count || 0,
    totalRequests: requestsResult.count || 0,
    activeCollectionPoints: collectionPointsResult.count || 0,
    totalDispatches: dispatchesResult.count || 0,
  }
}
