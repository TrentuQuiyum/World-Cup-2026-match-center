import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

const worldCupProxy = {
  target: 'https://worldcup26.ir',
  changeOrigin: true,
  secure: true,
  rewrite: (path) => path.replace(/^\/api\/worldcup26/, ''),
}

const newsProxy = {
  target: 'https://news.google.com',
  changeOrigin: true,
  secure: true,
  rewrite: () => '/rss/search?q=FIFA%20World%20Cup%202026&hl=en-US&gl=US&ceid=US%3Aen',
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api/worldcup26': worldCupProxy,
      '/api/news/world-cup-2026': newsProxy,
    },
  },
  preview: {
    proxy: {
      '/api/worldcup26': worldCupProxy,
      '/api/news/world-cup-2026': newsProxy,
    },
  },
})
