export interface Word {
  w: string
  rank: number
  tags: string
  tr: string
  en: string
  ex: string
}

let words: Promise<Word[]> | null = null
let index: Map<string, Word> | null = null

export function loadWords() {
  words ??= fetch('./data/words.json')
    .then((r) => r.json() as Promise<[string, number, string, string, string, string?][]>)
    .then((rows) => {
      const list = rows.map(([w, rank, tags, tr, en, ex]) => ({ w, rank, tags, tr, en, ex: ex ?? '' }))
      index = new Map(list.map((x) => [x.w, x]))
      return list
    })
  return words
}

const IRREGULAR: Record<string, string> = {
  was: 'be',
  were: 'be',
  is: 'be',
  are: 'be',
  am: 'be',
  been: 'be',
  being: 'be',
  went: 'go',
  gone: 'go',
  did: 'do',
  done: 'do',
  does: 'do',
  had: 'have',
  has: 'have',
  made: 'make',
  said: 'say',
  took: 'take',
  taken: 'take',
  got: 'get',
  gotten: 'get',
  saw: 'see',
  seen: 'see',
  came: 'come',
  knew: 'know',
  known: 'know',
  thought: 'think',
  gave: 'give',
  given: 'give',
  found: 'find',
  told: 'tell',
  felt: 'feel',
  left: 'leave',
  brought: 'bring',
  began: 'begin',
  begun: 'begin',
  kept: 'keep',
  held: 'hold',
  wrote: 'write',
  written: 'write',
  stood: 'stand',
  heard: 'hear',
  meant: 'mean',
  met: 'meet',
  ran: 'run',
  paid: 'pay',
  sat: 'sit',
  spoke: 'speak',
  spoken: 'speak',
  lay: 'lie',
  led: 'lead',
  grew: 'grow',
  grown: 'grow',
  lost: 'lose',
  fell: 'fall',
  fallen: 'fall',
  sent: 'send',
  built: 'build',
  understood: 'understand',
  drew: 'draw',
  broke: 'break',
  broken: 'break',
  spent: 'spend',
  rose: 'rise',
  drove: 'drive',
  driven: 'drive',
  bought: 'buy',
  wore: 'wear',
  worn: 'wear',
  chose: 'choose',
  chosen: 'choose',
  sold: 'sell',
  taught: 'teach',
  caught: 'catch',
  fought: 'fight',
  threw: 'throw',
  thrown: 'throw',
  ate: 'eat',
  eaten: 'eat',
  slept: 'sleep',
  won: 'win',
  forgot: 'forget',
  forgotten: 'forget',
  flew: 'fly',
  flown: 'fly',
  drank: 'drink',
  children: 'child',
  men: 'man',
  women: 'woman',
  people: 'person',
  feet: 'foot',
  teeth: 'tooth',
  mice: 'mouse',
  better: 'good',
  best: 'good',
  worse: 'bad',
  worst: 'bad',
  mine: 'my',
  me: 'i',
  him: 'he',
  her: 'she',
  us: 'we',
  them: 'they',
}

export function candidates(raw: string) {
  const w = raw
    .toLowerCase()
    .replace(/[’‘]/g, "'")
    .replace(/^[^a-z]+|[^a-z]+$/g, '')
    .replace(/'s$/, '')
  const out = [w]
  if (IRREGULAR[w]) out.push(IRREGULAR[w])
  const add = (x: string) => x.length > 1 && out.push(x)
  if (w.endsWith('ies')) add(w.slice(0, -3) + 'y')
  if (w.endsWith('es')) add(w.slice(0, -2))
  if (w.endsWith('s')) add(w.slice(0, -1))
  if (w.endsWith('ied')) add(w.slice(0, -3) + 'y')
  if (w.endsWith('ed')) {
    add(w.slice(0, -2))
    add(w.slice(0, -1))
    if (w.at(-3) === w.at(-4)) add(w.slice(0, -3))
  }
  if (w.endsWith('ing')) {
    add(w.slice(0, -3))
    add(w.slice(0, -3) + 'e')
    if (w.at(-4) === w.at(-5)) add(w.slice(0, -4))
  }
  if (w.endsWith('ly')) add(w.slice(0, -2))
  if (w.endsWith('er')) add(w.slice(0, -2))
  if (w.endsWith('est')) add(w.slice(0, -3))
  return [...new Set(out)]
}

export async function localEntry(raw: string) {
  await loadWords()
  for (const c of candidates(raw)) {
    const e = index!.get(c)
    if (e) return e
  }
  return undefined
}

export interface Online {
  phonetic?: string
  audio?: string
  senses: { pos: string; def: string; example?: string }[]
  tr?: string
}

const CACHE = 'english-dict-cache-v1'
const cache: Record<string, Online> = (() => {
  try {
    return JSON.parse(localStorage.getItem(CACHE) ?? '{}')
  } catch {
    return {}
  }
})()

interface ApiEntry {
  phonetic?: string
  phonetics?: { text?: string; audio?: string }[]
  meanings?: { partOfSpeech: string; definitions: { definition: string; example?: string }[] }[]
}

export async function onlineEntry(word: string): Promise<Online> {
  const key = word.toLowerCase()
  if (cache[key]) return cache[key]
  const [def, tr] = await Promise.allSettled([
    fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(key)}`).then((r) =>
      r.ok ? (r.json() as Promise<ApiEntry[]>) : [],
    ),
    fetch(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(key)}&langpair=en|tr`).then(
      (r) => r.json() as Promise<{ responseData?: { translatedText?: string } }>,
    ),
  ])
  const entries = def.status === 'fulfilled' ? def.value : []
  const phon = entries.flatMap((e) => e.phonetics ?? [])
  const result: Online = {
    phonetic: entries.find((e) => e.phonetic)?.phonetic ?? phon.find((p) => p.text)?.text,
    audio: phon.find((p) => p.audio?.includes('-us'))?.audio || phon.find((p) => p.audio)?.audio || undefined,
    senses: entries
      .flatMap((e) => e.meanings ?? [])
      .flatMap((m) =>
        m.definitions.slice(0, 2).map((d) => ({ pos: m.partOfSpeech, def: d.definition, example: d.example })),
      )
      .slice(0, 5),
    tr: tr.status === 'fulfilled' ? tr.value.responseData?.translatedText : undefined,
  }
  if (def.status === 'fulfilled' && tr.status === 'fulfilled') {
    cache[key] = result
    localStorage.setItem(CACHE, JSON.stringify(cache))
  }
  return result
}

export const youglishUrl = (q: string, accent = 'us') =>
  `https://youglish.com/pronounce/${encodeURIComponent(q)}/english/${accent}`
export const cambridgeUrl = (w: string) =>
  `https://dictionary.cambridge.org/dictionary/english-turkish/${encodeURIComponent(w)}`
export const oxfordUrl = (w: string) =>
  `https://www.oxfordlearnersdictionaries.com/definition/english/${encodeURIComponent(w)}`
