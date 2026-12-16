/// <reference lib="webworker" />
// Eigener Service Worker (injectManifest-Strategie von vite-plugin-pwa).
// Uebernimmt weiterhin das normale Precaching fuer Offline-Faehigkeit,
// zusaetzlich: Web-Push-Benachrichtigungen fuer Problemgast-Flags.

import { precacheAndRoute, cleanupOutdatedCaches, matchPrecache } from 'workbox-precaching'
import { setCatchHandler } from 'workbox-routing'

declare let self: ServiceWorkerGlobalScope

precacheAndRoute(self.__WB_MANIFEST)
cleanupOutdatedCaches()

// Offline-Fallback: greift nur, wenn eine Seitenanfrage weder aus dem Netz
// noch aus dem normalen Precache bedient werden kann (z. B. Erstaufruf einer
// noch nie geladenen Route ohne Verbindung). offline.html liegt in public/
// und wird ueber den Standard-Precache-Glob automatisch mitgecacht.
setCatchHandler(async ({ request }) => {
  if (request && request.destination === 'document') {
    const fallback = await matchPrecache('/offline.html')
    if (fallback) return fallback
  }
  return Response.error()
})

self.addEventListener('install', () => {
  self.skipWaiting()
})

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim())
})

interface PushPayload {
  title?: string
  body?: string
  url?: string
}

self.addEventListener('push', (event: PushEvent) => {
  let data: PushPayload = {}
  try {
    data = event.data ? (event.data.json() as PushPayload) : {}
  } catch {
    data = { title: 'Diabla', body: event.data?.text() ?? '' }
  }

  const title = data.title ?? 'Diabla'
  event.waitUntil(
    self.registration.showNotification(title, {
      body: data.body ?? '',
      icon: '/icon-192-v2.png',
      badge: '/icon-192-v2.png',
      data: { url: data.url ?? '/' }
    })
  )
})

self.addEventListener('notificationclick', (event: NotificationEvent) => {
  event.notification.close()
  const url = (event.notification.data?.url as string) || '/'

  event.waitUntil(
    (async () => {
      const allClients = await self.clients.matchAll({ type: 'window', includeUncontrolled: true })
      for (const client of allClients) {
        if ('focus' in client) {
          if ('navigate' in client) {
            try {
              await (client as WindowClient).navigate(url)
            } catch {
              // ignore – Fokus reicht dann eben ohne Navigation
            }
          }
          return client.focus()
        }
      }
      return self.clients.openWindow(url)
    })()
  )
})
