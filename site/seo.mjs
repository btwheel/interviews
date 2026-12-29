import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { esc } from './esc.mjs'
import { workspaces } from './render.mjs'
import { businesses, jobs, localPath, publicRoutes } from './routes.mjs'
import { catalogue } from './tracks.mjs'

export const SITE_URL = (process.env.SITE_URL ?? 'https://breakthewheel.org').replace(/\/$/, '')
const BRAND = 'Break the Wheel'
const at = (path) => SITE_URL + path

// Each page: [title, description] per language. The brand is added when the title leaves room for it.
const fixed = {
  '/': ['home', {
    en: ['Break the wheel: interview practice with AI', 'Learn any job in plain words and practise its interview with your own AI. Free and open source. Job after job, until you can build something of your own.'],
    tr: ['Çarkı kır: AI ile mülakat pratiği', 'Her işi sade bir dille öğren, mülakatını kendi AI\'ınla çalış. Ücretsiz ve açık kaynak. İş iş ilerle, sonunda kendi işini kur.'],
  }],
  '/mission/': ['mission', {
    en: ['Our mission: leave the wheel, build your own', 'Change jobs, meet people, earn trust and take risks. Why we believe every job should prepare you for a business of your own.'],
    tr: ['Misyonumuz: çarktan çık, kendi işini kur', 'İş değiştir, insan tanı, güven kazan, risk al. Neden her işin seni kendi işine hazırlaması gerektiğine inanıyoruz.'],
  }],
  '/how/': ['how', {
    en: ['How it works: learn a job in four steps', 'Learn how the job thinks, do real work, say why, and know where you stand. The four steps behind every interview here.'],
    tr: ['Nasıl işler: bir işi dört adımda öğren', 'İşin nasıl düşündüğünü öğren, gerçek iş yap, nedenini anlat, nerede durduğunu bil. Buradaki her mülakatın dört adımı.'],
  }],
  '/ai/': ['ai', {
    en: ['Work with AI: ask the better question', 'How to ask AI the question that gets the better answer, where it fails, and what your own Claude can do here once it is connected.'],
    tr: ['AI ile çalış: daha iyi soruyu sor', 'AI\'dan daha iyi cevap getiren soru nasıl sorulur, AI nerede yanılır ve kendi Claude\'un buraya bağlanınca neler yapabilir.'],
  }],
  '/company/': ['company', {
    en: ['Company map: how every department works', 'Every department of a company on one map: the words, the questions, the sources and the prompts you need to start your own business.'],
    tr: ['Şirket haritası: her departman nasıl çalışır', 'Bir şirketin bütün departmanları tek haritada: kendi işini kurmak için gereken kelimeler, sorular, kaynaklar ve promptlar.'],
  }],
  '/roles/': ['roles', {
    en: ['{n} interview guides, one for each job', 'The rounds, the questions with strong answers, a real case, the numbers and the words for {n} jobs of a whole company.'],
    tr: ['{n} iş için mülakat rehberi', 'Bir şirketteki {n} iş için mülakat turları, güçlü cevaplı sorular, gerçek bir vaka, sayılar ve işin kelimeleri.'],
  }],
  '/interviews/': ['interviews', {
    en: ['All interviews: choose your next job', 'Pick a job or a full course, connect your own Claude and practise one question at a time. No account, no ads, no paid plan.'],
    tr: ['Tüm mülakatlar: sıradaki işini seç', 'Bir iş ya da kapsamlı bir kurs seç, kendi Claude\'unu bağla, her seferinde tek soruyla çalış. Hesap yok, reklam yok, ücretli plan yok.'],
  }],
  '/business/': ['business', {
    en: ['Start a business with AI: guides by type', 'Pick a kind of business and see what you sell, how to test it in one week, what AI does and what stays with you.'],
    tr: ['AI ile iş kur: iş türüne göre rehberler', 'Bir iş türü seç; ne sattığını, bir haftada nasıl deneyeceğini, AI\'ın ne yaptığını ve sana ne kaldığını gör.'],
  }],
}

const courseMeta = {
  ceo: 'CEO interview course: direction, money, people',
  frontend: 'Frontend Engineer interview course',
  backend: 'Backend Engineer interview course',
  'ai-fluency': 'AI Fluency course: direct AI, check its work',
  algorithms: 'Algorithms course: from Big-O to graphs',
  'data-platform': 'Data Platform Engineer interview course',
  english: 'English course from A1 to C1',
}

const json = (...p) => JSON.parse(readFileSync(join(import.meta.dirname, ...p), 'utf8'))
const guide = (kind, id, lang) => json(kind, lang === 'tr' && existsSync(join(import.meta.dirname, kind, 'tr', `${id}.json`)) ? `tr/${id}.json` : `${id}.json`)
const fit = (line, tails) => `${line} ${tails.find((t) => line.length + t.length < 160) ?? ''}`.trim()
const short = (text) => (text.length <= 160 ? text : text.slice(0, 160).replace(/^([\s\S]*[.!?])\s[\s\S]*$/, '$1'))

const home = { en: 'Home', tr: 'Ana sayfa' }
const crumbNames = {
  '/roles/': { en: 'Jobs', tr: 'İşler' }, '/interviews/': { en: 'All interviews', tr: 'Tüm mülakatlar' },
  '/business/': { en: 'Business guides', tr: 'İş rehberleri' }, '/company/': { en: 'Company map', tr: 'Şirket haritası' },
  '/mission/': { en: 'Our mission', tr: 'Misyonumuz' },
  '/how/': { en: 'How it works', tr: 'Nasıl işler' }, '/ai/': { en: 'Work with AI', tr: 'AI ile çalış' },
}

function describe(route, lang, html) {
  const tr = lang === 'tr'
  if (fixed[route]) {
    const [image, text] = fixed[route], fill = (s) => s.replaceAll('{n}', jobs().length)
    return { image, title: fill(text[lang][0]), description: fill(text[lang][1]), trail: route === '/' ? [] : [[crumbNames[route][lang], route]] }
  }
  const [, area, id] = /^\/(roles|interviews|business)\/([a-z-]+)\/$/.exec(route) ?? []
  if (id && area !== 'business' && jobs().includes(id)) {
    const r = guide('roles', id, lang), app = area === 'interviews'
    return {
      image: `role-${id}`,
      title: app ? (tr ? `${r.title} mülakatını AI ile çalış` : `Practise the ${r.title} interview with AI`) : (tr ? `${r.title} mülakat soruları ve cevapları` : `${r.title} interview questions and answers`),
      description: app
        ? fit(tr ? `${r.title} sorularını tek tek cevapla, sonra gerçek bir vaka çöz.` : `Answer ${r.title} questions one at a time, then work a real case.`, [r.line])
        : fit(r.line, tr ? ['Mülakat turları, güçlü cevaplı sorular, gerçek bir vaka ve işin kelimeleri.', 'Turlar, sorular, cevaplar ve vaka.'] : ['Rounds, questions with strong answers, a real case and the words of the job.', 'Rounds, questions, answers and a case.']),
      trail: [[crumbNames[`/${area}/`][lang], `/${area}/`], [r.title, route]],
      learn: { '@type': 'LearningResource', name: r.title, learningResourceType: tr ? 'Mülakat rehberi' : 'Interview guide', teaches: r.line },
    }
  }
  if (area === 'business' && businesses().includes(id)) {
    const b = guide('business', id, lang)
    return {
      image: `business-${id}`,
      title: tr ? `${b.title}: AI ile nasıl kurulur` : `${b.title}: how to start it with AI`,
      description: fit(b.line, tr ? ['Bir haftalık deneme, ilk ödeme, riskler ve AI\'ın payı.', 'Bir haftalık deneme ve riskler.'] : ['A one week test, the first payment, the risks and what AI does.', 'A one week test and the risks.']),
      trail: [[crumbNames['/business/'][lang], '/business/'], [b.title, route]],
      learn: { '@type': 'LearningResource', name: b.title, learningResourceType: tr ? 'İş rehberi' : 'Business guide', teaches: b.line },
    }
  }
  const course = workspaces().find((w) => route === `/${w.slug}/`)
  if (course) {
    const name = catalogue[course.slug]?.title ?? course.title, description = short(course.summary)
    return {
      image: `course-${course.slug}`, title: courseMeta[course.slug] ?? `${name} course`, description,
      trail: [[crumbNames['/interviews/'].en, '/interviews/'], [name, route]],
      learn: { '@type': 'Course', name, description, provider: { '@id': at('/#org') } },
    }
  }
  // Pages this file does not know, such as a community course, keep what their template wrote.
  const title = /<title>([^<]*?)(?: \| Break the Wheel)?<\/title>/.exec(html)?.[1] ?? BRAND
  const lead = /<p class="lead">([^<]*)<\/p>/.exec(html)?.[1] ?? /<meta name="description" content="([^"]*)"/.exec(html)?.[1] ?? fixed['/'][1][lang][1]
  return { image: 'interviews', title: unescape_(title), description: short(unescape_(lead)), trail: [[unescape_(title), route]] }
}
const unescape_ = (s) => s.replace(/&(amp|lt|gt|quot|#39);/g, (m, e) => ({ amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'" })[e])

// The CSS keeps the old family names, so these two files answer to them.
// Display is Bricolage Grotesque and text is Inter, both under the SIL Open Font License (site/fonts).
const fonts = `<link rel="preload" href="/fonts/display.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/fonts/sans.woff2" as="font" type="font/woff2" crossorigin>
<style>@font-face{font-family:'Cabinet Grotesk';src:url(/fonts/display.woff2) format('woff2');font-weight:800;font-display:swap}@font-face{font-family:'Switzer';src:url(/fonts/sans.woff2) format('woff2');font-weight:400 600;font-display:swap}@font-face{font-family:'Switzer fallback';src:local('Arial');size-adjust:106.7%;ascent-override:90.8%;descent-override:22.6%;line-gap-override:0%}@font-face{font-family:'Cabinet Grotesk fallback';src:local('Arial Bold'),local('Arial');font-weight:800;size-adjust:92.5%;ascent-override:100.5%;descent-override:29.2%;line-gap-override:0%}</style>`
const icons = `<link rel="icon" href="/favicon.ico" sizes="32x32">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/manifest.webmanifest">`

export function seo(html, lang, route) {
  const end = html.indexOf('</head>')
  if (end < 0) return html
  route = route === '/index.html' ? '/' : route
  const page = describe(route, lang, html)
  const app = /^\/interviews\/[a-z-]+\/$/.test(route) && page.image.startsWith('role-')
  const canonical = at(localPath(app ? route.replace('/interviews/', '/roles/') : route, lang))
  const langs = workspaces().some((w) => route === `/${w.slug}/`) ? ['en'] : ['en', 'tr']
  const title = route !== '/' && page.title.length + BRAND.length + 3 <= 65 ? `${page.title} | ${BRAND}` : page.title
  const image = at(`/og/${existsSync(join(import.meta.dirname, 'og', 'img', `${page.image}-${lang}.jpg`)) ? page.image : 'home'}-${lang}.jpg`)
  const alt = lang === 'tr' ? `${page.title}. ${BRAND} kurdu ile.` : `${page.title}. With the ${BRAND} wolf.`
  const org = { '@type': 'Organization', '@id': at('/#org'), name: BRAND, url: at('/'), logo: at('/icon-512.png') }
  const graph = [
    org,
    { '@type': 'WebSite', '@id': at('/#site'), name: BRAND, url: at('/'), inLanguage: ['en', 'tr'], publisher: { '@id': org['@id'] } },
    ...(page.trail.length ? [{ '@type': 'BreadcrumbList', itemListElement: [[home[lang], '/'], ...page.trail].map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: at(localPath(path, lang)) })) }] : []),
    ...(page.learn ? [{ ...page.learn, url: canonical, inLanguage: lang, isAccessibleForFree: true, image }] : []),
  ]
  const meta = (key, name, value) => `<meta ${key}="${name}" content="${esc(String(value))}">`
  let head = html.slice(0, end)
    .replace(/<title>[\s\S]*?<\/title>\n?|<meta name="description"[^>]*>\n?|<link rel="(?:canonical|icon|apple-touch-icon|manifest)"[^>]*>\n?|<link [^>]*fontshare\.com[^>]*>\n?/g, '')
  const tags = [
    `<title>${esc(title)}</title>`,
    meta('name', 'description', page.description),
    `<link rel="canonical" href="${canonical}">`,
    ...(app ? [] : [...langs.map((l) => `<link rel="alternate" hreflang="${l}" href="${at(localPath(route, l))}">`), `<link rel="alternate" hreflang="x-default" href="${at(route)}">`]),
    meta('property', 'og:type', page.learn ? 'article' : 'website'),
    meta('property', 'og:site_name', BRAND),
    meta('property', 'og:title', page.title),
    meta('property', 'og:description', page.description),
    meta('property', 'og:url', canonical),
    meta('property', 'og:locale', lang === 'tr' ? 'tr_TR' : 'en_US'),
    ...(langs.length > 1 ? [meta('property', 'og:locale:alternate', lang === 'tr' ? 'en_US' : 'tr_TR')] : []),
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
    ...(workspaces().some((w) => route === `/${w.slug}/`) ? [] : [fonts]),
    `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c')}</script>`,
  ].join('\n')
  // The tags go right after the charset and viewport, before any style or script.
  head = head.replace(/(<meta name="viewport"[^>]*>\n?)/, (m) => `${m}${tags}\n`)
  if (!head.includes('<title>')) head += `${tags}\n`
  return head + html.slice(end)
}

export function sitemap() {
  const urls = publicRoutes().filter((p) => p.indexed).map((p) => {
    const alternates = p.langs.length > 1 ? [...p.langs.map((l) => [l, localPath(p.route, l)]), ['x-default', p.route]] : []
    return `<url><loc>${at(p.path)}</loc>${alternates.map(([l, path]) => `<xhtml:link rel="alternate" hreflang="${l}" href="${at(path)}"/>`).join('')}</url>`
  })
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join('\n')}\n</urlset>\n`
}

export const robots = () => `User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: ${at('/sitemap.xml')}\n`

export function llms() {
  const link = (title, path, line) => `- [${title}](${at(path)}): ${line}`
  const list = (route) => { const [, text] = fixed[route]; return link(text.en[0].replaceAll('{n}', jobs().length), route, text.en[1].replaceAll('{n}', jobs().length)) }
  return [
    `# ${BRAND}`,
    '',
    `> Free, open source interview preparation. Learn any job in plain words and practise its interview with your own AI. Pages are in English, and under /tr/ in Turkish.`,
    '', '## Start here', '', ...Object.keys(fixed).map(list),
    '', '## Job interview guides', '', ...jobs().map((id) => { const r = guide('roles', id, 'en'); return link(r.title, `/roles/${id}/`, r.line) }),
    '', '## Business guides', '', ...businesses().map((id) => { const b = guide('business', id, 'en'); return link(b.title, `/business/${id}/`, b.line) }),
    '', '## Courses', '', ...publicRoutes().filter((p) => p.langs.length === 1).map((p) => { const w = workspaces().find((x) => p.route === `/${x.slug}/`); return link(catalogue[w.slug]?.title ?? w.title, p.path, w.summary) }),
    '',
  ].join('\n')
}
