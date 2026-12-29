import { useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { levels, sectors, track } from './track'
import type { Level } from './types'
import { t } from './i18n'

const key = `interviews:${track.slug}:choice`
const saved = () => {
  try {
    return JSON.parse(localStorage.getItem(key) ?? '{}') as { level?: string; sector?: string }
  } catch {
    return {}
  }
}

export function useChoice() {
  const [params, setParams] = useSearchParams()
  const level = (levels.find((l) => l === (params.get('level') ?? saved().level)) ?? 'mid') as Level
  const wanted = params.get('sector') ?? saved().sector
  const sector = sectors.find((s) => s.id === wanted) ?? sectors.find((s) => s.id === 'saas') ?? sectors[0]
  const choose = (next: { level?: Level; sector?: string }) =>
    setParams(
      (p) => {
        for (const [k, v] of Object.entries(next)) p.set(k, v)
        return p
      },
      { replace: true },
    )
  return { level, sector, choose, params, setParams }
}

// Links inside the app carry no choice, so each page writes it back to its own address. A copied link then opens the same view.
export function useChoiceInUrl(pathname: string) {
  const { level, sector, params, setParams } = useChoice()
  useEffect(() => {
    localStorage.setItem(key, JSON.stringify({ level, sector: sector?.id }))
    if (params.get('level') === level && (!sector || params.get('sector') === sector.id)) return
    setParams(
      (p) => {
        p.set('level', level)
        if (sector) p.set('sector', sector.id)
        return p
      },
      { replace: true },
    )
  }, [pathname, level, sector?.id])
}

export function ChoiceBar() {
  const { level, sector, choose } = useChoice()
  return (
    <div className="choice">
      <div className="seg" role="group" aria-label={t('Level')}>
        {levels.map((l) => (
          <button key={l} aria-pressed={l === level} onClick={() => choose({ level: l })}>
            {l[0].toUpperCase() + l.slice(1)}
          </button>
        ))}
      </div>
      {sector && (
        <label>
          <span>{t('Sector')}</span>
          <select aria-label={t('Sector')} value={sector.id} onChange={(e) => choose({ sector: e.target.value })}>
            {sectors.map((s) => (
              <option key={s.id} value={s.id}>
                {s.title}
              </option>
            ))}
          </select>
        </label>
      )}
    </div>
  )
}
