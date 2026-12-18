import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { cloudflare } from '@cloudflare/vite-plugin';

export default defineConfig(({ mode }) => ({
  plugins:
    mode === 'test' || process.env.VITEST
      ? [react(), tailwindcss()]
      : [react(), tailwindcss(), cloudflare()],
  base: '/',
  test: {
    environment: 'jsdom',
  },
}));
