import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { esc } from './esc.mjs'
import { page } from './render.mjs'
import { rolesNamed } from './roles.mjs'
import { all, groups } from './business/list.mjs'
import { shop } from './business/shops.mjs'

export { groups }
const dir = join(import.meta.dirname, 'business')
const file = (id, lang) => [...(lang === 'tr' ? [join(dir, 'tr', `${id}.json`)] : []), join(dir, `${id}.json`)].find(existsSync)
export const hasBusiness = (id) => all.includes(id) && existsSync(join(dir, `${id}.json`))
export const loadBusiness = (id, lang) => ({ ...JSON.parse(readFileSync(file(id, lang), 'utf8')), id })
export const businessCount = () => all.filter(hasBusiness).length
export const street = () => all.filter(hasBusiness).map((id) => `<span data-g="${groups.find((g) => g.ids.includes(id)).id}">${shop(id)}</span>`).join('')
const ul = (items, tag = 'ul') => `<${tag}>${items.map((x) => `<li>${esc(x)}</li>`).join('')}</${tag}>`

const choose = {
  en: `Help me find a business I can start. Do not praise me and do not promise income.

First ask me these questions, one at a time, and wait for my answer:
1. What work have I done, and what do people already ask me for help with?
2. Who do I know that would answer my message this week?
3. How many hours a week and how much money can I lose without harm?
4. What would I still want to do on a bad day?

If you are connected to break-the-wheel, call list_businesses and read the guides that fit. Then name the two that fit me best and the one I should leave alone, each with your reason. For the best one, plan a test for the next seven days that ends with asking a real person for a payment.`,
  tr: `Başlayabileceğim bir iş bulmama yardım et. Beni övme, gelir sözü verme.

Önce bana şunları tek tek sor ve cevabımı bekle:
1. Bugüne kadar hangi işleri yaptım, insanlar benden zaten ne için yardım istiyor?
2. Bu hafta mesajıma cevap verecek kimleri tanıyorum?
3. Haftada kaç saat ayırabilirim, ne kadar para kaybetsem sarsılmam?
4. Kötü bir günde bile yapmak isteyeceğim iş ne?

break-the-wheel'a bağlıysan list_businesses'i çağır ve bana uyan rehberleri oku. Sonra bana en çok uyan iki işi ve uzak durmam gereken bir işi nedenleriyle söyle. En uygun olan için önümüzdeki yedi güne bir deneme planla. Deneme, gerçek bir insandan ödeme istememle bitsin.`,
}

export function businessIndex(lang) {
  const shops = groups.map((g) => ({ ...g, ids: g.ids.filter(hasBusiness) })).filter((g) => g.ids.length).map((g) => `<section class="row" data-g="${g.id}" aria-labelledby="g-${g.id}"><h2 id="g-${g.id}">${esc(g[lang])}</h2>
  <ul>${g.ids.map((id) => { const b = loadBusiness(id, lang); return `<li><a href="/business/${id}/">${shop(id)}<b>${esc(b.title)}</b><span>${esc(b.line)}</span></a></li>` }).join('')}</ul></section>`).join('\n')
  return page('business.html').replaceAll('<!--COUNT-->', String(businessCount())).replace('<!--SHOPS-->', () => shops).replace('<!--CHOOSE-->', () => esc(choose[lang]))
}

const parts = [['sell', 'What you sell'], ['fit', 'Is it for you?'], ['test', 'The one week test'], ['steps', 'Six steps'], ['trust', 'Trust'], ['money', 'Money'], ['risks', 'How it dies'], ['ai', 'Work with AI'], ['law', 'Law'], ['jobs', 'Learn it while paid']]

export function businessPage(id, lang) {
  const b = loadBusiness(id, lang), group = groups.find((g) => g.ids.includes(id)), jobs = rolesNamed(b.jobs, lang)
  const shown = all.filter(hasBusiness), next = [...group.ids.filter(hasBusiness).filter((x) => x !== id), shown[(shown.indexOf(id) + 1) % shown.length]].filter((x, i, a) => x !== id && a.indexOf(x) === i).slice(0, 4)
  const body = `<header class="front" data-g="${group.id}">
  <div class="front-in"><div><h1>${esc(b.title)}</h1><p class="lead">${esc(b.line)}</p>
  <div class="front-go"><a class="btn" href="#test">Start the one week test</a><a href="#ai">Take the prompt</a></div></div>
  ${shop(id)}</div>
</header>
<div class="desk" data-g="${group.id}" data-business="${id}">
<nav class="rail" aria-label="On this page"><ol>${parts.map(([k, n]) => `<li><a href="#${k}">${n}</a></li>`).join('')}</ol></nav>
<div class="talk-side">
  <section id="sell"><h2>What you sell</h2><p class="real">${esc(b.sell)}</p><h3>What AI changed</h3><p>${esc(b.now)}</p></section>
  <section id="fit"><h2>Is it for you?</h2><div class="fit"><div><h3>You have a head start if</h3>${ul(b.fit.good)}</div><div><h3>Choose something else if</h3>${ul(b.fit.bad)}</div></div></section>
  <section id="test"><h2>Test it in one week</h2><p class="hint">Before a name, a logo or a company. Tick what you did. It stays in this browser.</p>
    <ol class="week">${b.test.do.map((x) => `<li><label><input type="checkbox"><span>${esc(x)}</span></label></li>`).join('')}</ol>
    <dl class="verdict"><div><dt>Go on if</dt><dd>${esc(b.test.pass)}</dd></div><div><dt>Change the idea if</dt><dd>${esc(b.test.stop)}</dd></div></dl></section>
  <section id="steps"><h2>From the first customer to a small company</h2><ol class="climbs">${b.steps.map((s, i) => `<li style="--i:${i}"><h3>${esc(s.title)}</h3><p>${esc(s.do)}</p><dl><div><dt>AI</dt><dd>${esc(s.ai)}</dd></div><div><dt>You</dt><dd>${esc(s.you)}</dd></div></dl></li>`).join('')}</ol></section>
  <section id="trust"><h2>Why would a stranger trust you?</h2><div class="asks">${b.trust.map((x) => `<div><h3>${esc(x.title)}</h3><p>${esc(x.how)}</p></div>`).join('')}</div></section>
  <section id="money"><h2>Money</h2><p>${esc(b.money.how)}</p><p class="first"><b>The first honest payment</b> <span>${esc(b.money.first)}</span></p>
    <h3>Numbers that tell the truth</h3><div class="numbers">${b.numbers.map((x) => `<div><h3>${esc(x.name)}</h3><p>${esc(x.how)}</p><p><b>Where it lies:</b> <span>${esc(x.trap)}</span></p></div>`).join('')}</div></section>
  <section id="risks"><h2>How this business dies</h2><div class="asks">${b.risks.map((x) => `<div><h3>${esc(x.title)}</h3><p>${esc(x.how)}</p></div>`).join('')}</div></section>
  <section id="ai"><h2>Work with AI</h2><div class="ai-two"><div><h3>Where it helps</h3><p>${esc(b.ai.helps)}</p></div><div><h3>Where it fails</h3><p>${esc(b.ai.breaks)}</p></div></div>
    <div class="prompt"><button data-copy data-done="Copied" data-fail="Select the text to copy">Copy the prompt</button><pre tabindex="0"><code>${esc(b.ai.prompt)}</code></pre></div>
    <h3>Then check the answer</h3>${ul(b.ai.check)}</section>
  <section id="words"><h2>Words of the trade</h2><dl class="words">${b.words.map((w) => `<div><dt>${esc(w.term)}</dt><dd>${esc(w.meaning)}</dd></div>`).join('')}</dl></section>
  <section id="law"><h2>Before the first invoice</h2><p>${esc(b.law)}</p></section>
  <section id="jobs" class="near"><h2>Learn it while somebody pays you</h2><p>These jobs teach you this business from the inside. Read the guide, practise the interview, take the job, and keep what you learn.</p><ul>${jobs.map((j) => `<li><a href="/roles/${j.id}/">${esc(j.title)}</a></li>`).join('')}</ul></section>
  <section id="sources"><h2>Sources</h2><ul class="src">${b.sources.map((s) => `<li><a href="${esc(s.url)}" rel="noopener">${esc(s.title)}</a> <span>${esc(s.why)}</span></li>`).join('')}</ul></section>
  <section class="next-doors"><h2>Other shops on the street</h2><ul>${next.map((x) => `<li><a href="/business/${x}/">${shop(x)}<b>${esc(loadBusiness(x, lang).title)}</b></a></li>`).join('')}</ul><p><a href="/business/">All businesses</a></p></section>
</div></div>`
  return page('shop.html').replace('<!--TITLE-->', () => esc(b.title)).replace('<!--LINE-->', () => esc(b.line)).replace('<!--BODY-->', () => body)
}
