/// <reference types="vitest/config" />
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],

  server: {
    // Proxy de desarrollo: cuando el frontend pide "/api/...", Vite reenvía la
    // petición al backend de FastAPI. Así el navegador cree que todo viene del
    // mismo sitio y no hace falta configurar CORS.
    proxy: {
      // 127.0.0.1 en vez de "localhost": en Windows, "localhost" puede ir por
      // IPv6 (::1) y uvicorn solo escucha en IPv4.
      '/api': 'http://127.0.0.1:8000',
    },
  },

  // Configuración de Vitest (los tests del frontend)
  test: {
    environment: 'jsdom', // simula un navegador dentro de Node
    setupFiles: './src/test/setup.ts',
    globals: true,
  },
})
