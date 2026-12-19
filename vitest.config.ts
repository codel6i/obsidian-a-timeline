import { defineConfig } from 'vitest/config';
import { fileURLToPath } from 'node:url';

export default defineConfig({
  test: {
    dir: 'tests',
    environment: 'node',
    setupFiles: [fileURLToPath(new URL('./tests/setup/obsidian-dom.ts', import.meta.url))],
  },
  resolve: {
    alias: {
      obsidian: fileURLToPath(new URL('./tests/stubs/obsidian.ts', import.meta.url)),
    },
  },
});
