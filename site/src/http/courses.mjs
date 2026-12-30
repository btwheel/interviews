import { readFileSync } from 'node:fs'
import { extname, join, sep } from 'node:path'
import { appDir, courses } from '../../../lib/courses.mjs'
import { SOURCE } from '../../../lib/locales.mjs'
import { seo } from '../seo/head.mjs'
import { withOutline } from '../seo/outline.mjs'
import { fileIn, redirect, send, sendFile, sendText, typeOf } from './files.mjs'

// The built app of a course under /<slug>/. The app has its own routes, so an address without a file gets its index.html.
export function serveCourse(req, res, path) {
  const [, slug, ...rest] = path.split('/')
  const course = courses().find((c) => c.slug === slug)
  if (!course) return sendText(res, 404, 'Not found')
  if (!rest.length) return redirect(res, `/${slug}/`)
  const app = appDir(course),
    file = fileIn(app, rest.join('/'))
  if (file && file !== join(app, 'index.html'))
    return sendFile(
      req,
      res,
      file,
      file.includes(`${sep}assets${sep}`) ? 'public, max-age=31536000, immutable' : undefined,
    )
  if (!file && extname(path)) return sendText(res, 404, 'Not found')
  const index = fileIn(app, 'index.html')
  if (!index) return sendText(res, 503, 'This course is not built yet. Run: npm run build')
  send(req, res, seo(withOutline(readFileSync(index, 'utf8'), course), SOURCE, `/${slug}/`), {
    'content-type': typeOf(index),
    'cache-control': 'no-cache',
  })
}
