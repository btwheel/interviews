import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { PAGES } from '../../lib/paths.mjs'
import { REPO, githubIcon } from './repo.mjs'

// Templates mark their dynamic parts with comments such as <!--CARDS-->.
export const template = (name) =>
  readFileSync(join(PAGES, name), 'utf8').replaceAll('%REPO%', REPO).replaceAll('<!--GITHUB-->', githubIcon)
