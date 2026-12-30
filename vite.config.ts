import path from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'

function normalizeBase(raw?: string, fallback = '/'): string {
  const value = (raw ?? '').trim() || fallback
  const withLeading = value.startsWith('/') ? value : `/${value}`
  return withLeading.endsWith('/') ? withLeading : `${withLeading}/`
}

export default defineConfig(({ command }) => ({
  base: normalizeBase(
    process.env.VITE_BASE_PATH,
    command === 'build' ? '/HPBD-0702/' : '/',
  ),
  plugins: [vue(), tailwindcss()],
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, './src'),
    },
  },
  build: {
    outDir: 'docs',
    emptyOutDir: true,
  },
}))
