// Service worker: simpanan luar talian + notifikasi tolak.
const CACHE = 'papisma-v1'

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(['./', 'logo.png', 'logo-mark.png'])).then(() => self.skipWaiting()))
})

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  )
})

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url)
  if (e.request.method !== 'GET' || url.origin !== self.location.origin) return

  // Halaman: rangkaian dahulu supaya versi baharu terus diterima, simpanan jika luar talian.
  if (e.request.mode === 'navigate') {
    e.respondWith(
      fetch(e.request)
        .then((res) => {
          if (res.ok) {
            const copy = res.clone()
            e.waitUntil(caches.open(CACHE).then((c) => c.put('./', copy)))
          }
          return res
        })
        .catch(() => caches.match('./')),
    )
    return
  }
  // Fail dalam /assets/ mempunyai cincangan pada nama, jadi selamat disimpan terus.
  if (url.pathname.includes('/assets/') || /\/(icons|logo)/.test(url.pathname)) {
    e.respondWith(
      caches.match(e.request).then((hit) => hit || fetch(e.request).then((res) => {
        if (res.ok) {
          const copy = res.clone()
          e.waitUntil(caches.open(CACHE).then((c) => c.put(e.request, copy)))
        }
        return res
      })),
    )
  }
})

self.addEventListener('push', (e) => {
  let data = {}
  try {
    const payload = e.data.json()
    data = { ...payload.notification, ...payload.data }
  } catch { /* muatan kosong: papar mesej umum */ }
  e.waitUntil(self.registration.showNotification(data.title || 'PAPISMA Student Chapter', {
    body: data.body || '',
    icon: 'icons/icon-192.png',
    badge: 'icons/badge-96.png',
    tag: data.tag || undefined,
    data: { url: data.url || '#/notifikasi' },
  }))
})

self.addEventListener('notificationclick', (e) => {
  e.notification.close()
  const target = new URL(e.notification.data?.url || './', self.registration.scope)
  if (target.origin !== self.location.origin) {
    e.waitUntil(self.clients.openWindow(target.href))
    return
  }
  e.waitUntil(
    self.clients.matchAll({ type: 'window' }).then(async (list) => {
      const open = list.find((c) => c.url.startsWith(self.registration.scope))
      if (!open) return self.clients.openWindow(target.href)
      await open.focus()
      return open.navigate(target.href)
    }),
  )
})
