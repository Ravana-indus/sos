# Image Optimization Guide

This document outlines the image optimization strategies implemented in the Flood Relief Platform.

## Overview

The platform uses multiple strategies to optimize image loading and performance:

1. **Next.js Image Component** - Automatic optimization with WebP/AVIF
2. **Responsive Images** - Appropriate sizes for different devices
3. **Lazy Loading** - Load images only when needed
4. **Blur Placeholders** - Smooth loading experience
5. **Preloading** - Critical images loaded early

## Components

### ResponsiveImage

Use for most image needs with automatic responsive sizing:

```tsx
import { ResponsiveImage } from '@/components/ui/responsive-image'

<ResponsiveImage
  src="/path/to/image.jpg"
  alt="Description"
  width={800}
  height={600}
  layout="card" // grid, featured, fullWidth, thumbnail, avatar, card
  quality={80}
/>
```

### OptimizedImage

Use for simple cases with blur placeholder:

```tsx
import { OptimizedImage } from '@/components/ui/optimized-image'

<OptimizedImage
  src="/path/to/image.jpg"
  alt="Description"
  width={400}
  height={300}
  showBlurPlaceholder={true}
/>
```

### PictureWithFallback

Use when you need explicit format control:

```tsx
import { PictureWithFallback } from '@/components/ui/picture-with-fallback'

<PictureWithFallback
  src="/path/to/image.jpg"
  alt="Description"
  width={800}
  height={600}
  loading="lazy"
/>
```

### Specialized Components

#### DeliveryProofImage

Optimized for delivery proof photos:

```tsx
import { DeliveryProofImage } from '@/components/ui/responsive-image'

<DeliveryProofImage
  src={proofUrl}
  alt="Delivery proof"
  className="w-full"
/>
```

#### AvatarImage

Circular avatar images:

```tsx
import { AvatarImage } from '@/components/ui/responsive-image'

<AvatarImage
  src={userAvatar}
  alt="User avatar"
  size={96}
/>
```

#### CardThumbnail

Card thumbnail with aspect ratio:

```tsx
import { CardThumbnail } from '@/components/ui/responsive-image'

<CardThumbnail
  src={thumbnailUrl}
  alt="Card thumbnail"
  aspectRatio="16/9"
/>
```

## Image Formats

The platform supports multiple formats with automatic fallback:

1. **AVIF** - Best compression, modern browsers
2. **WebP** - Good compression, wide support
3. **JPEG/PNG** - Fallback for older browsers

Next.js automatically serves the best format based on browser support.

## Responsive Sizes

Pre-configured responsive sizes for common layouts:

- **grid**: Full width mobile, half tablet, third desktop
- **featured**: Full width mobile, 2/3 tablet, half desktop
- **fullWidth**: 100% width on all screens
- **thumbnail**: Fixed 128px
- **avatar**: Fixed 96px
- **card**: Responsive card layout

## Image Widths

Optimized widths for different devices:

- **Mobile**: 320, 375, 640px
- **Tablet**: 640, 750, 828px
- **Desktop**: 1080, 1200, 1920px

## Best Practices

### 1. Always Provide Alt Text

```tsx
<ResponsiveImage
  src="/image.jpg"
  alt="Descriptive text for accessibility"
  width={800}
  height={600}
/>
```

### 2. Use Appropriate Layout

Choose the layout that matches your use case:

```tsx
// For hero images
<ResponsiveImage layout="featured" ... />

// For grid items
<ResponsiveImage layout="grid" ... />

// For full-width banners
<ResponsiveImage layout="fullWidth" ... />
```

### 3. Set Priority for Above-Fold Images

```tsx
<ResponsiveImage
  src="/hero.jpg"
  alt="Hero image"
  priority={true} // Preload this image
  width={1920}
  height={1080}
/>
```

### 4. Use Lazy Loading for Below-Fold Images

```tsx
<ResponsiveImage
  src="/below-fold.jpg"
  alt="Below fold image"
  // priority defaults to false, enabling lazy loading
  width={800}
  height={600}
/>
```

### 5. Optimize Quality Based on Use Case

```tsx
// High quality for important images
<ResponsiveImage quality={90} ... />

// Standard quality for most images
<ResponsiveImage quality={80} ... />

// Lower quality for thumbnails
<ResponsiveImage quality={70} ... />
```

### 6. Preload Critical Images

```tsx
import { preloadCriticalImages } from '@/lib/utils/asset-preload'

preloadCriticalImages([
  {
    url: '/logo.png',
    type: 'image/png',
  },
  {
    url: '/hero.jpg',
    type: 'image/jpeg',
    imageSrcset: '/hero-320.jpg 320w, /hero-640.jpg 640w',
    imageSizes: '100vw',
  },
])
```

## Performance Metrics

Target metrics for image loading:

- **LCP (Largest Contentful Paint)**: < 2.5s
- **CLS (Cumulative Layout Shift)**: < 0.1
- **First Load**: < 3s on 3G

## Configuration

Image optimization is configured in `next.config.js`:

```javascript
images: {
  formats: ['image/avif', 'image/webp'],
  deviceSizes: [320, 375, 640, 750, 828, 1080, 1200, 1920],
  imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
  minimumCacheTTL: 60 * 60 * 24 * 30, // 30 days
}
```

## Supabase Storage Images

For images stored in Supabase Storage:

```tsx
import { getOptimizedImageUrl } from '@/lib/utils/image-optimization'

const optimizedUrl = getOptimizedImageUrl(storagePath, {
  width: 800,
  height: 600,
  quality: 80,
  format: 'webp',
})

<ResponsiveImage src={optimizedUrl} ... />
```

## Testing

Test image optimization:

1. **Lighthouse Audit**: Run in Chrome DevTools
2. **Network Tab**: Check image sizes and formats
3. **WebPageTest**: Test on real 3G connections
4. **Bundle Analyzer**: Check image bundle sizes

```bash
npm run build:analyze
```

## Troubleshooting

### Images Not Loading

1. Check `remotePatterns` in `next.config.js`
2. Verify image URLs are accessible
3. Check browser console for errors

### Poor Performance

1. Reduce image quality
2. Use smaller dimensions
3. Enable lazy loading
4. Preload critical images only

### Layout Shift

1. Always specify width and height
2. Use aspect ratio containers
3. Reserve space with placeholders

## Resources

- [Next.js Image Optimization](https://nextjs.org/docs/app/building-your-application/optimizing/images)
- [Web.dev Image Optimization](https://web.dev/fast/#optimize-your-images)
- [AVIF vs WebP](https://jakearchibald.com/2020/avif-has-landed/)
