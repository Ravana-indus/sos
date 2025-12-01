/**
 * Form validation hook
 * Provides client-side validation with Zod schemas
 */

'use client'

import { useState, useCallback } from 'react'
import { z, ZodSchema } from 'zod'
import { parseZodError } from '@/lib/utils/error-handling'

/**
 * Validation state
 */
export interface ValidationState {
  isValid: boolean
  errors: Record<string, string>
  isValidating: boolean
}

/**
 * Form validation hook
 */
export function useFormValidation<T extends Record<string, any>>(
  schema: ZodSchema<T>
) {
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [isValidating, setIsValidating] = useState(false)
  
  /**
   * Validate entire form
   */
  const validate = useCallback(
    async (data: T): Promise<boolean> => {
      setIsValidating(true)
      
      try {
        await schema.parseAsync(data)
        setErrors({})
        setIsValidating(false)
        return true
      } catch (error) {
        if (error instanceof z.ZodError) {
          const parsed = parseZodError(error)
          setErrors(parsed.fields)
        }
        setIsValidating(false)
        return false
      }
    },
    [schema]
  )
  
  /**
   * Validate single field
   * Note: This validates the field in isolation, which may not catch
   * all validation errors that depend on other fields
   */
  const validateField = useCallback(
    async (fieldName: keyof T, value: any): Promise<boolean> => {
      try {
        // For single field validation, we'll just check if the value
        // causes any errors when parsed with the full schema
        // This is a simplified approach that works for most cases
        const testData = { [fieldName]: value } as any
        
        // Try to parse - if it fails, we'll catch the error
        try {
          await schema.parseAsync(testData)
        } catch (err) {
          // Check if the error is specifically for this field
          if (err instanceof z.ZodError) {
            const fieldErrors = err.issues.filter(
              issue => issue.path[0] === fieldName
            )
            
            if (fieldErrors.length > 0) {
              throw err
            }
          }
        }
        
        // Clear error for this field
        setErrors((prev) => {
          const next = { ...prev }
          delete next[fieldName as string]
          return next
        })
        
        return true
      } catch (error) {
        if (error instanceof z.ZodError) {
          const parsed = parseZodError(error)
          // Only set errors for this specific field
          const fieldError = parsed.fields[fieldName as string]
          if (fieldError) {
            setErrors((prev) => ({
              ...prev,
              [fieldName as string]: fieldError,
            }))
          }
        }
        return false
      }
    },
    [schema]
  )
  
  /**
   * Clear all errors
   */
  const clearErrors = useCallback(() => {
    setErrors({})
  }, [])
  
  /**
   * Clear error for specific field
   */
  const clearFieldError = useCallback((fieldName: keyof T) => {
    setErrors((prev) => {
      const next = { ...prev }
      delete next[fieldName as string]
      return next
    })
  }, [])
  
  /**
   * Set custom error
   */
  const setFieldError = useCallback((fieldName: keyof T, message: string) => {
    setErrors((prev) => ({
      ...prev,
      [fieldName as string]: message,
    }))
  }, [])
  
  /**
   * Get error for field
   */
  const getFieldError = useCallback(
    (fieldName: keyof T): string | undefined => {
      return errors[fieldName as string]
    },
    [errors]
  )
  
  /**
   * Check if field has error
   */
  const hasFieldError = useCallback(
    (fieldName: keyof T): boolean => {
      return fieldName as string in errors
    },
    [errors]
  )
  
  return {
    errors,
    isValidating,
    isValid: Object.keys(errors).length === 0,
    validate,
    validateField,
    clearErrors,
    clearFieldError,
    setFieldError,
    getFieldError,
    hasFieldError,
  }
}

/**
 * Async validation hook with debounce
 */
export function useAsyncValidation<T>(
  validationFn: (value: T) => Promise<boolean>,
  debounceMs = 300
) {
  const [isValidating, setIsValidating] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isValid, setIsValid] = useState<boolean | null>(null)
  
  const validate = useCallback(
    async (value: T) => {
      setIsValidating(true)
      setError(null)
      
      try {
        const result = await validationFn(value)
        setIsValid(result)
        setIsValidating(false)
        return result
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Validation failed'
        setError(message)
        setIsValid(false)
        setIsValidating(false)
        return false
      }
    },
    [validationFn]
  )
  
  // Debounced validation
  const debouncedValidate = useCallback(
    (value: T) => {
      const timeoutId = setTimeout(() => {
        validate(value)
      }, debounceMs)
      
      return () => clearTimeout(timeoutId)
    },
    [validate, debounceMs]
  )
  
  return {
    isValidating,
    error,
    isValid,
    validate,
    debouncedValidate,
  }
}
