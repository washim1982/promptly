import { createLogger, defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// @litert-lm/core ships sourcemap comments without the original sources, so Vite
// logs "Sourcemap ... points to missing source files". Harmless — filter it out.
const logger = createLogger();
const originalWarn = logger.warn;
const isSourcemapNoise = (msg: string) =>
  msg.includes('points to missing source files') ||
  /Sourcemap for .*@litert-lm/.test(msg);
logger.warn = (msg, opts) => {
  if (isSourcemapNoise(msg)) return;
  originalWarn(msg, opts);
};
logger.warnOnce = ((msg: string, opts: any) => {
  if (isSourcemapNoise(msg)) return;
  originalWarn(msg, opts);
}) as typeof logger.warnOnce;

// COOP/COEP are required to enable cross-origin isolation, which WebGPU/LiteRT-LM
// relies on for SharedArrayBuffer-backed memory. These headers are applied to the
// dev server and preview server; replicate them on your production host.
const crossOriginIsolation = {
  name: 'cross-origin-isolation',
  configureServer(server: any) {
    server.middlewares.use((_req: any, res: any, next: any) => {
      res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
      res.setHeader('Cross-Origin-Embedder-Policy', 'require-corp');
      next();
    });
  },
  configurePreviewServer(server: any) {
    server.middlewares.use((_req: any, res: any, next: any) => {
      res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
      res.setHeader('Cross-Origin-Embedder-Policy', 'require-corp');
      next();
    });
  },
};

// Optional web-search backend. Defaults to a local OrioSearch-style API on
// :8005; override with SEARCH_API_URL=... npm run dev
const SEARCH_API = process.env.SEARCH_API_URL || 'http://localhost:8005';

export default defineConfig({
  customLogger: logger,
  plugins: [react(), tailwindcss(), crossOriginIsolation],
  server: {
    port: process.env.PORT ? Number(process.env.PORT) : 5173,
    // Optional web-search backend (a Tavily-compatible API such as OrioSearch).
    // Chat, PDF Tools and local-only Research work without it; only the "web
    // research" toggles need it. Point elsewhere with SEARCH_API_URL.
    proxy: {
      '/api/search': {
        target: SEARCH_API,
        changeOrigin: true,
        rewrite: (p) => p.replace(/^\/api\/search/, '/search'),
      },
      // Deep Research claim verification -> content extraction endpoint.
      '/api/extract': {
        target: SEARCH_API,
        changeOrigin: true,
        rewrite: (p) => p.replace(/^\/api\/extract/, '/extract'),
      },
    },
  },
  // @litert-lm/core ships large wasm/worker assets; don't pre-bundle them.
  optimizeDeps: { exclude: ['@litert-lm/core'] },
  // Don't try to resolve the dependency's missing sourcemaps in dev.
  css: { devSourcemap: false },
});
