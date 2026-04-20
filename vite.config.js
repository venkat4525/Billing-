import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  optimizeDeps: {
    include: ['xlsx'] // This forces Vite to handle the xlsx library correctly
  },
  build: {
    commonjsOptions: {
      include: [/node_modules/], // Ensures legacy packages are bundled properly
    },
  },
})