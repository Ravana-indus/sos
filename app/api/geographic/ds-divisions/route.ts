import { NextRequest, NextResponse } from 'next/server'
import { getDSDivisionsByDistrict } from '@/lib/db/geographic'

/**
 * GET /api/geographic/ds-divisions
 * Get DS divisions by district ID
 */
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const districtId = searchParams.get('district_id')
    
    if (!districtId) {
      return NextResponse.json(
        {
          success: false,
          error: 'District ID is required',
        },
        { status: 400 }
      )
    }
    
    const dsDivisions = await getDSDivisionsByDistrict(parseInt(districtId))
    
    return NextResponse.json(
      {
        success: true,
        data: dsDivisions,
      },
      { status: 200 }
    )
  } catch (error) {
    console.error('Error fetching DS divisions:', error)
    
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to fetch DS divisions',
        message: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    )
  }
}
