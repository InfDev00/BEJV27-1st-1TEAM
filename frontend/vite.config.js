import process from 'node:process'
import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // vite.config.js 안에서는 import.meta.env 를 못 쓰므로 loadEnv 로 .env 를 직접 읽음
  const env = loadEnv(mode, process.cwd())

  return {
    plugins: [react()],
    server: {
      port: 5173,
      // 프론트에서 /api/... 로 요청하면 Vite 개발 서버가 백엔드로 대신 전달
      // → 브라우저 입장에선 같은 주소(5173)라서 CORS 문제가 생기지 않음
      proxy: {
        '/api': {
          target: env.VITE_PROXY_TARGET || 'http://localhost:3000',
          changeOrigin: true,
        },
        '/static': {
          target: env.VITE_PROXY_TARGET || 'http://localhost:3000',
          changeOrigin: true,
        },
      },
    },
  }
})
