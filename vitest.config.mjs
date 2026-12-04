import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'jsdom',
    include: ['tests/frontend/**/*.test.js'],
    environmentOptions: {
      jsdom: { url: 'http://127.0.0.1:8765/' },
    },
  },
});
