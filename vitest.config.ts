import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    setupFiles: ['./vitest.setup.ts'],
    typecheck: { enabled: true, tsconfig: './tsconfig.test.json' },
    coverage: {
      provider: 'v8',
      include: ['src/**'],
      exclude: ['src/__tests__/**', 'src/index.ts', 'src/**/*.css'],
      thresholds: { lines: 80, branches: 80, functions: 80, statements: 80 },
    },
  },
})
