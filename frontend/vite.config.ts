import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import tailwindcss from "@tailwindcss/vite";
import { VitePWA } from "vite-plugin-pwa";
import { iconBundle } from "./src/utils/iconBundler.ts";
import { fileURLToPath } from "node:url";

const API = process.env.VITE_DEV_API ?? "http://127.0.0.1:3000";

export default defineConfig({
  devtools: {
    apply: "serve",
  },
  plugins: [
    react(),
    tailwindcss(),
    iconBundle(fileURLToPath(new URL("./src", import.meta.url))),
    VitePWA({
      strategies: "injectManifest",
      srcDir: "src",
      filename: "sw.ts",
      registerType: "prompt",
      injectRegister: false,
      includeAssets: ["favicon.svg", "icons/*.png"],
      injectManifest: {
        // App Shell: JS/CSS/HTML/font/icone + modello MediaPipe per "Trova il dettaglio" offline.
        globPatterns: [
          "**/*.{js,mjs,css,html,svg,png,woff2,webmanifest}",
          "mediapipe/**/*.{wasm,js,tflite}",
        ],
        maximumFileSizeToCacheInBytes: 30 * 1024 * 1024,
      },
      manifest: {
        id: "/",
        name: "GeoHeritage",
        short_name: "GeoHeritage",
        description:
          "Caccia al tesoro tra i monumenti della città, anche senza rete.",
        lang: "it",
        start_url: "/",
        scope: "/",
        display: "standalone",
        orientation: "portrait",
        background_color: "#bfe3ee",
        theme_color: "#bfe3ee",
        categories: ["games", "travel", "education"],
        icons: [
          { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
          { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
          {
            src: "/icons/maskable-512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "maskable",
          },
        ],
      },
      devOptions: { enabled: false, type: "module" },
    }),
  ],
  server: {
    host: true,
    proxy: {
      "/api": API,
      "/media/": API,
    },
  },
  preview: {
    proxy: {
      "/api": API,
      "/media/": API,
    },
  },
  build: {
    chunkSizeWarningLimit: 1500,
  },
});
