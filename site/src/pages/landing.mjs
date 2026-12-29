import { createHash } from 'node:crypto'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { groups } from '../../../guides/business/list.mjs'
import { districts } from '../../../guides/company/list.mjs'
import { businessIds, roleIds, rolesNamed } from '../../../lib/guides.mjs'
import { HERO, PUBLIC } from '../../../lib/paths.mjs'
import { skyline } from '../drawings/buildings.mjs'
import { shop } from '../drawings/shops.mjs'
import { esc } from '../html.mjs'
import { template } from '../template.mjs'

const IMAGES = join(PUBLIC, 'images')
const front = [
  'growth-manager',
  'devops-engineer',
  'product-designer',
  'seo-specialist',
  'product-manager',
  'data-analyst',
  'account-executive',
  'security-engineer',
  'brand-manager',
  'recruiter',
  'financial-analyst',
  'chief-of-staff',
]
const fallbackHero = `<section class="plain-hero" id="top"><div class="wrap"><h1>Break the wheel.</h1><p>Leap from job to job like a wolf, gather your pack, and build something of your own.</p><a class="btn" href="/interviews/">Open the interviews</a></div></section>`

const street = () =>
  businessIds()
    .map((id) => `<span data-g="${groups.find((g) => g.ids.includes(id)).id}">${shop(id)}</span>`)
    .join('')

// The pictures keep their names when they are drawn again, so the page asks for them with a version.
const artVersion = () => {
  const hash = createHash('sha1')
  for (const file of readdirSync(IMAGES)
    .filter((n) => /^(climb|wolf)-/.test(n))
    .sort())
    hash.update(readFileSync(join(IMAGES, file)))
  return hash.digest('hex').slice(0, 8)
}

export function landing(lang) {
  const hero = (file) => join(HERO, file)
  const own = existsSync(hero('hero.html'))
  return template('index.html')
    .replace('<!--JOBS-->', String(roleIds().length))
    .replace('<!--JOB-LIST-->', () =>
      rolesNamed(front, lang)
        .map((r) => `    <li><a href="/roles/${r.id}/">${esc(r.title)}</a></li>`)
        .join('\n'),
    )
    .replace('<!--SHOPS-->', () => street())
    .replace('<!--SHOP-COUNT-->', String(businessIds().length))
    .replace('<!--SKYLINE-->', () => skyline())
    .replace('<!--ROOMS-->', String(districts.flatMap((d) => d.rooms).length))
    .replace('<!--HERO-CSS-->', () => (own ? `<style>${readFileSync(hero('hero.css'), 'utf8')}</style>` : ''))
    .replace('<!--HERO-JS-->', () =>
      own ? `<script type="module">${readFileSync(hero('hero.js'), 'utf8')}</script>` : '',
    )
    .replace('<!--HERO-->', () =>
      own ? readFileSync(hero('hero.html'), 'utf8').replace('<!--ART-->', artVersion()) : fallbackHero,
    )
}
