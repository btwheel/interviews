import react from '@vitejs/plugin-react'
import { resolve } from 'node:path'
import { defineConfig } from 'vite'
import { REPO } from '../lib/repo.mjs'
import { translations } from './languages.ts'

const track = process.env.TRACK ?? 'frontend'
const root = resolve(import.meta.dirname, '..')

// The site's own pages load the tutor as one script, without a course.
const widget = defineConfig({
  base: './',
  plugins: [react()],
  build: {
    outDir: resolve(root, 'tutor/dist'),
    emptyOutDir: true,
    rolldownOptions: {
      input: 'src/widget.tsx',
      output: { entryFileNames: 'widget.js', assetFileNames: 'widget[extname]' },
    },
  },
})

const course = defineConfig({
  base: './',
  define: { __REPO__: JSON.stringify(REPO) },
  plugins: [react(), translations()],
  resolve: { alias: { '@track': resolve(root, 'courses', track, 'content') } },
  build: { outDir: resolve(root, 'courses', track, 'dist'), emptyOutDir: true },
  server: { port: 5190, fs: { allow: [root] } },
})

export default defineConfig(({ mode }) => (mode === 'widget' ? widget : course))
