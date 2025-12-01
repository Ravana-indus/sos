/**
 * File upload error handling and validation
 */

import { AppError, ErrorType } from './error-handling'

/**
 * File validation options
 */
export interface FileValidationOptions {
  maxSize?: number // in bytes
  allowedTypes?: string[]
  allowedExtensions?: string[]
}

/**
 * Default file validation options
 */
const DEFAULT_OPTIONS: FileValidationOptions = {
  maxSize: 10 * 1024 * 1024, // 10MB
  allowedTypes: ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'],
  allowedExtensions: ['.jpg', '.jpeg', '.png', '.webp', '.pdf'],
}

/**
 * Validate file before upload
 */
export function validateFile(
  file: File,
  options: FileValidationOptions = {}
): void {
  const opts = { ...DEFAULT_OPTIONS, ...options }
  
  // Check file size
  if (opts.maxSize && file.size > opts.maxSize) {
    throw new AppError(
      `File size exceeds maximum allowed size of ${formatFileSize(opts.maxSize)}`,
      ErrorType.FILE_UPLOAD,
      400,
      { maxSize: opts.maxSize, actualSize: file.size }
    )
  }
  
  // Check file type
  if (opts.allowedTypes && !opts.allowedTypes.includes(file.type)) {
    throw new AppError(
      `File type "${file.type}" is not allowed. Allowed types: ${opts.allowedTypes.join(', ')}`,
      ErrorType.FILE_UPLOAD,
      400,
      { allowedTypes: opts.allowedTypes, actualType: file.type }
    )
  }
  
  // Check file extension
  if (opts.allowedExtensions) {
    const extension = getFileExtension(file.name)
    if (!opts.allowedExtensions.includes(extension)) {
      throw new AppError(
        `File extension "${extension}" is not allowed. Allowed extensions: ${opts.allowedExtensions.join(', ')}`,
        ErrorType.FILE_UPLOAD,
        400,
        { allowedExtensions: opts.allowedExtensions, actualExtension: extension }
      )
    }
  }
}

/**
 * Get file extension from filename
 */
function getFileExtension(filename: string): string {
  const lastDot = filename.lastIndexOf('.')
  return lastDot === -1 ? '' : filename.slice(lastDot).toLowerCase()
}

/**
 * Format file size for display
 */
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes'
  
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  
  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i]
}

/**
 * Upload file with progress tracking and error handling
 */
export async function uploadFileWithProgress(
  file: File,
  uploadFn: (file: File, onProgress: (progress: number) => void) => Promise<string>,
  onProgress?: (progress: number) => void,
  validationOptions?: FileValidationOptions
): Promise<string> {
  try {
    // Validate file
    validateFile(file, validationOptions)
    
    // Upload with progress tracking
    const url = await uploadFn(file, (progress) => {
      onProgress?.(progress)
    })
    
    return url
  } catch (error) {
    // Handle upload errors
    if (error instanceof AppError) {
      throw error
    }
    
    if (error instanceof Error) {
      // Network errors
      if (error.message.includes('network') || error.message.includes('fetch')) {
        throw new AppError(
          'Network error during upload. Please check your connection and try again.',
          ErrorType.NETWORK,
          0
        )
      }
      
      // Generic upload error
      throw new AppError(
        `Upload failed: ${error.message}`,
        ErrorType.FILE_UPLOAD,
        500
      )
    }
    
    throw new AppError(
      'Upload failed. Please try again.',
      ErrorType.FILE_UPLOAD,
      500
    )
  }
}

/**
 * Validate image file and get dimensions
 */
export function validateImageFile(file: File): Promise<{
  width: number
  height: number
}> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      reject(new AppError(
        'File is not an image',
        ErrorType.FILE_UPLOAD,
        400
      ))
      return
    }
    
    const img = new Image()
    const url = URL.createObjectURL(file)
    
    img.onload = () => {
      URL.revokeObjectURL(url)
      resolve({
        width: img.width,
        height: img.height,
      })
    }
    
    img.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new AppError(
        'Failed to load image. The file may be corrupted.',
        ErrorType.FILE_UPLOAD,
        400
      ))
    }
    
    img.src = url
  })
}

/**
 * Create file preview URL
 */
export function createFilePreview(file: File): string {
  if (!file.type.startsWith('image/')) {
    throw new AppError(
      'Cannot create preview for non-image files',
      ErrorType.FILE_UPLOAD,
      400
    )
  }
  
  return URL.createObjectURL(file)
}

/**
 * Revoke file preview URL
 */
export function revokeFilePreview(url: string): void {
  URL.revokeObjectURL(url)
}
