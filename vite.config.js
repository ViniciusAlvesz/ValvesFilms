import { defineConfig } from 'vite';

// base: './' → o build funciona em qualquer pasta do public_html (Hostinger).
export default defineConfig({
  base: './',
  build: { outDir: 'dist', assetsInlineLimit: 0 },
});
