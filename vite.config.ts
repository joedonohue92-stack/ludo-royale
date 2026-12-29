import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      // Send cookies with the manifest request so it also loads behind
      // authenticated previews and private hosting.
      useCredentials: true,
      includeAssets: ['icon-192.png', 'icon-512.png', 'apple-touch-icon.png'],
      manifest: {
        name: 'Ludo Lotus',
        short_name: 'Ludo Lotus',
        description: 'A lotus-themed Ludo game with online rooms, chips and style.',
        theme_color: '#2a0b55',
        background_color: '#2a0b55',
        display: 'standalone',
        orientation: 'portrait',
        start_url: '/',
        scope: '/',
        categories: ['games', 'entertainment'],
        icons: [
          { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }
        ]
      },
      workbox: {
        // Our own push and notification-click handlers live in public/push-sw.js.
        importScripts: ['push-sw.js'],
        globPatterns: ['**/*.{js,css,html,png,jpg,jpeg,svg,woff2}'],
        globIgnores: ['admin.html', 'admin.js', 'admin.css', 'legal/**', 'content/**'],
        // Non-English languages are separate chunks that load on demand. Keep every
        // chunk in the offline precache; the 2 MiB Workbox default can drop a chunk.
        maximumFileSizeToCacheInBytes: 4 * 1024 * 1024,
        // /ads.txt must reach the server, not the cached game page, so AdSense
        // checks and browsers see the publisher line (28 Dec fix). Guide and
        // information pages are server-rendered, so the service worker must not
        // answer them with the cached game page either.
        navigateFallbackDenylist: [
          /^\/api/,
          /^\/socket\.io/,
          /^\/admin/,
          /^\/privacy/,
          /^\/terms/,
          /^\/delete-account/,
          /^\/ads\.txt/,
          /^\/guides/,
          /^\/about\/?$/,
          /^\/faq\/?$/,
          /^\/sitemap\.xml$/,
          /^\/robots\.txt$/
        ],
        cleanupOutdatedCaches: true,
        clientsClaim: true,
        skipWaiting: true
      }
    })
  ],
  server: {
    host: '0.0.0.0'
  }
});
