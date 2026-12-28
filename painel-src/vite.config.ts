import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  define: { 'process.env.NODE_ENV': '"production"' },
  build: {
    emptyOutDir: false,
    outDir: process.env.SAIDA ?? 'dist',
    lib: {
      entry: 'src/main.tsx',
      formats: ['iife'],
      name: 'PainelSereias',
      fileName: () => 'painel.js',
      cssFileName: 'painel',
    },
  },
});
