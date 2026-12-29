import { Link } from 'react-router-dom'
import { problems, units } from '../content'
import { useProgress } from '../store/progress'
import { Icon } from '../components/Icons'
import { extKey, listName } from './UnitPage'
import { practiceUrl } from '../lib/urls'
import type { ListTag } from '../types'

const about: Record<ListTag, { what: string; url: string }> = {
  blind75: {
    what: 'The original 75-question list Yangshun Tay posted on Blind in 2018. The shortest list that still covers every core pattern.',
    url: 'https://www.techinterviewhandbook.org/best-practice-questions/',
  },
  neetcode150: {
    what: 'NeetCode’s 150 problems grouped by pattern in roadmap order, with a video walkthrough for each.',
    url: 'https://neetcode.io/practice',
  },
  grind75: {
    what: 'The same author’s 2022 update of Blind 75, from the Tech Interview Handbook,, schedulable by weeks and hours per week.',
    url: 'https://www.techinterviewhandbook.org/grind75/',
  },
  top150: {
    what: 'LeetCode’s own study plan of 150 classic interview questions across all topics.',
    url: 'https://leetcode.com/studyplan/top-interview-150/',
  },
  'hackerrank-kit': {
    what: 'HackerRank’s Interview Preparation Kit, grouped by the topics companies test most, such as arrays, hash maps, sorting and greedy.',
    url: 'https://www.hackerrank.com/interview/interview-preparation-kit',
  },
}

export function ListsPage() {
  const pr = useProgress()
  return (
    <>
      <div className="head">
        <div className="eyebrow">INTERVIEW LISTS</div>
        <h1>The most asked questions</h1>
        <p className="lede">
          The curated lists interviewers and candidates use most. Each problem below sits in the unit that teaches its
          pattern; runnable ones open in the editor, the rest link to the original site.
        </p>
      </div>
      {(Object.keys(about) as ListTag[]).map((tag) => {
        const inApp = problems.filter((r) => r.problem.lists?.includes(tag))
        const ext = units.flatMap((u) => u.practice.filter((p) => p.lists?.includes(tag)).map((p) => ({ p, u })))
        const done =
          inApp.filter((r) => pr.solved[r.problem.id]).length + ext.filter(({ p }) => pr.ext[extKey(p)]).length
        const total = inApp.length + ext.length
        return (
          <section key={tag}>
            <div className="section">
              <h2>{listName[tag]}</h2>
              <a href={about[tag].url} target="_blank" rel="noreferrer">
                Official list ↗
              </a>
            </div>
            <p className="muted" style={{ maxWidth: '75ch' }}>
              {about[tag].what} {total} of its problems are mapped to units here; {done} done.
            </p>
            <div className="bar" style={{ maxWidth: 420, marginBottom: '0.8rem' }}>
              <i style={{ width: `${total ? (100 * done) / total : 0}%` }} />
            </div>
            <details>
              <summary>Show {total} problems</summary>
              <div className="list-box">
                {inApp.map(({ problem: p, unit: u }) => (
                  <Link key={p.id} to={`/problems/${p.id}`} className="prob-row">
                    <span className={pr.solved[p.id] ? 'tick on' : 'tick'}>
                      {pr.solved[p.id] && <Icon name="check" size={12} />}
                    </span>
                    <span>
                      <b>{p.title}</b>
                      <span className="sub">{u.title} · runnable here</span>
                    </span>
                    <span className={`chip ${p.difficulty}`}>{p.difficulty}</span>
                    <span />
                  </Link>
                ))}
                {ext.map(({ p, u }) => (
                  <div key={extKey(p)} className="prob-row">
                    <button
                      className={pr.ext[extKey(p)] ? 'tick on' : 'tick'}
                      onClick={() => pr.toggleExt(extKey(p))}
                      aria-label={`Mark ${p.title} as done`}
                    >
                      {pr.ext[extKey(p)] && <Icon name="check" size={12} />}
                    </button>
                    <a
                      href={practiceUrl(p)}
                      target="_blank"
                      rel="noreferrer"
                      style={{ color: 'inherit', textDecoration: 'none' }}
                    >
                      <b>{p.title}</b>
                      <span className="sub">
                        {u.title} · {p.site} ↗
                      </span>
                    </a>
                    <span className={`chip ${p.difficulty}`}>{p.difficulty}</span>
                    <span />
                  </div>
                ))}
              </div>
            </details>
          </section>
        )
      })}
      <div className="section">
        <h2>Other places to practise</h2>
      </div>
      <div className="cards">
        {[
          {
            t: 'Codewars',
            d: 'Short katas ranked 8 kyu (easiest) to 1 kyu. Good for daily language fluency and string and array warm-ups.',
            u: 'https://www.codewars.com/kata/search',
          },
          {
            t: 'CSES Problem Set',
            d: '300 classic competitive-programming tasks with a strict judge. Strong for graphs, DP and range queries.',
            u: 'https://cses.fi/problemset/',
          },
          {
            t: 'NeetCode roadmap',
            d: 'The pattern dependency graph this app’s phases follow, with videos for each problem.',
            u: 'https://neetcode.io/roadmap',
          },
          {
            t: 'Tech Interview Handbook',
            d: 'Topic cheat sheets, corner cases and interview behaviour advice.',
            u: 'https://www.techinterviewhandbook.org/algorithms/study-cheatsheet/',
          },
        ].map((x) => (
          <a key={x.t} className="card" href={x.u} target="_blank" rel="noreferrer">
            <h3>{x.t} ↗</h3>
            <p className="small muted" style={{ margin: 0 }}>
              {x.d}
            </p>
          </a>
        ))}
      </div>
    </>
  )
}
