import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: { port: 5199, strictPort: false },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (/node_modules[\\/](leaflet|react-leaflet|@react-leaflet)[\\/]/.test(id)) {
            return 'leaflet-vendor';
          }
          if (/node_modules[\\/](recharts|d3-|victory-vendor|internmap|decimal\.js-light|fast-equals)[\\/]/.test(id)) {
            return 'charts-vendor';
          }
          if (/node_modules[\\/](react|react-dom|scheduler|framer-motion|motion-dom|motion-utils)[\\/]/.test(id)) {
            return 'react-vendor';
          }
          return undefined;
        }
      }
    }
  }
})
