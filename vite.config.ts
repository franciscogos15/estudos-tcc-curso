import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  base: '/estudos-tcc-curso/',
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['paragrafo-180.png', 'paragrafo-32.png'],
      manifest: {
        id: '/estudos-tcc-curso/',
        name: 'Estudos',
        short_name: 'Estudos',
        description: 'Plano de TCC e do curso de Direito Tributário do Francisco.',
        lang: 'pt-BR',
        start_url: '/estudos-tcc-curso/',
        scope: '/estudos-tcc-curso/',
        display: 'standalone',
        background_color: '#ffffff',
        theme_color: '#ffffff',
        icons: [
          { src: 'paragrafo-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: 'paragrafo-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          { src: 'paragrafo-mask-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg,woff2,webmanifest}'],
        navigateFallback: 'index.html',
        navigateFallbackAllowlist: [/^\/estudos-tcc-curso\//],
        cleanupOutdatedCaches: true,
      },
      devOptions: { enabled: false },
    }),
  ],
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
  },
})
