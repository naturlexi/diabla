import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      // injectManifest statt generateSW: wir brauchen einen eigenen Service-Worker-Code
      // (push/notificationclick-Handler) fuer Web-Push-Benachrichtigungen.
      strategies: 'injectManifest',
      srcDir: 'src',
      filename: 'sw.ts',
      injectManifest: {
        // kleine App, grosszuegiges Limit reicht; verhindert Build-Fehler bei groesseren Assets
        maximumFileSizeToCacheInBytes: 5 * 1024 * 1024
      },
      includeAssets: ['icon.svg', 'icon-180-v2.png', 'icon-192-v2.png', 'icon-512-v2.png', 'screenshots/login-mobile.png'],
      manifest: {
        // 'id' bewusst gesetzt (nicht nur start_url): verankert die App-Identitaet dauerhaft,
        // unabhaengig von spaeteren Domain-/Pfad-Aenderungen (z. B. eigene Domain statt vercel.app) –
        // u.a. von PWAStore.io als "explizite, stabile App-ID" fuer den App-Grade-Badge gefordert.
        id: '/',
        name: 'Diabla',
        short_name: 'Diabla',
        description:
          'Diabla – the guest-rating app for hospitality teams: celebrate the dream guests, keep an eye on the nightmares, right at the table.',
        theme_color: '#141212',
        background_color: '#141212',
        display: 'standalone',
        // 'any': App wird sowohl am Tisch (Handy, Hochkant) als auch im Admin-Bereich
        // (ggf. Tablet/Querformat) genutzt – keine Drehsperre erzwingen.
        orientation: 'any',
        // Store-Kategorisierung (PWABuilder-Hinweis) – Business-Tool fuer die Gastronomie.
        categories: ['business', 'productivity', 'food'],
        // Textrichtung – DE/EN/ES sind alle links-nach-rechts.
        dir: 'ltr',
        start_url: '/',
        icons: [
          { src: '/icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' },
          { src: '/icon-192-v2.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: '/icon-192-v2.png', sizes: '192x192', type: 'image/png', purpose: 'maskable' },
          { src: '/icon-512-v2.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          { src: '/icon-512-v2.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }
        ],
        screenshots: [
          {
            src: '/screenshots/login-mobile.png',
            sizes: '780x1688',
            type: 'image/png',
            form_factor: 'narrow',
            label: 'Diabla – Anmeldebildschirm mit Engelchen/Diablito-Branding'
          }
        ]
      }
    })
  ]
})
