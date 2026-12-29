import type { RawSim } from './sim'
import type { Levels, ModuleData, Sector, Track, Visual } from './types'

export const track = Object.values(import.meta.glob<Track>('@track/tr/track.json', { eager: true, import: 'default' }))[0]
export const data = import.meta.glob<ModuleData>(['@track/tr/modules/*.json', '!**/*.visual.json', '!**/*.levels.json'], { eager: true, import: 'default' })
export const visuals = import.meta.glob<Visual>('@track/tr/modules/*.visual.json', { eager: true, import: 'default' })
export const layers = import.meta.glob<Levels>('@track/tr/modules/*.levels.json', { eager: true, import: 'default' })
export const sectors = import.meta.glob<Sector>('@track/tr/sectors/*.json', { eager: true, import: 'default' })
export const sims = import.meta.glob<RawSim>('@track/tr/simulations/*.json', { eager: true, import: 'default' })
export const lessons = import.meta.glob<string>('@track/tr/modules/*.md', { eager: true, import: 'default', query: '?raw' })
