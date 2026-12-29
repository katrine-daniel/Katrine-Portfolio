import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwind from '@tailwindcss/vite'

// Served from https://katrine-daniel.github.io/Katrine-Portfolio/
export default defineConfig({
  base: '/Katrine-Portfolio/',
  plugins: [react(), tailwind()],
  build: { chunkSizeWarningLimit: 1000 },
})
