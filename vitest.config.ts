import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    environment: 'jsdom',
    css: { include: [/ui\/v2\.css/] },
    include: ['src/**/*.test.{ts,tsx}'],
  },
})
