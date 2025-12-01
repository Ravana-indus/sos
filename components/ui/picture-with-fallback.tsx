'use client'

import { useState } from 'react'
import { cn } from '@/lib/utils'

interface PictureWithFallbackProps {
  src: string
  alt: string
  width?: number
  height?: number
  className?: string
  loading?: 'lazy' | 'eager'
  onLoad?: () => void
  onError?: () => void
}

/**
 * Picture element with WebP/AVIF support and fallback
 * Provides better browser compatibility than next/image for some use cases
 */
export function PictureWithFallback({
  src,
  alt,
  width,
  height,
  className,
  loading = 'lazy',
  onLoad,
  onError,
}: PictureWithFallbackProps) {
  const [isLoading, setIsLoading] = useState(true)
  const [hasError, setHasError] = useState(false)

  const handleLoad = () => {
    setIsLoading(false)
    onLoad?.()
  }

  const handleError = () => {
    setHasError(true)
    setIsLoading(false)
    onError?.()
  }

  // Extract file extension and base path
  const getImageVariants = (imageSrc: string) => {
    const lastDot = imageSrc.lastIndexOf('.')
    const basePath = imageSrc.substring(0, lastDot)
    const extension = imageSrc.substring(lastDot)

    return {
      avif: `${basePath}.avif`,
      webp: `${basePath}.webp`,
      original: imageSrc,
    }
  }

  const variants = getImageVariants(src)

  return (
    <div className={cn('relative overflow-hidden', className)}>
      <picture>
        {/* AVIF format - best compression */}
        <source srcSet={variants.avif} type="image/avif" />
        
        {/* WebP format - good compression, wide support */}
        <source srcSet={variants.webp} type="image/webp" />
        
        {/* Fallback to original format */}
        <img
          src={variants.original}
          alt={alt}
          width={width}
          height={height}
          loading={loading}
          onLoad={handleLoad}
          onError={handleError}
          className={cn(
            'transition-opacity duration-300',
            isLoading ? 'opacity-0' : 'opacity-100',
            'w-full h-full object-cover'
          )}
        />
      </picture>
      
      {isLoading && (
        <div className="absolute inset-0 animate-pulse bg-muted" />
      )}
      
      {hasError && (
        <div className="absolute inset-0 flex items-center justify-center bg-muted">
          <span className="text-sm text-muted-foreground">Failed to load image</span>
        </div>
      )}
    </div>
  )
}
