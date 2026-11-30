import { defineConfig } from 'vite';
import tailwindcss from '@tailwindcss/vite';

// Vite config for click-calc — fast development server.
// Production builds still use `ng build` (Angular webpack/esbuild builder) for AOT
// template compilation and Angular-specific optimizations.
// Vite is used for rapid TypeScript/SCSS iteration during development.
export default defineConfig({
  plugins: [tailwindcss()],
  root: 'src',
  publicDir: '../public',
  build: {
    outDir: '../dist/calc-vite',
    emptyOutDir: true,
  },
  resolve: {
    alias: {
      '@': '/app',
    },
  },
  css: {
    preprocessorOptions: {
      scss: {
        additionalData: `@use "src/_theme-colors.scss" as *; @use "src/custom-theme.scss" as *;`,
      },
    },
  },
  server: {
    port: 4200,
    open: true,
  },
});
