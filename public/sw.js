// Service worker for PWA support with caching strategies
const CACHE_VERSION = 'v1'
const STATIC_CACHE = `flood-relief-static-${CACHE_VERSION}`
const DYNAMIC_CACHE = `flood-relief-dynamic-${CACHE_VERSION}`
const API_CACHE = `flood-relief-api-${CACHE_VERSION}`

// Static assets to cache on install (cache-first strategy)
const STATIC_ASSETS = [
  '/',
  '/manifest.json',
  '/offline',
]

// API endpoints that should use network-first strategy
const API_ROUTES = [
  '/api/donations',
  '/api/requests',
  '/api/geographic',
  '/api/coordinator',
  '/api/admin',
  '/api/export',
]

// Install event - cache essential static resources
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(STATIC_CACHE).then((cache) => {
      return cache.addAll(STATIC_ASSETS).catch((error) => {
        console.error('Failed to cache static assets:', error)
        // Continue even if some assets fail to cache
        return Promise.resolve()
      })
    })
  )
  self.skipWaiting()
})

// Activate event - clean up old caches
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (
            cacheName !== STATIC_CACHE &&
            cacheName !== DYNAMIC_CACHE &&
            cacheName !== API_CACHE
          ) {
            console.log('Deleting old cache:', cacheName)
            return caches.delete(cacheName)
          }
        })
      )
    })
  )
  self.clients.claim()
})

// Helper function to determine cache strategy
function getCacheStrategy(url) {
  const urlObj = new URL(url)
  
  // API routes use network-first
  if (API_ROUTES.some(route => urlObj.pathname.startsWith(route))) {
    return 'network-first'
  }
  
  // Static assets (JS, CSS, images, fonts) use cache-first
  if (
    urlObj.pathname.match(/\.(js|css|png|jpg|jpeg|svg|gif|webp|woff|woff2|ttf|eot)$/)
  ) {
    return 'cache-first'
  }
  
  // HTML pages use network-first with cache fallback
  if (
    urlObj.pathname === '/' ||
    urlObj.pathname.match(/\.html$/) ||
    !urlObj.pathname.includes('.')
  ) {
    return 'network-first'
  }
  
  // Default to network-first
  return 'network-first'
}

// Cache-first strategy
async function cacheFirst(request, cacheName) {
  const cachedResponse = await caches.match(request)
  if (cachedResponse) {
    return cachedResponse
  }
  
  try {
    const networkResponse = await fetch(request)
    if (networkResponse.ok) {
      const cache = await caches.open(cacheName)
      cache.put(request, networkResponse.clone())
    }
    return networkResponse
  } catch (error) {
    console.error('Cache-first fetch failed:', error)
    throw error
  }
}

// Network-first strategy
async function networkFirst(request, cacheName) {
  try {
    const networkResponse = await fetch(request)
    if (networkResponse.ok) {
      const cache = await caches.open(cacheName)
      cache.put(request, networkResponse.clone())
    }
    return networkResponse
  } catch (error) {
    console.log('Network failed, trying cache:', error)
    const cachedResponse = await caches.match(request)
    if (cachedResponse) {
      return cachedResponse
    }
    
    // If it's a navigation request and we have no cache, show offline page
    if (request.mode === 'navigate') {
      const offlineResponse = await caches.match('/offline')
      if (offlineResponse) {
        return offlineResponse
      }
    }
    
    throw error
  }
}

// Fetch event - apply appropriate caching strategy
self.addEventListener('fetch', (event) => {
  // Skip non-GET requests
  if (event.request.method !== 'GET') {
    return
  }
  
  // Skip chrome extensions and other non-http(s) requests
  if (!event.request.url.startsWith('http')) {
    return
  }
  
  const strategy = getCacheStrategy(event.request.url)
  const urlObj = new URL(event.request.url)
  
  // Determine which cache to use
  let cacheName = DYNAMIC_CACHE
  if (API_ROUTES.some(route => urlObj.pathname.startsWith(route))) {
    cacheName = API_CACHE
  } else if (urlObj.pathname.match(/\.(js|css|png|jpg|jpeg|svg|gif|webp|woff|woff2|ttf|eot)$/)) {
    cacheName = STATIC_CACHE
  }
  
  if (strategy === 'cache-first') {
    event.respondWith(cacheFirst(event.request, cacheName))
  } else {
    event.respondWith(networkFirst(event.request, cacheName))
  }
})

// Background sync for queued submissions
self.addEventListener('sync', (event) => {
  if (event.tag === 'sync-donations') {
    event.waitUntil(syncDonations())
  } else if (event.tag === 'sync-requests') {
    event.waitUntil(syncRequests())
  } else if (event.tag === 'sync-all') {
    event.waitUntil(syncAll())
  }
})

async function syncDonations() {
  try {
    // Get queued donations from IndexedDB or localStorage
    const donations = await getQueuedDonations()
    
    for (const donation of donations) {
      try {
        const response = await fetch('/api/donations', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(donation.data),
        })
        
        if (response.ok) {
          await removeQueuedDonation(donation.id)
          console.log('Synced donation:', donation.id)
        }
      } catch (error) {
        console.error('Failed to sync donation:', error)
      }
    }
  } catch (error) {
    console.error('Sync donations failed:', error)
  }
}

async function syncRequests() {
  try {
    // Get queued requests from IndexedDB or localStorage
    const requests = await getQueuedRequests()
    
    for (const request of requests) {
      try {
        const response = await fetch('/api/requests', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(request.data),
        })
        
        if (response.ok) {
          await removeQueuedRequest(request.id)
          console.log('Synced request:', request.id)
        }
      } catch (error) {
        console.error('Failed to sync request:', error)
      }
    }
  } catch (error) {
    console.error('Sync requests failed:', error)
  }
}

async function syncAll() {
  await Promise.all([syncDonations(), syncRequests()])
}

// Helper functions to interact with localStorage through clients
async function getQueuedDonations() {
  const clients = await self.clients.matchAll()
  if (clients.length > 0) {
    // Request data from client
    return new Promise((resolve) => {
      const channel = new MessageChannel()
      channel.port1.onmessage = (event) => {
        resolve(event.data || [])
      }
      clients[0].postMessage(
        { type: 'GET_QUEUED_DONATIONS' },
        [channel.port2]
      )
    })
  }
  return []
}

async function getQueuedRequests() {
  const clients = await self.clients.matchAll()
  if (clients.length > 0) {
    return new Promise((resolve) => {
      const channel = new MessageChannel()
      channel.port1.onmessage = (event) => {
        resolve(event.data || [])
      }
      clients[0].postMessage(
        { type: 'GET_QUEUED_REQUESTS' },
        [channel.port2]
      )
    })
  }
  return []
}

async function removeQueuedDonation(id) {
  const clients = await self.clients.matchAll()
  if (clients.length > 0) {
    clients[0].postMessage({
      type: 'REMOVE_QUEUED_DONATION',
      id: id,
    })
  }
}

async function removeQueuedRequest(id) {
  const clients = await self.clients.matchAll()
  if (clients.length > 0) {
    clients[0].postMessage({
      type: 'REMOVE_QUEUED_REQUEST',
      id: id,
    })
  }
}

// Message event for communication with clients
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting()
  }
})
