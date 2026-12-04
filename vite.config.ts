import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [tailwindcss(), react()],
  // The dev and preview servers listen on localhost only. To test on a phone on the same network,
  // opt in for that session with `npm run dev -- --host`.
  server: {
    port: 5173,
    strictPort: true,
  },
  preview: {
    port: 4173,
    strictPort: true,
  },
  build: {
    // three.js is split off by the dynamic import in FilmSection, so it never blocks first paint.
    // That lazy chunk is ~580 kB (146 kB gzipped) on its own, hence the higher warning limit.
    sourcemap: false,
    chunkSizeWarningLimit: 600,
  },
})
