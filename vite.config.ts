
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  // Ruta del repositorio en GitHub Pages
  base: '/AtomQuest/',

  plugins: [
    react(),
    tailwindcss(),

    VitePWA({
      registerType: 'autoUpdate',

      // Archivos de iconos de la aplicación
      includeAssets: [
        'icon.svg',
        'icon-192.png',
        'icon-512.png'
      ],

      // Ruta del Service Worker
      scope: '/AtomQuest/',

      // Configuración de la PWA
      manifest: {
        name: 'AtomQuest — Tabla Periódica Interactiva',
        short_name: 'AtomQuest',
        description:
            'Aprende y memoriza los 118 elementos químicos jugando en catalán, español e inglés.',

        theme_color: '#10b981',
        background_color: '#f8fafc',

        display: 'standalone',
        orientation: 'any',

        // Dirección de inicio de la aplicación instalada
        start_url: '/AtomQuest/',
        scope: '/AtomQuest/',

        // Iconos de la aplicación
        icons: [
          {
            src: 'icon-192.png',
            sizes: '192x192',
            type: 'image/png',
            purpose: 'any maskable'
          },
          {
            src: 'icon-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any maskable'
          },
          {
            src: 'icon.svg',
            sizes: 'any',
            type: 'image/svg+xml',
            purpose: 'any'
          }
        ]
      },

      // Configuración de caché y funcionamiento offline
      workbox: {
        globPatterns: [
          '**/*.{js,css,html,ico,png,svg,woff2}'
        ],

        runtimeCaching: [
          {
            urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'google-fonts-cache',
              expiration: {
                maxEntries: 10,
                maxAgeSeconds: 60 * 60 * 24 * 365
              }
            }
          }
        ]
      }
    })
  ]
});