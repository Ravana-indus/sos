import { NextRequest, NextResponse } from 'next/server'
import { createDonation } from '@/lib/db/donations'
import { donationSchema } from '@/lib/validations/schemas'
import { 
  formatErrorResponse, 
  getErrorStatusCode, 
  logError 
} from '@/lib/utils/error-handling'

/**
 * POST /api/donations
 * Accept donation submissions without authentication
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    
    // Validate input
    const validatedData = donationSchema.parse(body)
    
    // Create donation with status "pledged"
    const donation = await createDonation({
      gs_division_id: validatedData.gs_division_id,
      collection_point_id: validatedData.collection_point_id,
      donor_name: validatedData.donor_name,
      donor_contact: validatedData.donor_contact,
      donor_organization: validatedData.donor_organization,
      item_type: validatedData.item_type,
      quantity: validatedData.quantity,
    })
    
    return NextResponse.json(
      {
        success: true,
        data: donation,
        message: 'Donation submitted successfully',
      },
      { status: 201 }
    )
  } catch (error) {
    // Log error with context
    logError(error, {
      component: 'DonationsAPI',
      action: 'POST',
      metadata: { endpoint: '/api/donations' }
    })
    
    // Format error response
    const errorResponse = formatErrorResponse(error)
    const statusCode = getErrorStatusCode(error)
    
    return NextResponse.json(errorResponse, { status: statusCode })
  }
}
