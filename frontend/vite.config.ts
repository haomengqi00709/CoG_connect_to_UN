import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  // Pre-bundle CJS packages so Vite converts them to ESM correctly.
  // Without this, CJS default exports (like Highcharts) arrive as objects
  // instead of the expected constructor/component.
  optimizeDeps: {
    include: [
      'highcharts',
      'highcharts-react-official',
      'highcharts/modules/funnel',
      'highcharts/modules/treemap',
      'highcharts/modules/sankey',
      'highcharts/modules/map',
    ],
  },
  server: {
    port: 3002,
    open: false,
    // React Fast Refresh (HMR) — components update in-place without losing state.
    // Full-page reload is triggered automatically for non-component changes (CSS, config).
    hmr: {
      overlay: true, // show errors as an overlay in the browser
    },
    watch: {
      // Also watch the shared/types package so the frontend reloads when shared types change
      ignored: ['!**/shared/types/**'],
    },
    proxy: {
      '/api': {
        target: 'http://localhost:3000',
        changeOrigin: true,
        // /api/openapi.yaml is also proxied here — covers Scalar spec fetch
        configure: (proxy) => {
          proxy.on('error', () => {
            /* backend not ready yet — silently retry */
          });
        },
      },
      // Proxy /health so the frontend health check widget works in dev.
      '/health': {
        target: 'http://localhost:3000',
        changeOrigin: true,
      },
    },
  },
  build: {
    outDir: 'build',
    sourcemap: true,
  },
  envPrefix: 'VITE_',
});
