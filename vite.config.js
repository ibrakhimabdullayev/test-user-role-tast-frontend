import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv } from 'vite';

// В dev-режиме запросы к /api проксируются на бэкенд, в проде тем же путём
// их проксирует nginx. За счёт этого фронт всегда ходит на относительный /api
// и CORS не участвует ни в одном из сценариев.
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');

  return {
    plugins: [react()],
    server: {
      port: 5173,
      proxy: {
        '/api': {
          target: env.VITE_PROXY_TARGET || 'http://localhost:3000',
          changeOrigin: true,
        },
      },
    },
    build: {
      outDir: 'dist',
      sourcemap: mode !== 'production',
    },
  };
});
