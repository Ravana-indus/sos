import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { updateDeliveryProof } from '@/lib/db/donations'
import { 
  validateFile
} from '@/lib/utils/file-upload-handler'
import { 
  AppError, 
  ErrorType, 
  formatErrorResponse, 
  getErrorStatusCode, 
  logError 
} from '@/lib/utils/error-handling'

/**
 * POST /api/delivery-proof
 * Handle delivery proof file uploads
 */
export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const file = formData.get('file') as File
    const donationId = formData.get('donation_id') as string
    
    if (!file) {
      throw new AppError(
        'File is required',
        ErrorType.VALIDATION,
        400
      )
    }
    
    if (!donationId) {
      throw new AppError(
        'Donation ID is required',
        ErrorType.VALIDATION,
        400
      )
    }
    
    // Validate file using centralized validation
    validateFile(file, {
      maxSize: 10 * 1024 * 1024, // 10MB
      allowedTypes: ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'application/pdf'],
      allowedExtensions: ['.jpg', '.jpeg', '.png', '.webp', '.pdf'],
    })
    
    // Upload file to Supabase Storage
    const supabase = await createClient()
    const fileExt = file.name.split('.').pop()
    const fileName = `${donationId}-${Date.now()}.${fileExt}`
    const filePath = `delivery-proofs/${fileName}`
    
    const arrayBuffer = await file.arrayBuffer()
    const buffer = Buffer.from(arrayBuffer)
    
    const { error: uploadError } = await supabase.storage
      .from('delivery-proofs')
      .upload(filePath, buffer, {
        contentType: file.type,
        upsert: false,
      })
    
    if (uploadError) {
      throw new AppError(
        `Failed to upload file: ${uploadError.message}`,
        ErrorType.FILE_UPLOAD,
        500,
        { uploadError }
      )
    }
    
    // Get public URL for the uploaded file
    const { data: urlData } = supabase.storage
      .from('delivery-proofs')
      .getPublicUrl(filePath)
    
    const publicUrl = urlData.publicUrl
    
    // Update donation with delivery proof URL and set status to "delivered"
    const donation = await updateDeliveryProof(parseInt(donationId), publicUrl)
    
    return NextResponse.json(
      {
        success: true,
        data: {
          donation,
          file_url: publicUrl,
        },
        message: 'Delivery proof uploaded successfully',
      },
      { status: 200 }
    )
  } catch (error) {
    // Log error with context
    logError(error, {
      component: 'DeliveryProofAPI',
      action: 'POST',
      metadata: { endpoint: '/api/delivery-proof' }
    })
    
    // Format error response
    const errorResponse = formatErrorResponse(error)
    const statusCode = getErrorStatusCode(error)
    
    return NextResponse.json(errorResponse, { status: statusCode })
  }
}
