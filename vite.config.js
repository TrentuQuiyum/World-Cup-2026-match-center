import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

const worldCupProxy = {
  target: 'https://worldcup26.ir',
  changeOrigin: true,
  secure: true,
  rewrite: (path) => path.replace(/^\/api\/worldcup26/, ''),
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api/worldcup26': worldCupProxy,
    },
  },
  preview: {
    proxy: {
      '/api/worldcup26': worldCupProxy,
    },
  },
})
