import { copyFile } from 'node:fs/promises'
import { defineConfig } from 'tsup'

export default defineConfig({
  entry: ['src/index.ts'],
  format: ['esm', 'cjs'],
  dts: true,
  clean: true,
  sourcemap: true,
  external: ['react', 'react-dom'],
  // esbuild drops directives inside bundled modules, so the whole bundle gets one.
  banner: { js: "'use client'" },
  // The stylesheet is opt-in, so nothing imports it and tsup won't emit it. Copy it as is.
  onSuccess: () => copyFile('src/style.css', 'dist/style.css'),
})
