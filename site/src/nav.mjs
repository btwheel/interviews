import { esc } from './html.mjs'
import { REPO, githubIcon } from './repo.mjs'

// Two shells: the site tells people what this is, the app under /interviews/ is where they work.
const doors = [
  {
    href: '/mission/',
    name: 'Our mission',
    line: 'Why we want you to change jobs, meet people and build something of your own.',
  },
  { href: '/company/', name: 'Company map', line: 'See how every department works, and which words it uses.' },
  { href: '/roles/', name: 'Jobs', line: 'What each job is for, its rounds, its numbers and its words.' },
  {
    href: '/business/',
    name: 'Start a business',
    line: 'What one person can build with a skill and AI, and how to test it in a week.',
  },
  { href: '/how/', name: 'How it works', line: 'Four steps, from the first page to a clear answer.' },
  { href: '/ai/', name: 'Work with AI', line: 'Learn to ask the question that gets the better answer.' },
  {
    href: '/study/',
    name: 'Remember it',
    line: 'A week of small steps, so that you still know the guide in the interview.',
    onwardOnly: true,
  },
  {
    href: '/contribute/',
    name: 'Contribute',
    line: 'This site is open source. Add what you know for the next person.',
  },
]
const rooms = [
  { href: '/interviews/', name: 'All interviews' },
  { href: '/interviews/#start', name: 'How this goes' },
  { href: '/interviews/#connect', name: 'Connect Claude' },
]
const inApp = (route) => /^\/(interviews|community)\//.test(route)
const links = (list, on) =>
  list.map((d) => `<a href="${d.href}"${on(d) ? ' aria-current="page"' : ''}>${d.name}</a>`).join('')

export function header(route) {
  const nav = inApp(route)
    ? links(rooms, (d) => d.href === route)
    : `${links(
        doors.filter((d) => !d.onwardOnly),
        (d) => route.startsWith(d.href),
      )}<a class="enter" href="/interviews/">Open the interviews</a>`
  return `<a class="logo" href="/"><img src="/favicon.svg" width="34" height="34" alt=""><b translate="no">Break the Wheel</b></a>
  <nav id="site-menu" popover aria-label="Main">${nav}</nav>
  <a class="code" href="${REPO}" rel="noopener" aria-label="Source code on GitHub" title="Source code on GitHub">${githubIcon}</a>
  <!--LANG-->
  <button class="menu-btn" popovertarget="site-menu">Menu</button>`
}

export function onward(route) {
  return `<nav class="onward" aria-labelledby="onward-title"><div><h2 id="onward-title">Where to next?</h2><ul>${doors
    .filter((d) => !route.startsWith(d.href))
    .map((d) => `<li><a href="${d.href}"><b>${d.name}</b><span>${d.line}</span></a></li>`)
    .join(
      '',
    )}</ul><p class="onward-end"><a class="onward-go" href="/interviews/">Open the interviews</a><a class="onward-code" href="${REPO}" rel="noopener">${githubIcon}Free and open source on GitHub</a></p></div></nav>`
}

export const find = (title) => `/interviews/?q=${esc(encodeURIComponent(title))}`
