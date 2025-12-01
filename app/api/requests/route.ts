import { NextRequest, NextResponse } from 'next/server'
import { createRequest } from '@/lib/db/requests'
import { requestSchema } from '@/lib/validations/schemas'
import { 
  formatErrorResponse, 
  getErrorStatusCode, 
  logError 
} from '@/lib/utils/error-handling'

/**
 * POST /api/requests
 * Accept help requests without authentication
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    
    // Validate input
    const validatedData = requestSchema.parse(body)
    
    // Create request with generated tracking code and status "pending"
    const helpRequest = await createRequest({
      gs_division_id: validatedData.gs_division_id,
      display_name: validatedData.display_name,
      phone: validatedData.phone,
      address: validatedData.address,
      situation_description: validatedData.situation_description,
      items_needed: validatedData.items_needed,
    })
    
    return NextResponse.json(
      {
        success: true,
        data: helpRequest,
        tracking_code: helpRequest.tracking_code,
        message: 'Request submitted successfully',
      },
      { status: 201 }
    )
  } catch (error) {
    // Log error with context
    logError(error, {
      component: 'RequestsAPI',
      action: 'POST',
      metadata: { endpoint: '/api/requests' }
    })
    
    // Format error response
    const errorResponse = formatErrorResponse(error)
    const statusCode = getErrorStatusCode(error)
    
    return NextResponse.json(errorResponse, { status: statusCode })
  }
}
