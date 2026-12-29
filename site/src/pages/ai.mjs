import { shapePrompt } from '../claude.mjs'
import { esc } from '../html.mjs'
import { skills } from '../skills.mjs'
import { template } from '../template.mjs'

const cards = {
  'practise-interview': [
    'Practise an interview',
    'It plays the recruiter, the manager or the expert. One question at a time, with honest feedback.',
  ],
  'enter-field': [
    'Enter a new field',
    'It finds what you already carry over, teaches the words, and builds one small thing with you that you can show.',
  ],
  'find-business': [
    'Find a business that fits',
    'It asks about your work, your people and your time. Then it names one to try and one to leave alone.',
  ],
  'first-customer': [
    'Find the first customer',
    'One week, one offer, ten people by name. It plays the difficult customer before the real talk.',
  ],
  'my-own-claude': [
    'Shape Claude to your purpose',
    'It writes your standing instructions and turns the task you repeat into a skill of your own.',
  ],
  'write-interview': [
    'Write an interview for others',
    'It gets what you know from doing the job, finds the sources and writes the guide.',
  ],
}
export const ai = (lang) =>
  template('ai.html')
    .replace('<!--SKILLS-->', () =>
      skills()
        .map(
          (s) =>
            `<li data-in><h3>${esc(cards[s.id][0])}</h3><p>${esc(cards[s.id][1])}</p><a href="/skills/${s.id}.zip" download>Download the skill</a></li>`,
        )
        .join('\n'),
    )
    .replace('<!--SHAPE-->', () => esc(shapePrompt(lang)))
