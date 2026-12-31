import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { SOURCE, LANGS, fill, languageOf, localPath, messages } from '../../../lib/locales.mjs'
import { PUBLIC } from '../../../lib/paths.mjs'
import { esc } from '../html.mjs'
import { courseOf, guideOf, langsOf } from '../routes.mjs'
import { BRAND, at, describe } from './describe.mjs'

// The CSS keeps the old family names, so these two files answer to them.
// Display is Bricolage Grotesque and text is Inter, both under the SIL Open Font License (site/public/fonts).
const fonts = `<link rel="preload" href="/fonts/display.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/fonts/sans.woff2" as="font" type="font/woff2" crossorigin>
<style>@font-face{font-family:'Cabinet Grotesk';src:url(/fonts/display.woff2) format('woff2');font-weight:800;font-display:swap}@font-face{font-family:'Switzer';src:url(/fonts/sans.woff2) format('woff2');font-weight:400 600;font-display:swap}@font-face{font-family:'Switzer fallback';src:local('Arial');size-adjust:106.7%;ascent-override:90.8%;descent-override:22.6%;line-gap-override:0%}@font-face{font-family:'Cabinet Grotesk fallback';src:local('Arial Bold'),local('Arial');font-weight:800;size-adjust:92.5%;ascent-override:100.5%;descent-override:29.2%;line-gap-override:0%}</style>`
const icons = `<link rel="icon" href="/favicon.ico" sizes="32x32">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/manifest.webmanifest">`

// A page without a picture of its own uses the English one, then the picture of the first page.
const shareImage = (name, lang) => {
  const file =
    [`${name}-${lang}`, `${name}-${SOURCE}`, `home-${lang}`].find((n) => existsSync(join(PUBLIC, 'og', `${n}.jpg`))) ??
    `home-${SOURCE}`
  return at(`/og/${file}.jpg`)
}

export function seo(html, lang, route) {
  const end = html.indexOf('</head>')
  if (end < 0) return html
  route = route === '/index.html' ? '/' : route
  const page = describe(route, lang, html),
    course = courseOf(route),
    langs = langsOf(route)
  // The app shows a job that also has a page on the site. Search engines get the page on the site.
  const inApp = guideOf(route)?.area === 'interviews'
  const canonical = at(
    localPath(inApp ? route.replace('/interviews/', '/roles/') : route, langs.includes(lang) ? lang : SOURCE),
  )
  const title = route !== '/' && page.title.length + BRAND.length + 3 <= 65 ? `${page.title} | ${BRAND}` : page.title
  const text = messages(lang),
    image = shareImage(page.image, lang),
    alt = fill(text.shareImages.alt, { title: page.title, brand: BRAND })
  const org = { '@type': 'Organization', '@id': at('/#org'), name: BRAND, url: at('/'), logo: at('/icon-512.png') }
  const graph = [
    org,
    {
      '@type': 'WebSite',
      '@id': at('/#site'),
      name: BRAND,
      url: at('/'),
      inLanguage: LANGS,
      publisher: { '@id': org['@id'] },
    },
    ...(page.trail.length
      ? [
          {
            '@type': 'BreadcrumbList',
            itemListElement: [[text.pages.home.name, '/'], ...page.trail].map(([name, path], i) => ({
              '@type': 'ListItem',
              position: i + 1,
              name,
              item: at(localPath(path, lang)),
            })),
          },
        ]
      : []),
    ...(page.learn ? [{ ...page.learn, url: canonical, inLanguage: lang, isAccessibleForFree: true, image }] : []),
  ]
  const meta = (key, name, value) => `<meta ${key}="${name}" content="${esc(String(value))}">`
  let head = html
    .slice(0, end)
    .replace(
      /<title>[\s\S]*?<\/title>\n?|<meta name="description"[^>]*>\n?|<link rel="(?:canonical|icon|apple-touch-icon|manifest)"[^>]*>\n?|<link [^>]*fontshare\.com[^>]*>\n?/g,
      '',
    )
  const tags = [
    `<title>${esc(title)}</title>`,
    meta('name', 'description', page.description),
    ...(route === '/' ? [meta('name', 'google-site-verification', 'fHGzSwRT34v1jbvpGIyDGWosf23uvqWmExXOHo7CYC0')] : []),
    `<link rel="canonical" href="${canonical}">`,
    ...(inApp
      ? []
      : [
          ...langs.map((l) => `<link rel="alternate" hreflang="${l}" href="${at(localPath(route, l))}">`),
          `<link rel="alternate" hreflang="x-default" href="${at(route)}">`,
        ]),
    meta('property', 'og:type', page.learn ? 'article' : 'website'),
    meta('property', 'og:site_name', BRAND),
    meta('property', 'og:title', page.title),
    meta('property', 'og:description', page.description),
    meta('property', 'og:url', canonical),
    meta('property', 'og:locale', languageOf(lang).locale),
    ...langs.filter((l) => l !== lang).map((l) => meta('property', 'og:locale:alternate', languageOf(l).locale)),
    meta('property', 'og:image', image),
    meta('property', 'og:image:type', 'image/jpeg'),
    meta('property', 'og:image:width', 1200),
    meta('property', 'og:image:height', 630),
    meta('property', 'og:image:alt', alt),
    meta('name', 'twitter:card', 'summary_large_image'),
    meta('name', 'twitter:title', page.title),
    meta('name', 'twitter:description', page.description),
    meta('name', 'twitter:image', image),
    meta('name', 'twitter:image:alt', alt),
    ...(head.includes('name="theme-color"') ? [] : [meta('name', 'theme-color', '#dbe5fd')]),
    icons,
    // The course apps bring their own type.
    ...(course ? [] : [fonts]),
    `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c')}</script>`,
  ].join('\n')
  // The tags go right after the charset and viewport, before any style or script.
  head = head.replace(/(<meta name="viewport"[^>]*>\n?)/, (m) => `${m}${tags}\n`)
  if (!head.includes('<title>')) head += `${tags}\n`
  return head + html.slice(end)
}
