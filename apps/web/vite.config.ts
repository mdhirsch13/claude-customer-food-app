import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

const API_URL = process.env.API_URL ?? 'http://localhost:3001';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    // In development the API runs as its own process, so Vite forwards these paths to it.
    proxy: { '/api': API_URL, '/images': API_URL },
  },
});
