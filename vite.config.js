import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/worldbank': {
        target: 'https://search.worldbank.org',
        changeOrigin: true,
        secure: true,
        rewrite: (path) => path.replace(/^\/worldbank/, '/api/v3/wds'),
      },
    },
  },
});