import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => ({
  base: mode === 'production' ? '/Dogzy_app/' : '/',
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/dogzy_api': {
        target: 'http://localhost',
        changeOrigin: true,
      },
    },
  },
}));
