// The public site runs no model. There a question opens in the reader's own Claude, with the page and the marked text.
export const hosted = document.documentElement.hasAttribute('data-hosted')

const LIMIT = 1800
const cut = (s: string) => (s.length > LIMIT ? `${s.slice(0, LIMIT)}…` : s)

export function handOver({ title, selection, question, lang = 'en' }: { title: string; selection?: string; question: string; lang?: string }) {
  const tr = lang === 'tr'
  const prompt = [
    tr ? `Şu sayfadan çalışıyorum: "${title}" ${location.href}` : `I am studying this page: "${title}" ${location.href}`,
    selection && `${tr ? 'İşaretlediğim yer' : 'I marked this part'}:\n"""\n${cut(selection)}\n"""`,
    cut(question),
    tr ? 'interviews bağlantın varsa önce search ile ilgili dersi bul ve oku. Yoksa bildiklerinle cevapla ve emin olmadığın yeri söyle.' : 'If the interviews connector is on, find the lesson with search and read it first. If not, answer from what you know and say where you are not sure.',
  ].filter(Boolean).join('\n\n')
  const url = `https://claude.ai/new?q=${encodeURIComponent(prompt).replace(/[()]/g, (c) => (c === '(' ? '%28' : '%29'))}`
  open(url, '_blank', 'noopener')
  return (tr
    ? `Kendi Claude'un yeni sekmede açıldı. Sekme gelmediyse [buradan aç](${url}). Kutu boşsa sorunu buradan kopyala:`
    : `Your own Claude is open in a new tab. If no tab opened, [open it here](${url}). If the box is empty, copy your question from here:`) + `\n\n\`\`\`\n${prompt.replaceAll('```', "'''")}\n\`\`\``
}
