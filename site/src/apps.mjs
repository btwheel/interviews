import { esc } from './html.mjs'

// Apps by the maker of this site. `ct` is Apple's campaign token: it counts visits per place, never per person.
const apps = {
  mena: { name: 'Mena', id: 6801832470 },
  studyink: { name: 'Studyink', id: 6749831578 },
  cue: { name: 'Cue Cards', id: 6747647326 },
  wordhabit: { name: 'WordHabit', id: 6748560380 },
  voxpage: { name: 'VoxPage', id: 6820677001 },
  focuscard: { name: 'FocusCard', id: 6760842383 },
  paidly: { name: 'Paidly', id: 6749910084 },
}

export function appLink(key, place, line) {
  const { name, id } = apps[key]
  return `<a class="app" href="https://apps.apple.com/app/id${id}?mt=8&amp;pt=127899846&amp;ct=breakthewheel_${place}" rel="noopener"><img src="/images/apps/${key}.webp" width="52" height="52" alt="" loading="lazy"><span><b translate="no">${name}</b><span>${line}</span></span></a>`
}

export const keepWords = (words, id, kind) => `<aside class="keep"><h3>Keep these ${words.length} words</h3>
    <p>Take them with you as flashcards. The file opens in Mena, Studyink, Anki and most other card apps.</p>
    <button class="btn" data-cards="${esc(id)}" hidden>Save as flashcards</button>
    <div class="apps">${appLink('mena', `words_${kind}`, 'Draw how the words connect, then review them as cards.')}${appLink('studyink', `words_${kind}`, 'Tell it the date of your interview and it plans the days before it.')}</div>
    <p class="keep-more"><a href="/study/">How to remember a guide</a> <span><a href="https://www.menanotes.com/">Mena</a> and <a href="https://studyink.cihat.dev/">Studyink</a> are iPhone and iPad apps by the maker of this site.</span></p></aside>`

export const sayAloud = `<aside class="keep"><h3>Hear yourself before they do</h3>
    <p>Record one answer with your phone, wait an hour, then watch it once. You will notice what a friend is too polite to say.</p>
    <div class="apps">${appLink('cue', 'aloud_roles', 'Your notes sit under the camera and move as you speak.')}</div>
    <p class="keep-more"><a href="https://konusma.cihat.dev/en/">How long will your answer take?</a> <span><a href="https://cue.cihat.dev/">Cue Cards</a> is an iPhone app by the maker of this site.</span></p></aside>`

export const sendInvoice = `<aside class="keep"><h3>Send the first one today</h3>
    <p>A clear estimate before the work and an invoice on the day you deliver. Both can be one page.</p>
    <div class="apps">${appLink('paidly', 'invoice_business', 'Writes estimates, invoices and receipts, also without a connection.')}</div>
    <p class="keep-more"><a href="https://tooltab.org/business/freelance-rate-calculator/">Work out your hourly rate</a> <span><a href="https://paidly.cihat.dev/">Paidly</a> is an iPhone and iPad app by the maker of this site.</span></p></aside>`

export const studyApps = (html) =>
  html.replace(/<!--APP (\w+) ([^>]+?)-->/g, (_, key, line) => appLink(key, 'study_page', line))
