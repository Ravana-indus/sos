/**
 * Image optimization utilities for responsive images
 */

/**
 * Generate srcset for responsive images
 * @param src - Base image URL
 * @param widths - Array of widths to generate
 * @returns srcset string
 */
export function generateSrcSet(src: string, widths: number[]): string {
  return widths.map((width) => `${src}?w=${width} ${width}w`).join(', ')
}

/**
 * Generate sizes attribute for responsive images
 * @param breakpoints - Object mapping breakpoints to sizes
 * @returns sizes string
 */
export function generateSizes(
  breakpoints: Record<string, string>
): string {
  const entries = Object.entries(breakpoints)
  return entries
    .map(([breakpoint, size], index) => {
      if (index === entries.length - 1) {
        return size // Last entry is the default
      }
      return `(max-width: ${breakpoint}) ${size}`
    })
    .join(', ')
}

/**
 * Get optimized image URL from Supabase Storage
 * @param path - Image path in storage
 * @param options - Optimization options
 * @returns Optimized image URL
 */
export function getOptimizedImageUrl(
  path: string,
  options: {
    width?: number
    height?: number
    quality?: number
    format?: 'webp' | 'avif' | 'jpeg' | 'png'
  } = {}
): string {
  const { width, height, quality = 80, format = 'webp' } = options

  const params = new URLSearchParams()
  if (width) params.append('width', width.toString())
  if (height) params.append('height', height.toString())
  params.append('quality', quality.toString())
  params.append('format', format)

  return `${path}?${params.toString()}`
}

/**
 * Calculate aspect ratio from dimensions
 * @param width - Image width
 * @param height - Image height
 * @returns Aspect ratio as percentage
 */
export function calculateAspectRatio(
  width: number,
  height: number
): number {
  return (height / width) * 100
}

/**
 * Get responsive image sizes for common layouts
 */
export const responsiveImageSizes = {
  // Full width on mobile, half on tablet, third on desktop
  grid: generateSizes({
    '640px': '100vw',
    '768px': '50vw',
    '1024px': '33vw',
  }),
  // Full width on mobile, 2/3 on tablet, half on desktop
  featured: generateSizes({
    '640px': '100vw',
    '768px': '66vw',
    '1024px': '50vw',
  }),
  // Full width on all screens
  fullWidth: '100vw',
  // Fixed width thumbnail
  thumbnail: '128px',
  // Avatar sizes
  avatar: '96px',
  // Card images
  card: generateSizes({
    '640px': '100vw',
    '768px': '50vw',
    '1024px': '33vw',
  }),
}

/**
 * Common image widths for srcset
 */
export const imageWidths = {
  mobile: [320, 375, 640],
  tablet: [640, 750, 828],
  desktop: [1080, 1200, 1920],
  all: [320, 375, 640, 750, 828, 1080, 1200, 1920],
}

/**
 * Lazy load image with Intersection Observer
 * @param element - Image element
 * @param src - Image source
 */
export function lazyLoadImage(
  element: HTMLImageElement,
  src: string
): void {
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          element.src = src
          observer.unobserve(element)
        }
      })
    })
    observer.observe(element)
  } else {
    // Fallback for browsers without IntersectionObserver
    element.src = src
  }
}

/**
 * Preload critical images
 * @param urls - Array of image URLs to preload
 */
export function preloadImages(urls: string[]): void {
  if (typeof window === 'undefined') return

  urls.forEach((url) => {
    const link = document.createElement('link')
    link.rel = 'preload'
    link.as = 'image'
    link.href = url
    document.head.appendChild(link)
  })
}

/**
 * Get image dimensions from URL
 * @param url - Image URL
 * @returns Promise with width and height
 */
export function getImageDimensions(
  url: string
): Promise<{ width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const img = new window.Image()
    img.onload = () => {
      resolve({ width: img.naturalWidth, height: img.naturalHeight })
    }
    img.onerror = reject
    img.src = url
  })
}
