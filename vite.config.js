import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'
import { config } from './src/config.js'
import { strings } from './src/strings.js'

export default defineConfig({
  plugins: [
    tailwindcss(),
    VitePWA({
      manifest: {
        id: '/',
        name: strings.appName,
        short_name: strings.appShortName,
        description: strings.description,
        lang: 'ar',
        dir: 'rtl',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        theme_color: '#02234B',
        background_color: '#ffffff',
        icons: [
          { src: '/icons/app-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/icons/app-512.png', sizes: '512x512', type: 'image/png' },
          { src: '/icons/app-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      includeAssets: ['fonts/*.woff2', 'logos/almaher-logo-full-white.png', config.logoPath.slice(1)],
      workbox: {
        globPatterns: ['**/*.{html,js,css}'],
        clientsClaim: true,
        navigateFallbackAllowlist: [/^\/(?:index\.html)?$/],
      },
    }),
  ],
})
