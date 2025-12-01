import { NextRequest, NextResponse } from 'next/server'
import { getGSDivisionsByDSDivision } from '@/lib/db/geographic'

/**
 * GET /api/geographic/gs-divisions
 * Get GS divisions by DS division ID
 */
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const dsDivisionId = searchParams.get('ds_division_id')
    
    if (!dsDivisionId) {
      return NextResponse.json(
        {
          success: false,
          error: 'DS Division ID is required',
        },
        { status: 400 }
      )
    }
    
    const gsDivisions = await getGSDivisionsByDSDivision(parseInt(dsDivisionId))
    
    return NextResponse.json(
      {
        success: true,
        data: gsDivisions,
      },
      { status: 200 }
    )
  } catch (error) {
    console.error('Error fetching GS divisions:', error)
    
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to fetch GS divisions',
        message: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    )
  }
}
