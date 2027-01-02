import { fileURLToPath, URL } from 'node:url';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { loadEnv } from 'vite';
import { defineConfig } from 'vitest/config';

export default defineConfig(({ mode }) => {
  // The proxy follows the same API_PORT as the server.
  const apiPort = loadEnv(mode, process.cwd(), '').API_PORT || 4000;

  return {
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
        '@server': fileURLToPath(new URL('./server', import.meta.url)),
      },
    },
    server: {
      proxy: {
        '/api': {
          target: `http://localhost:${apiPort}`,
          ws: true,
          rewrite: (path) => path.replace(/^\/api/, ''),
        },
      },
    },
    test: {
      include: ['tests/{client,server}/**/*.test.{ts,tsx}'],
      setupFiles: ['./tests/setup.ts'],
      coverage: {
        // Core business logic. Presentation is covered by component and E2E tests.
        include: [
          'server/{data,lib,routes,simulation}/**/*.ts',
          'src/{features,hooks,services,stores,utils}/**/*.{ts,tsx}',
        ],
        thresholds: { statements: 80 },
      },
    },
  };
});
