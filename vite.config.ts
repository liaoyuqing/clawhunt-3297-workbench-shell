import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { workbenchMockPlugin } from './src/mocks/vitePlugin';

export default defineConfig({
  plugins: [react(), workbenchMockPlugin()],
  server: { port: 5173 },
  preview: { port: 4173 },
  build: { outDir: 'dist', sourcemap: false },
  test: {
    environment: 'jsdom',
    globals: true,
    css: false,
    setupFiles: ['./src/test/setup.ts'],
    include: ['src/**/*.test.{ts,tsx}'],
    testTimeout: 15000,
  },
});
