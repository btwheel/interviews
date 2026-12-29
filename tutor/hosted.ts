import { fill, wordsOf } from './words'

// The public site runs no model. There a question opens in the reader's own Claude, with the page and the marked text.
export const hosted = document.documentElement.hasAttribute('data-hosted')

const LIMIT = 1800
const cut = (s: string) => (s.length > LIMIT ? `${s.slice(0, LIMIT)}…` : s)

export function handOver({
  title,
  selection,
  question,
  lang = 'en',
}: {
  title: string
  selection?: string
  question: string
  lang?: string
}) {
  const w = wordsOf('handOver', lang)
  const prompt = [
    fill(w.studying, { title, url: location.href }),
    selection && `${w.marked}:\n"""\n${cut(selection)}\n"""`,
    cut(question),
    w.search,
  ]
    .filter(Boolean)
    .join('\n\n')
  const url = `https://claude.ai/new?q=${encodeURIComponent(prompt).replace(/[()]/g, (c) => (c === '(' ? '%28' : '%29'))}`
  open(url, '_blank', 'noopener')
  return `${fill(w.opened, { url })}\n\n\`\`\`\n${prompt.replaceAll('```', "'''")}\n\`\`\``
}
