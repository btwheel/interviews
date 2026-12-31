import { studyApps } from '../apps.mjs'
import { ai } from '../pages/ai.mjs'
import { businessIndex, businessPage } from '../pages/business.mjs'
import { communityCourse, communityList } from '../pages/community.mjs'
import { companyMap } from '../pages/company.mjs'
import { how } from '../pages/how.mjs'
import { interviewsPage } from '../pages/interviews.mjs'
import { landing } from '../pages/landing.mjs'
import { rolePage, rolesIndex } from '../pages/roles.mjs'
import { guideOf } from '../routes.mjs'
import { template } from '../template.mjs'

// A new page needs a line here, one in fixedPages (routes.mjs) and a name in locales/en/messages.json.
const fixed = {
  '/': landing,
  '/mission/': () => template('mission.html'),
  '/how/': how,
  '/ai/': ai,
  '/interviews/': async (lang) => interviewsPage(await communityList(), lang),
  '/company/': companyMap,
  '/roles/': rolesIndex,
  '/business/': businessIndex,
  '/contribute/': () => template('contribute.html'),
  '/study/': () => studyApps(template('study.html')),
  '/privacy/': () => template('privacy.html'),
  '/terms/': () => template('terms.html'),
}

export const isPage = (route) => Object.hasOwn(fixed, route) || Boolean(guideOf(route))

export function renderPage(route, lang) {
  if (Object.hasOwn(fixed, route)) return fixed[route](lang)
  const { area, id } = guideOf(route)
  return area === 'business' ? businessPage(id, lang) : rolePage(id, lang, area === 'interviews')
}

// Community courses come from the platform service. null: it does not exist, undefined: the service is offline.
export const communityId = (route) => /^\/community\/([a-z0-9-]+\/[a-z0-9-]+)$/.exec(route)?.[1]
export const renderCommunity = (id) =>
  communityCourse(id).catch((e) => {
    console.error('community course:', e.message)
    return undefined
  })
