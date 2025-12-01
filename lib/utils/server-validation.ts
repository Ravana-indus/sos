/**
 * Server-side validation utilities
 * Provides validation middleware for API routes
 */

import { NextRequest, NextResponse } from 'next/server'
import { ZodSchema } from 'zod'
import { 
  formatErrorResponse, 
  getErrorStatusCode, 
  logError,
  AppError,
  ErrorType
} from './error-handling'

/**
 * Validate request body with Zod schema
 */
export async function validateRequestBody<T>(
  request: NextRequest,
  schema: ZodSchema<T>
): Promise<T> {
  try {
    const body = await request.json()
    return schema.parse(body)
  } catch (error) {
    logError(error, {
      component: 'ServerValidation',
      action: 'validateRequestBody',
    })
    throw error
  }
}

/**
 * Validate query parameters with Zod schema
 */
export function validateQueryParams<T>(
  request: NextRequest,
  schema: ZodSchema<T>
): T {
  try {
    const { searchParams } = new URL(request.url)
    const params: Record<string, any> = {}
    
    searchParams.forEach((value, key) => {
      // Try to parse as JSON for complex types
      try {
        params[key] = JSON.parse(value)
      } catch {
        params[key] = value
      }
    })
    
    return schema.parse(params)
  } catch (error) {
    logError(error, {
      component: 'ServerValidation',
      action: 'validateQueryParams',
    })
    throw error
  }
}

/**
 * Validate form data with Zod schema
 */
export async function validateFormData<T>(
  request: NextRequest,
  schema: ZodSchema<T>
): Promise<T> {
  try {
    const formData = await request.formData()
    const data: Record<string, any> = {}
    
    formData.forEach((value, key) => {
      // Handle file uploads
      if (value instanceof File) {
        data[key] = value
      } else {
        // Try to parse as JSON for complex types
        try {
          data[key] = JSON.parse(value as string)
        } catch {
          data[key] = value
        }
      }
    })
    
    return schema.parse(data)
  } catch (error) {
    logError(error, {
      component: 'ServerValidation',
      action: 'validateFormData',
    })
    throw error
  }
}

/**
 * Create validation middleware
 */
export function withValidation<T>(
  schema: ZodSchema<T>,
  handler: (request: NextRequest, validatedData: T, ...args: any[]) => Promise<NextResponse>
) {
  return async (request: NextRequest, ...args: any[]): Promise<NextResponse> => {
    try {
      const validatedData = await validateRequestBody(request, schema)
      return handler(request, validatedData, ...args)
    } catch (error) {
      const errorResponse = formatErrorResponse(error)
      const statusCode = getErrorStatusCode(error)
      return NextResponse.json(errorResponse, { status: statusCode })
    }
  }
}

/**
 * Sanitize input to prevent XSS
 */
export function sanitizeInput(input: string): string {
  return input
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;')
    .replace(/\//g, '&#x2F;')
}

/**
 * Sanitize object recursively
 */
export function sanitizeObject<T extends Record<string, any>>(obj: T): T {
  const sanitized: any = {}
  
  for (const [key, value] of Object.entries(obj)) {
    if (typeof value === 'string') {
      sanitized[key] = sanitizeInput(value)
    } else if (Array.isArray(value)) {
      sanitized[key] = value.map(item =>
        typeof item === 'string' ? sanitizeInput(item) :
        typeof item === 'object' && item !== null ? sanitizeObject(item) :
        item
      )
    } else if (typeof value === 'object' && value !== null) {
      sanitized[key] = sanitizeObject(value)
    } else {
      sanitized[key] = value
    }
  }
  
  return sanitized as T
}

/**
 * Validate authentication token
 */
export function validateAuthToken(request: NextRequest): string {
  const authHeader = request.headers.get('authorization')
  
  if (!authHeader) {
    throw new AppError(
      'Authentication required',
      ErrorType.AUTHENTICATION,
      401
    )
  }
  
  const [type, token] = authHeader.split(' ')
  
  if (type !== 'Bearer' || !token) {
    throw new AppError(
      'Invalid authentication token',
      ErrorType.AUTHENTICATION,
      401
    )
  }
  
  return token
}

/**
 * Validate required headers
 */
export function validateRequiredHeaders(
  request: NextRequest,
  requiredHeaders: string[]
): void {
  const missing = requiredHeaders.filter(
    header => !request.headers.get(header)
  )
  
  if (missing.length > 0) {
    throw new AppError(
      `Missing required headers: ${missing.join(', ')}`,
      ErrorType.VALIDATION,
      400,
      { missingHeaders: missing }
    )
  }
}

/**
 * Validate content type
 */
export function validateContentType(
  request: NextRequest,
  expectedType: string
): void {
  const contentType = request.headers.get('content-type')
  
  if (!contentType || !contentType.includes(expectedType)) {
    throw new AppError(
      `Invalid content type. Expected ${expectedType}`,
      ErrorType.VALIDATION,
      400,
      { expectedType, actualType: contentType }
    )
  }
}

/**
 * Rate limiting check
 */
const rateLimitMap = new Map<string, { count: number; resetAt: number }>()

export function checkRateLimit(
  identifier: string,
  maxRequests: number,
  windowMs: number
): void {
  const now = Date.now()
  const record = rateLimitMap.get(identifier)
  
  if (!record || now > record.resetAt) {
    // Create new record
    rateLimitMap.set(identifier, {
      count: 1,
      resetAt: now + windowMs,
    })
    return
  }
  
  if (record.count >= maxRequests) {
    throw new AppError(
      'Too many requests. Please try again later.',
      ErrorType.RATE_LIMIT,
      429,
      {
        retryAfter: Math.ceil((record.resetAt - now) / 1000),
      }
    )
  }
  
  record.count++
}
