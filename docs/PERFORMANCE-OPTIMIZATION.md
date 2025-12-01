# Performance Optimization Guide

This document outlines the performance optimization strategies implemented in the Flood Relief Platform.

## Overview

The platform implements multiple performance optimization techniques:

1. **Code Splitting** - Load only necessary code
2. **Lazy Loading** - Defer loading of non-critical resources
3. **Virtual Scrolling** - Render only visible list items
4. **Image Optimization** - Serve optimized images
5. **Memoization** - Prevent unnecessary re-renders
6. **Route Prefetching** - Preload likely next pages

## Code Splitting

### Automatic Route-Based Splitting

Next.js automatically splits code by route. Each page is a separate bundle.

### Dynamic Imports

Use dynamic imports for heavy components:

```tsx
import dynamic from 'next/dynamic'

const HeavyComponent = dynamic(() => import('./HeavyComponent'), {
  loading: () => <Skeleton />,
  ssr: true,
})
```

### Lazy Load Utilities

```tsx
import { lazyLoad, lazyLoadClientOnly } from '@/lib/utils/lazy-load'

// With SSR
const Component = lazyLoad(() => import('./Component'))

// Client-only (no SSR)
const ClientComponent = lazyLoadClientOnly(() => import('./ClientComponent'))
```

## Virtual Scrolling

### VirtualList Component

For long lists (>100 items):

```tsx
import { VirtualList } from '@/components/ui/virtual-list'

<VirtualList
  items={items}
  renderItem={(item, index) => <ItemCard item={item} />}
  estimateSize={120} // Estimated item height in pixels
  overscan={5} // Number of items to render outside viewport
/>
```

### VirtualGrid Component

For grid layouts:

```tsx
import { VirtualGrid } from '@/components/ui/virtual-list'

<VirtualGrid
  items={items}
  renderItem={(item) => <GridItem item={item} />}
  columns={3}
  estimateSize={200}
  gap={16}
/>
```

### Infinite Scroll

For paginated data:

```tsx
import { InfiniteScroll, useInfiniteScroll } from '@/components/ui/infinite-scroll'

function MyList() {
  const { items, hasMore, isLoading, loadMore } = useInfiniteScroll(
    async (page, pageSize) => {
      const response = await fetch(`/api/items?page=${page}&size=${pageSize}`)
      const data = await response.json()
      return {
        data: data.items,
        hasMore: data.hasMore,
      }
    },
    20 // Page size
  )

  return (
    <InfiniteScroll
      onLoadMore={loadMore}
      hasMore={hasMore}
      isLoading={isLoading}
    >
      {items.map((item) => (
        <ItemCard key={item.id} item={item} />
      ))}
    </InfiniteScroll>
  )
}
```

### OptimizedCardList

Combines virtual scrolling and infinite scroll:

```tsx
import { OptimizedCardList } from '@/components/ui/optimized-card-list'

<OptimizedCardList
  items={items}
  renderCard={(item) => <ItemCard item={item} />}
  onItemClick={(item) => handleClick(item)}
  onLoadMore={loadMore}
  hasMore={hasMore}
  useVirtualization={true} // Auto-enables for >100 items
/>
```

## Memoization

### React.memo

Prevent unnecessary re-renders:

```tsx
import { memo } from 'react'

const ExpensiveComponent = memo(({ data }) => {
  // Component logic
  return <div>{data}</div>
})
```

### Custom Comparison

```tsx
import { memoize } from '@/lib/utils/memo-helpers'

const Component = memoize(
  ({ id, name }) => <div>{name}</div>,
  (prevProps, nextProps) => prevProps.id === nextProps.id
)
```

### Memoize Helpers

```tsx
import {
  memoizeShallow,
  memoizeDeep,
  memoizeListItem,
} from '@/lib/utils/memo-helpers'

// Shallow comparison (recommended)
const ShallowComponent = memoizeShallow(MyComponent)

// Deep comparison (use sparingly)
const DeepComponent = memoizeDeep(MyComponent)

// Optimized for list items
const ListItem = memoizeListItem(ItemComponent)
```

### useMemo and useCallback

```tsx
import { useMemo, useCallback } from 'react'

function MyComponent({ items }) {
  // Memoize expensive calculations
  const sortedItems = useMemo(
    () => items.sort((a, b) => a.name.localeCompare(b.name)),
    [items]
  )

  // Memoize callbacks
  const handleClick = useCallback(
    (id) => {
      console.log('Clicked:', id)
    },
    []
  )

  return <List items={sortedItems} onClick={handleClick} />
}
```

## Route Prefetching

### Automatic Prefetching

```tsx
import { usePrefetchRoutes } from '@/lib/utils/route-prefetch'

function MyComponent() {
  // Prefetch routes on mount
  usePrefetchRoutes([
    '/dashboard',
    '/coordinator/needs',
    '/coordinator/donations',
  ])

  return <div>Content</div>
}
```

### Prefetch on Hover

```tsx
import { usePrefetchOnHover } from '@/lib/utils/route-prefetch'

function NavLink({ href, children }) {
  const prefetchProps = usePrefetchOnHover(href)

  return (
    <Link href={href} {...prefetchProps}>
      {children}
    </Link>
  )
}
```

### Likely Routes

```tsx
import { usePrefetchLikelyRoutes } from '@/lib/utils/route-prefetch'

function Layout({ locale }) {
  // Automatically prefetch likely next routes
  usePrefetchLikelyRoutes(locale)

  return <div>Layout content</div>
}
```

## Bundle Analysis

### Analyze Bundle Size

```bash
npm run build:analyze
```

This generates reports in the `analyze/` directory:
- `client.html` - Client-side bundle analysis
- `server.html` - Server-side bundle analysis

### Optimize Package Imports

Configure in `next.config.js`:

```javascript
experimental: {
  optimizePackageImports: [
    '@supabase/supabase-js',
    'lucide-react',
    '@radix-ui/react-dialog',
  ],
}
```

## Performance Monitoring

### Initialize Monitoring

```tsx
import { initPerformanceMonitoring } from '@/lib/utils/performance-monitor'

// In your root layout or _app
useEffect(() => {
  initPerformanceMonitoring()
}, [])
```

### Measure Execution Time

```tsx
import { measureExecutionTime, measureAsyncExecutionTime } from '@/lib/utils/performance-monitor'

// Synchronous
const result = measureExecutionTime(() => {
  return expensiveCalculation()
}, 'Expensive Calculation')

// Asynchronous
const data = await measureAsyncExecutionTime(async () => {
  return await fetchData()
}, 'Data Fetch')
```

### Track Web Vitals

Automatically tracked in development:
- **LCP** (Largest Contentful Paint): < 2.5s
- **FID** (First Input Delay): < 100ms
- **CLS** (Cumulative Layout Shift): < 0.1

## Best Practices

### 1. Use Virtual Scrolling for Long Lists

```tsx
// ❌ Bad: Renders all 1000 items
{items.map(item => <ItemCard key={item.id} item={item} />)}

// ✅ Good: Renders only visible items
<VirtualList
  items={items}
  renderItem={(item) => <ItemCard item={item} />}
/>
```

### 2. Memoize Expensive Components

```tsx
// ❌ Bad: Re-renders on every parent update
function ItemCard({ item }) {
  return <div>{item.name}</div>
}

// ✅ Good: Only re-renders when item changes
const ItemCard = memo(({ item }) => {
  return <div>{item.name}</div>
})
```

### 3. Lazy Load Heavy Components

```tsx
// ❌ Bad: Loads map library on initial page load
import { Map } from 'heavy-map-library'

// ✅ Good: Loads map library only when needed
const Map = dynamic(() => import('heavy-map-library'), {
  loading: () => <Skeleton />,
})
```

### 4. Prefetch Critical Routes

```tsx
// ✅ Good: Prefetch likely next pages
usePrefetchRoutes([
  '/dashboard',
  '/coordinator/dashboard',
])
```

### 5. Optimize Images

```tsx
// ❌ Bad: Large unoptimized image
<img src="/large-image.jpg" alt="..." />

// ✅ Good: Optimized responsive image
<ResponsiveImage
  src="/large-image.jpg"
  alt="..."
  width={800}
  height={600}
  layout="card"
/>
```

## Performance Targets

### Load Time
- **First Contentful Paint**: < 1.5s
- **Largest Contentful Paint**: < 2.5s
- **Time to Interactive**: < 3.5s

### Runtime Performance
- **Frame Rate**: 60 FPS
- **Long Tasks**: < 50ms
- **Memory Usage**: < 100MB

### Network
- **Initial Bundle**: < 200KB (gzipped)
- **Total Page Weight**: < 1MB
- **API Response**: < 500ms

## Troubleshooting

### Slow Initial Load

1. Check bundle size with `npm run build:analyze`
2. Lazy load non-critical components
3. Optimize images
4. Enable compression

### Janky Scrolling

1. Use virtual scrolling for long lists
2. Reduce re-renders with React.memo
3. Optimize animations with CSS transforms
4. Use `will-change` CSS property sparingly

### High Memory Usage

1. Clean up event listeners
2. Unsubscribe from observables
3. Use virtual scrolling
4. Limit cached data

### Slow Navigation

1. Prefetch critical routes
2. Optimize route components
3. Use Suspense boundaries
4. Reduce bundle sizes

## Resources

- [Next.js Performance](https://nextjs.org/docs/app/building-your-application/optimizing)
- [React Performance](https://react.dev/learn/render-and-commit)
- [Web Vitals](https://web.dev/vitals/)
- [TanStack Virtual](https://tanstack.com/virtual/latest)
