import { defineConfig } from 'vite';
import pkg from './package.json' with { type: 'json' };

// GitHub Pages serves the site from /<repo>/, so the production base must match the repo name.
// Override with VITE_BASE (for example VITE_BASE=/ for a custom domain).
export default defineConfig(({ command, isPreview }) => ({
  base: command === 'build' || isPreview ? (process.env.VITE_BASE ?? '/nOS/') : '/',
  // Three.js on its own is ~550 kB minified, so the default 500 kB warning is just noise.
  build: { chunkSizeWarningLimit: 1000 },
  define: {
    __APP_VERSION__: JSON.stringify(pkg.version),
  },
}));
