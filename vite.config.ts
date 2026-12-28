import { defineConfig } from 'vite'; import react from '@vitejs/plugin-react'; import { VitePWA } from 'vite-plugin-pwa';
if (process.env.VITEST) process.env.TZ = 'Europe/Berlin'; // Die Tests zum Sonnenuntergang rechnen mit deutscher Zeit
// base './' = läuft in jedem Unterordner, auch auf GitHub Pages.
export default defineConfig({ base: './', build: { target: 'es2022', chunkSizeWarningLimit: 900 }, plugins: [react(), VitePWA({ injectRegister: null, registerType: 'autoUpdate',
  workbox: { globPatterns: ['**/*.{js,css,html,webp,png,woff2}'], maximumFileSizeToCacheInBytes: 5e6, clientsClaim: true, skipWaiting: true },
  manifest: { name: 'Kindertraum', short_name: 'Kindertraum', description: 'Unsere Kuschelwelt', lang: 'de', start_url: './', scope: './', display: 'fullscreen', display_override: ['fullscreen', 'standalone'], orientation: 'any', background_color: '#c8ab7e', theme_color: '#c8ab7e', icons: [{ src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' }, { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' }, { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }] } })] });
