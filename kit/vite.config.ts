import react from '@vitejs/plugin-react'
import { resolve } from 'node:path'
import { defineConfig } from 'vite'

const track = process.env.TRACK ?? 'frontend'
const root = resolve(import.meta.dirname, '..')

// The site's own pages load the tutor as one script, without a course.
const widget = defineConfig({
  base: './',
  plugins: [react()],
  build: { outDir: resolve(root, 'tutor/dist'), emptyOutDir: true, rolldownOptions: { input: 'src/widget.tsx', output: { entryFileNames: 'widget.js', assetFileNames: 'widget[extname]' } } },
})

const course = defineConfig({
  base: './',
  plugins: [react()],
  resolve: { alias: { '@track': resolve(root, track, 'content') } },
  build: { outDir: resolve(root, track, 'dist'), emptyOutDir: true },
  server: { port: 5190, fs: { allow: [root] } },
})

export default defineConfig(({ mode }) => (mode === 'widget' ? widget : course))
