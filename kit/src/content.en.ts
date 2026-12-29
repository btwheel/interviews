import type { RawSim } from './sim'
import type { Category, Levels, ModuleData, Sector, Track, Visual } from './types'
import raw from '@track/track.json'
import rawCategories from '@track/words.json'

export const track = raw as unknown as Track
export const categories: Category[] = rawCategories
export const data = import.meta.glob<ModuleData>(['@track/modules/*.json', '!**/*.visual.json', '!**/*.levels.json'], {
  eager: true,
  import: 'default',
})
export const visuals = import.meta.glob<Visual>('@track/modules/*.visual.json', { eager: true, import: 'default' })
export const layers = import.meta.glob<Levels>('@track/modules/*.levels.json', { eager: true, import: 'default' })
export const sectors = import.meta.glob<Sector>('@track/sectors/*.json', { eager: true, import: 'default' })
export const sims = import.meta.glob<RawSim>('@track/simulations/*.json', { eager: true, import: 'default' })
export const lessons = import.meta.glob<string>('@track/modules/*.md', {
  eager: true,
  import: 'default',
  query: '?raw',
})
