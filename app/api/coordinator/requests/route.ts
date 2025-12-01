import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/route'
import { getRequests, getRequestsStats } from '@/lib/db/requests'
import type { RequestFilters } from '@/lib/types/database'

/**
 * GET /api/coordinator/requests
 * Get requests for coordinator's assigned areas
 */
export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient()
    
    // Check authentication
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()
    
    if (authError || !user) {
      return NextResponse.json(
        {
          success: false,
          error: 'Unauthorized',
          message: 'Authentication required',
        },
        { status: 401 }
      )
    }
    
    // Get query parameters
    const searchParams = request.nextUrl.searchParams
    const page = parseInt(searchParams.get('page') || '1')
    const pageSize = parseInt(searchParams.get('pageSize') || '50')
    const status = searchParams.get('status') as RequestFilters['status'] | null
    const gs_division_id = searchParams.get('gs_division_id')
    const ds_division_id = searchParams.get('ds_division_id')
    const district_id = searchParams.get('district_id')
    const assigned_to = searchParams.get('assigned_to')
    const stats = searchParams.get('stats') === 'true'
    
    // Build filters
    const filters: RequestFilters = {}
    if (status) filters.status = status
    if (gs_division_id) filters.gs_division_id = parseInt(gs_division_id)
    if (ds_division_id) filters.ds_division_id = parseInt(ds_division_id)
    if (district_id) filters.district_id = parseInt(district_id)
    if (assigned_to) filters.assigned_to = assigned_to
    
    // If stats requested, return statistics
    if (stats) {
      const statistics = await getRequestsStats(filters)
      return NextResponse.json({
        success: true,
        data: statistics,
      })
    }
    
    // Get requests with pagination
    const result = await getRequests(filters, { page, pageSize })
    
    return NextResponse.json({
      success: true,
      ...result,
    })
  } catch (error) {
    console.error('Error fetching requests:', error)
    
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to fetch requests',
        message: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    )
  }
}
