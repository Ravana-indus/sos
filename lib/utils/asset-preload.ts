/**
 * Asset preloading utilities for critical resources
 * Preload fonts, images, and other assets to improve performance
 */

/**
 * Preload critical fonts
 */
export function preloadFonts() {
  if (typeof window === 'undefined') return

  const fonts = [
    // Add your critical font URLs here
    // Example: '/fonts/inter-var.woff2'
  ]

  fonts.forEach((fontUrl) => {
    const link = document.createElement('link')
    link.rel = 'preload'
    link.as = 'font'
    link.type = 'font/woff2'
    link.crossOrigin = 'anonymous'
    link.href = fontUrl
    document.head.appendChild(link)
  })
}

/**
 * Preload critical images
 * @param images - Array of image URLs with optional responsive sizes
 */
export function preloadCriticalImages(
  images: Array<{
    url: string
    as?: 'image'
    type?: string
    media?: string
    imageSrcset?: string
    imageSizes?: string
  }>
) {
  if (typeof window === 'undefined') return

  images.forEach((image) => {
    const link = document.createElement('link')
    link.rel = 'preload'
    link.as = image.as || 'image'
    link.href = image.url

    if (image.type) {
      link.type = image.type
    }

    if (image.media) {
      link.media = image.media
    }

    if (image.imageSrcset) {
      link.setAttribute('imagesrcset', image.imageSrcset)
    }

    if (image.imageSizes) {
      link.setAttribute('imagesizes', image.imageSizes)
    }

    document.head.appendChild(link)
  })
}

/**
 * Preload critical CSS
 * @param cssUrls - Array of CSS file URLs
 */
export function preloadCSS(cssUrls: string[]) {
  if (typeof window === 'undefined') return

  cssUrls.forEach((url) => {
    const link = document.createElement('link')
    link.rel = 'preload'
    link.as = 'style'
    link.href = url
    document.head.appendChild(link)
  })
}

/**
 * Prefetch non-critical resources
 * @param urls - Array of resource URLs
 */
export function prefetchResources(urls: string[]) {
  if (typeof window === 'undefined') return

  urls.forEach((url) => {
    const link = document.createElement('link')
    link.rel = 'prefetch'
    link.href = url
    document.head.appendChild(link)
  })
}

/**
 * Preconnect to external domains
 * @param domains - Array of domain URLs
 */
export function preconnectDomains(domains: string[]) {
  if (typeof window === 'undefined') return

  domains.forEach((domain) => {
    const link = document.createElement('link')
    link.rel = 'preconnect'
    link.href = domain
    link.crossOrigin = 'anonymous'
    document.head.appendChild(link)
  })
}

/**
 * DNS prefetch for external domains
 * @param domains - Array of domain URLs
 */
export function dnsPrefetch(domains: string[]) {
  if (typeof window === 'undefined') return

  domains.forEach((domain) => {
    const link = document.createElement('link')
    link.rel = 'dns-prefetch'
    link.href = domain
    document.head.appendChild(link)
  })
}

/**
 * Preload critical assets on page load
 */
export function preloadCriticalAssets() {
  if (typeof window === 'undefined') return

  // Preconnect to Supabase
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  if (supabaseUrl) {
    preconnectDomains([supabaseUrl])
  }

  // DNS prefetch for external services
  dnsPrefetch([
    'https://fonts.googleapis.com',
    'https://fonts.gstatic.com',
  ])

  // Preload critical images (logo, hero images, etc.)
  preloadCriticalImages([
    {
      url: '/icon-192x192.png',
      type: 'image/png',
    },
  ])
}

/**
 * Hook to preload assets on component mount
 */
export function usePreloadAssets() {
  if (typeof window !== 'undefined') {
    // Run once on mount
    if (!window.__assetsPreloaded) {
      preloadCriticalAssets()
      window.__assetsPreloaded = true
    }
  }
}

// Extend Window interface
declare global {
  interface Window {
    __assetsPreloaded?: boolean
  }
}
