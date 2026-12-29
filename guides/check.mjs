// Checks the shape and limits of every guide and of its translations.
//   node guides/check.mjs [roles|business|company] [id ...] [--links]
// --links also opens every source page and looks for the evidence on it. It needs: cd platform && npm ci
import { LANGS, SOURCE, languageOf } from '../lib/locales.mjs'
import { guideFile, hasGuide } from '../lib/guides.mjs'
import { readFileSync } from 'node:fs'
import * as business from './business/rules.mjs'
import * as company from './company/rules.mjs'
import * as roles from './roles/rules.mjs'

const kinds = { roles, business, company }
const args = process.argv.slice(2),
  names = args.filter((arg) => !arg.startsWith('--'))
const chosen = Object.hasOwn(kinds, names[0]) ? [names.shift()] : Object.keys(kinds)
const problems = []

const FILLER = /\b(delve|leverage|robust|seamless|game.changer|crucial|landscape|synergy|holistic)\b/i
const count = (text) => text.split(/\s+/).filter(Boolean).length

// The words a rules file is written with. Word limits hold for English only, because languages differ in length.
function ruler(at, lang) {
  const fail = (key, problem) => problems.push(`${at}.${key}: ${problem}`)
  const written = (key, value) => (typeof value === 'string' && value.trim() ? true : (fail(key, 'missing'), false))
  const style = (key, value) => {
    if (/[—–→]| - /.test(value)) fail(key, 'no dashes or arrows as punctuation')
    const filler = lang === SOURCE && FILLER.exec(value)
    if (filler) fail(key, `filler word "${filler[0]}"`)
  }
  return {
    fail,
    count,
    words(key, value, min, max) {
      if (!written(key, value)) return
      const n = count(value)
      if (lang === SOURCE && (n < min || n > max)) fail(key, `${n} words, needs ${min} to ${max}`)
      style(key, value)
    },
    chars(key, value, max) {
      if (!written(key, value)) return
      if (value.length > max) fail(key, `${value.length} characters, at most ${max}`)
      style(key, value)
    },
    list(key, value, min, max, each) {
      if (!Array.isArray(value) || value.length < min || value.length > max)
        return fail(key, `${value?.length ?? 'no'} entries, needs ${min} to ${max}`)
      value.forEach((entry, i) => each(`${key}.${i}`, entry))
    },
    prompt(key, value) {
      if (!/\[[^\]]+\]/.test(value ?? '')) fail(key, 'needs [brackets] to fill in')
    },
    source(key, { url, evidence }) {
      if (!/^https:\/\//.test(url ?? '')) fail(`${key}.url`, 'https only')
      const n = count(evidence ?? '')
      if (n < 5 || n > 30) fail(`${key}.evidence`, `${n} words copied from the page, needs 5 to 30`)
    },
  }
}

// A translation has the same shape as English, so both are walked together. `fixed` names the values that never change.
function compare(at, source, translated, fixed) {
  if (Array.isArray(source)) {
    if (!Array.isArray(translated) || source.length !== translated.length)
      return problems.push(`${at}: ${source.length} entries in English, ${translated?.length ?? 'none'} here`)
    return source.forEach((entry, i) => compare(`${at}.${i}`, entry, translated[i], fixed))
  }
  if (source && typeof source === 'object') {
    for (const key of new Set([...Object.keys(source), ...Object.keys(translated ?? {})]))
      compare(`${at}.${key}`, source[key], translated?.[key], fixed)
    return
  }
  if (typeof source !== typeof translated) return problems.push(`${at}: missing or extra`)
  if (fixed.test(at)) return source !== translated && problems.push(`${at}: must stay as in English`)
  if (typeof source === 'string' && source.length > 60 && source === translated && !/\.sources\./.test(at))
    problems.push(`${at}: not translated`)
}

async function checkSources(at, guide) {
  const [{ readPage }, { hasEvidence }] = await Promise.all([
    import('../platform/net.mjs'),
    import('../platform/content.mjs'),
  ])
  await Promise.all(
    (guide.sources ?? []).map(async ({ url, evidence }) => {
      try {
        const page = await readPage(url)
        if (!hasEvidence(page.text, evidence)) problems.push(`${at}: evidence is not on ${url} (status ${page.status})`)
      } catch (e) {
        problems.push(`${at}: ${url}: ${e.message}`)
      }
    }),
  )
}

const checked = []
for (const kind of chosen) {
  const { all, check, fixed } = kinds[kind],
    ids = names.length ? names : all
  for (const id of ids) {
    const guides = {}
    for (const lang of LANGS) {
      if (lang !== SOURCE && !hasGuide(kind, id, lang)) continue
      const at = [kind, ...(lang === SOURCE ? [] : [lang]), id].join('/')
      try {
        const guide = (guides[lang] = JSON.parse(readFileSync(guideFile(kind, id, lang), 'utf8'))),
          rule = ruler(at, lang)
        if (guide.id !== id) rule.fail('id', `is ${guide.id}`)
        check(guide, rule)
        if (lang !== SOURCE && guides[SOURCE]) compare(at, guides[SOURCE], guide, fixed)
      } catch (e) {
        problems.push(`${at}: ${e.message}`)
      }
    }
    if (args.includes('--links') && guides[SOURCE]) await checkSources(`${kind}/${id}`, guides[SOURCE])
  }
  const missing = LANGS.filter((lang) => lang !== SOURCE)
    .map((lang) => [languageOf(lang).english, ids.filter((id) => !hasGuide(kind, id, lang)).length])
    .filter(([, n]) => n)
  checked.push(`${ids.length} ${kind} guides${missing.map(([language, n]) => `, ${n} without ${language}`).join('')}`)
}
console.log(problems.join('\n') || `ok: ${checked.join('; ')}`)
process.exitCode = problems.length ? 1 : 0
