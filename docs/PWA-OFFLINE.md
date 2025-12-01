# Progressive Web App (PWA) and Offline Functionality

This document describes the PWA features and offline functionality implemented in the Sri Lanka Flood Relief Platform.

## Overview

The platform is a Progressive Web App (PWA) that provides offline capabilities, allowing users to:

- View previously loaded dashboard data when offline
- Submit donations and requests while offline (queued for later sync)
- Automatically sync queued submissions when connection is restored
- Install the app on their device for a native-like experience

## PWA Features

### Manifest Configuration

The app manifest (`public/manifest.json`) defines:

- App name and description
- Display mode (standalone for app-like experience)
- Theme colors and icons
- App shortcuts for quick actions
- Orientation preferences

### Service Worker

The service worker (`public/sw.js`) implements:

- **Cache-first strategy** for static assets (JS, CSS, images, fonts)
- **Network-first strategy** for API calls and HTML pages
- **Offline fallback page** when no cached content is available
- **Background sync** for queued submissions

### Installation

Users can install the app:

1. **Android/Chrome**: Tap "Add to Home Screen" from browser menu
2. **iOS/Safari**: Tap Share → "Add to Home Screen"
3. **Desktop**: Click install icon in address bar

## Offline Functionality

### Caching Strategy

#### Static Assets (Cache-First)

- JavaScript bundles
- CSS stylesheets
- Images (PNG, JPG, SVG, WebP)
- Fonts (WOFF, WOFF2, TTF)

These are cached on first load and served from cache on subsequent visits.

#### API Calls (Network-First)

- `/api/donations`
- `/api/requests`
- `/api/geographic/*`
- `/api/coordinator/*`
- `/api/admin/*`

These attempt network first, falling back to cache if offline.

#### HTML Pages (Network-First)

- Dashboard pages
- District/DS/GS division pages
- Coordinator pages

These attempt network first, falling back to cached version or offline page.

### Offline Queue

When offline, donations and requests are queued locally using `localStorage`:

```typescript
// Queue a donation
queueDonation({
  gs_division_id: 123,
  donor_name: 'John Doe',
  donor_contact: '0771234567',
  item_type: 'Food',
  quantity: 100,
})

// Queue a request
queueRequest({
  gs_division_id: 123,
  display_name: 'Jane Smith',
  address: '123 Main St',
  situation_description: 'Need food supplies',
  items_needed: { food: 50 },
})
```

### Background Sync

When connection is restored:

1. Service worker detects online event
2. Triggers background sync
3. Attempts to submit all queued items
4. Removes successfully synced items from queue
5. Retains failed items for next sync attempt

Users see:

- Offline indicator showing number of queued items
- Syncing indicator when sync is in progress
- Success/failure notifications

### Conflict Resolution

If a queued submission fails due to validation or conflicts:

- Item remains in queue
- Error is logged
- User can manually retry or remove from queue

## Usage

### For Users

**Viewing Data Offline:**

1. Visit the dashboard while online
2. Data is automatically cached
3. When offline, cached data is displayed
4. Pull to refresh when back online

**Submitting While Offline:**

1. Fill out donation or request form
2. Submit as normal
3. See "Queued for sync" message
4. Submission automatically syncs when online

**Checking Queue Status:**

- Offline indicator shows number of queued items
- Items sync automatically when connection restored

### For Developers

**Offline Queue API:**

```typescript
import {
  queueDonation,
  queueRequest,
  getDonationsQueue,
  getRequestsQueue,
  syncAllQueued,
} from '@/lib/utils/offline-queue'

// Queue items
queueDonation(donationData)
queueRequest(requestData)

// Check queue
const donations = getDonationsQueue()
const requests = getRequestsQueue()

// Manual sync
const results = await syncAllQueued()
```

**Offline Submission Wrapper:**

```typescript
import { submitDonation, submitRequest } from '@/lib/utils/offline-submission'

// Automatically handles online/offline
const result = await submitDonation(data)
if (result.queued) {
  console.log('Queued for later sync')
} else if (result.success) {
  console.log('Submitted successfully')
}
```

**Online Status Hook:**

```typescript
import { useOnlineStatus } from '@/lib/hooks/use-online-status'

function MyComponent() {
  const { isOnline, isSyncing, queuedCount } = useOnlineStatus()

  return (
    <div>
      {!isOnline && <p>You are offline</p>}
      {isSyncing && <p>Syncing {queuedCount.total} items...</p>}
    </div>
  )
}
```

## Testing

### Testing Offline Mode

**Chrome DevTools:**

1. Open DevTools (F12)
2. Go to Network tab
3. Select "Offline" from throttling dropdown
4. Test app functionality

**Service Worker:**

1. Open DevTools → Application tab
2. Go to Service Workers section
3. Check "Offline" checkbox
4. Test caching and sync

### Testing Background Sync

1. Queue items while offline
2. Go online
3. Check DevTools → Application → Background Sync
4. Verify sync events are triggered

### Testing Cache

1. Load app while online
2. Go to DevTools → Application → Cache Storage
3. Verify cached resources
4. Go offline and verify app still works

## Performance

### Cache Limits

- Static assets: 32 entries, 24 hours
- Images: 64 entries, 24 hours
- API responses: 16 entries, 5 minutes
- Next.js data: 32 entries, 24 hours

### Storage Limits

- localStorage: ~5-10MB (browser dependent)
- Cache Storage: ~50MB+ (browser dependent)
- Queued items stored in localStorage

### Optimization

- Lazy load images with blur placeholders
- Code splitting by route
- Prefetch critical routes
- Compress images (WebP format)
- Minify JS/CSS bundles

## Browser Support

### Full PWA Support

- Chrome/Edge 67+
- Firefox 44+
- Safari 11.1+
- Samsung Internet 8.2+

### Partial Support

- iOS Safari: No background sync, limited notifications
- Firefox: No background sync on desktop

### Fallback

- Browsers without service worker support still work
- Offline features gracefully degrade
- Standard web app experience maintained

## Troubleshooting

### Service Worker Not Registering

- Check browser console for errors
- Verify HTTPS (required for service workers)
- Clear browser cache and reload
- Check `next.config.js` PWA configuration

### Items Not Syncing

- Check browser console for sync errors
- Verify network connectivity
- Check localStorage for queued items
- Manually trigger sync from DevTools

### Cache Not Working

- Verify service worker is active
- Check cache storage in DevTools
- Clear cache and reload
- Verify caching strategies in `sw.js`

### App Not Installing

- Verify manifest.json is valid
- Check icon files exist
- Ensure HTTPS connection
- Check browser install criteria

## Future Enhancements

- Push notifications for coordinators
- Offline map tiles caching
- IndexedDB for larger data storage
- Periodic background sync
- Share target API for sharing content to app
- File handling API for opening files in app
