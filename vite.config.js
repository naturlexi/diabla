import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
export default defineConfig({
    plugins: [
        react(),
        VitePWA({
            registerType: 'autoUpdate',
            includeAssets: ['icon.svg'],
            manifest: {
                name: 'Diabla',
                short_name: 'Diabla',
                description: 'Diablito & Engelchen – Gästebewertung für Restaurant-Teams',
                theme_color: '#141212',
                background_color: '#141212',
                display: 'standalone',
                start_url: '/',
                icons: [
                    { src: '/icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any maskable' }
                ]
            }
        })
    ]
});
