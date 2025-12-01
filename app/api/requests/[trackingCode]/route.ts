import { NextRequest, NextResponse } from 'next/server'
import { getRequestByTrackingCode } from '@/lib/db/requests'

/**
 * GET /api/requests/[trackingCode]
 * Retrieve request status by tracking code
 */
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ trackingCode: string }> }
) {
  try {
    const { trackingCode } = await params
    
    if (!trackingCode) {
      return NextResponse.json(
        {
          success: false,
          error: 'Tracking code is required',
        },
        { status: 400 }
      )
    }
    
    // Get request by tracking code
    const helpRequest = await getRequestByTrackingCode(trackingCode)
    
    if (!helpRequest) {
      return NextResponse.json(
        {
          success: false,
          error: 'Request not found',
          message: 'No request found with this tracking code',
        },
        { status: 404 }
      )
    }
    
    return NextResponse.json(
      {
        success: true,
        data: helpRequest,
      },
      { status: 200 }
    )
  } catch (error) {
    console.error('Error fetching request:', error)
    
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to fetch request',
        message: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    )
  }
}
