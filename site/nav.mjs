import { esc } from './esc.mjs'

// Two shells: the site tells people what this is, the app under /interviews/ is where they work.
const doors = [
  { href: '/mission/', name: 'Our mission', line: 'Why we want you to change jobs, meet people and build something of your own.' },
  { href: '/company/', name: 'Company map', line: 'See how every department works, and which words it uses.' },
  { href: '/roles/', name: 'Jobs', line: 'What each job is for, its rounds, its numbers and its words.' },
  { href: '/business/', name: 'Start a business', line: 'What one person can build with a skill and AI, and how to test it in a week.' },
  { href: '/how/', name: 'How it works', line: 'Four steps, from the first page to a clear answer.' },
  { href: '/ai/', name: 'Work with AI', line: 'Learn to ask the question that gets the better answer.' },
]
const rooms = [
  { href: '/interviews/', name: 'All interviews' },
  { href: '/interviews/#start', name: 'How this goes' },
  { href: '/interviews/#connect', name: 'Connect Claude' },
]
const inApp = (route) => /^\/(interviews|community)\//.test(route)
const links = (list, on) => list.map((d) => `<a href="${d.href}"${on(d) ? ' aria-current="page"' : ''}>${d.name}</a>`).join('')

export function header(route) {
  const nav = inApp(route)
    ? links(rooms, (d) => d.href === route)
    : `${links(doors, (d) => route.startsWith(d.href))}<a class="enter" href="/interviews/">Open the interviews</a>`
  return `<a class="logo" href="/"><img src="/favicon.svg" width="34" height="34" alt=""><b translate="no">Break the Wheel</b></a>
  <nav id="site-menu" popover aria-label="Main">${nav}</nav>
  <!--LANG-->
  <button class="menu-btn" popovertarget="site-menu">Menu</button>`
}

export function onward(route) {
  return `<nav class="onward" aria-labelledby="onward-title"><div><h2 id="onward-title">Where to next?</h2><ul>${doors.filter((d) => !route.startsWith(d.href)).map((d) => `<li><a href="${d.href}"><b>${d.name}</b><span>${d.line}</span></a></li>`).join('')}</ul><a class="onward-go" href="/interviews/">Open the interviews</a></div></nav>`
}

export const find = (title) => `/interviews/?q=${esc(encodeURIComponent(title))}`
