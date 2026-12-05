import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  // Use relative asset URLs so the production build can be hosted in a subdirectory.
  base: './',
  plugins: [react()],
  server: { host: true, port: 5173 },
})
