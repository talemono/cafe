import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: [],
      includeManifestIcons: false,
      manifest: {
        name: 'Cafe Recipe',
        short_name: 'Cafe',
        description: 'A simple and cozy cafe recipe book',
        lang: 'es',
        theme_color: '#f4f0e8',
        background_color: '#f4f0e8',
        display: 'standalone',
        icons: [
          {
            src: 'pwa-192x192.png',
            sizes: '192x192',
            type: 'image/png',
            purpose: 'any'
          },
          {
            src: 'pwa-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any'
          },
          {
            src: 'pwa-maskable-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable'
          }
        ]
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg}'],
        globIgnores: ['**/assets/{en,fr,ko,pt}-*.js'],
        runtimeCaching: [
          {
            urlPattern: /\/assets\/(en|fr|ko|pt)-.*\.js$/,
            handler: 'CacheFirst',
            options: {
              cacheName: 'locale-chunks',
              expiration: {
                maxEntries: 16,
                maxAgeSeconds: 60 * 60 * 24 * 90
              }
            }
          }
        ]
      }
    })
  ],
});
