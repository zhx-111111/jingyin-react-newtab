import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// 产物全部打包为自托管的 JS/CSS，便于直接作为 MV3 扩展页面加载（CSP script-src 'self'）。
export default defineConfig({
  plugins: [react()],
  base: '/lanqi-react/',
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    sourcemap: false,
    chunkSizeWarningLimit: 1000,
  },
});
