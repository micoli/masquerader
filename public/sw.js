const CACHE = 'masquerader-v1'
const MAX_ENTRIES = 150

self.addEventListener('install', () => self.skipWaiting())

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  )
})

self.addEventListener('fetch', (event) => {
  const { request } = event
  if (request.method !== 'GET') return
  if (new URL(request.url).origin !== self.location.origin) return
  event.respondWith(networkFirst(event, request))
})

// Every game URL serves the same page: one entry stands for all of them.
const keyOf = (request) => (request.mode === 'navigate' ? self.registration.scope : request)

async function trim(cache) {
  const keys = await cache.keys()
  await Promise.all(keys.slice(0, Math.max(0, keys.length - MAX_ENTRIES)).map((key) => cache.delete(key)))
}

async function networkFirst(event, request) {
  const cache = await caches.open(CACHE)
  const key = keyOf(request)
  try {
    const response = await fetch(request)
    if (response.status === 200) event.waitUntil(cache.put(key, response.clone()).then(() => trim(cache)).catch(() => {}))
    return response
  } catch (error) {
    const cached = await cache.match(key)
    if (cached) return cached
    throw error
  }
}
