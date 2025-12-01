'use client'

import Image from 'next/image'
import { useState } from 'react'
import { cn } from '@/lib/utils'
import { generateSrcSet, responsiveImageSizes, imageWidths } from '@/lib/utils/image-optimization'

interface ResponsiveImageProps {
  src: string
  alt: string
  width?: number
  height?: number
  priority?: boolean
  className?: string
  objectFit?: 'contain' | 'cover' | 'fill' | 'none' | 'scale-down'
  layout?: 'grid' | 'featured' | 'fullWidth' | 'thumbnail' | 'avatar' | 'card'
  quality?: number
  fallbackSrc?: string
}

/**
 * Advanced responsive image component with WebP support and optimized srcset
 * Automatically generates appropriate srcset and sizes based on layout
 */
export function ResponsiveImage({
  src,
  alt,
  width,
  height,
  priority = false,
  className,
  objectFit = 'cover',
  layout = 'card',
  quality = 80,
  fallbackSrc = '/placeholder.svg',
}: ResponsiveImageProps) {
  const [isLoading, setIsLoading] = useState(true)
  const [hasError, setHasError] = useState(false)

  const imageSrc = hasError ? fallbackSrc : src
  const sizes = responsiveImageSizes[layout]

  // Determine which widths to use based on layout
  const getWidthsForLayout = () => {
    switch (layout) {
      case 'thumbnail':
      case 'avatar':
        return imageWidths.mobile
      case 'fullWidth':
      case 'featured':
        return imageWidths.all
      default:
        return [...imageWidths.mobile, ...imageWidths.tablet]
    }
  }

  return (
    <div className={cn('relative overflow-hidden', className)}>
      <Image
        src={imageSrc}
        alt={alt}
        width={width}
        height={height}
        sizes={sizes}
        quality={quality}
        priority={priority}
        className={cn(
          'transition-all duration-300',
          isLoading ? 'scale-105 blur-sm opacity-0' : 'scale-100 blur-0 opacity-100',
          objectFit === 'cover' && 'object-cover',
          objectFit === 'contain' && 'object-contain',
          objectFit === 'fill' && 'object-fill',
          objectFit === 'none' && 'object-none',
          objectFit === 'scale-down' && 'object-scale-down'
        )}
        onLoad={() => setIsLoading(false)}
        onError={() => {
          setHasError(true)
          setIsLoading(false)
        }}
        placeholder="blur"
        blurDataURL="data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgZmlsbD0iI2YwZjBmMCIvPjwvc3ZnPg=="
      />
      {isLoading && (
        <div className="absolute inset-0 animate-pulse bg-gradient-to-r from-muted via-muted/50 to-muted" />
      )}
    </div>
  )
}

/**
 * Delivery proof image component optimized for mobile viewing
 */
export function DeliveryProofImage({
  src,
  alt,
  className,
}: {
  src: string
  alt: string
  className?: string
}) {
  return (
    <ResponsiveImage
      src={src}
      alt={alt}
      width={800}
      height={600}
      layout="featured"
      quality={85}
      className={className}
      objectFit="contain"
    />
  )
}

/**
 * Avatar image component with circular crop
 */
export function AvatarImage({
  src,
  alt,
  size = 96,
  className,
}: {
  src: string
  alt: string
  size?: number
  className?: string
}) {
  return (
    <div className={cn('rounded-full overflow-hidden', className)}>
      <ResponsiveImage
        src={src}
        alt={alt}
        width={size}
        height={size}
        layout="avatar"
        quality={90}
        objectFit="cover"
      />
    </div>
  )
}

/**
 * Card thumbnail image component
 */
export function CardThumbnail({
  src,
  alt,
  aspectRatio = '16/9',
  className,
}: {
  src: string
  alt: string
  aspectRatio?: string
  className?: string
}) {
  return (
    <div className={cn('relative w-full overflow-hidden', className)} style={{ aspectRatio }}>
      <ResponsiveImage
        src={src}
        alt={alt}
        width={640}
        height={360}
        layout="card"
        quality={80}
        objectFit="cover"
        className="w-full h-full"
      />
    </div>
  )
}
