import type { Practice, Problem } from '../types'

type Ref = Pick<Practice, 'site' | 'slug' | 'url'>

export function practiceUrl(p: Ref): string | undefined {
  if (p.url) return p.url
  if (!p.slug) return undefined
  switch (p.site) {
    case 'LeetCode':
      return `https://leetcode.com/problems/${p.slug}/`
    case 'HackerRank':
      return `https://www.hackerrank.com/challenges/${p.slug}/problem`
    case 'Codewars':
      return `https://www.codewars.com/kata/${p.slug}`
    case 'CSES':
      return `https://cses.fi/problemset/task/${p.slug}`
    default:
      return undefined
  }
}

export const sourceUrl = (p: Problem) => practiceUrl(p.source)
