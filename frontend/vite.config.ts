import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'

const apiTarget = process.env.VITE_DEV_API ?? "http://127.0.0.1:3000";

export default defineConfig({
  devtools: {
    apply: "serve",
  },
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: "autoUpdate",
      workbox: {
        globPatterns: ["**/*.{js,mjs,css,html,ico,svg,woff2}"],
        runtimeCaching: [
          {
            urlPattern: ({ url }) => url.hostname === "tiles.openfreemap.org" && url.pathname.endsWith(".pbf"),
            handler: "CacheFirst",
            options: {
              cacheName: "geoheritage-map-tiles",
              expiration: { maxEntries: 8000, maxAgeSeconds: 60 * 60 * 24 * 60 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
          {
            urlPattern: ({ url }) => url.hostname === "tiles.openfreemap.org",
            handler: "StaleWhileRevalidate",
            options: {
              cacheName: "geoheritage-map-style",
              expiration: { maxEntries: 100 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
        ],
      },
      manifest: {
        name: "GeoHeritage",
        short_name: "GeoHeritage",
        description: "Caccia al tesoro tra i monumenti della città.",
        lang: "it",
        start_url: "/",
        scope: "/",
        display: "standalone",
        background_color: "#bfe3ee",
        theme_color: "#bfe3ee",
      },
      devOptions: { enabled: false },
    }),
  ],
  server: {
    host: true,
    proxy: {
      "/api": apiTarget,
      "/media/": apiTarget,
    },
  },
  preview: {
    proxy: {
      "/api": apiTarget,
      "/media/": apiTarget,
    },
  },
})
