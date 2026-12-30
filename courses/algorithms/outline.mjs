import { curriculum, phases } from './app/src/content/curriculum.ts'

const units = await Promise.all(
  curriculum.map(async ({ id, title, phase }) => {
    const { unit } = await import(`./app/src/content/units/${id}.ts`)
    return { title, phase, summary: unit.summary }
  }),
)
export default phases.map(({ n, title, note }) => ({ title, note, items: units.filter((unit) => unit.phase === n) }))
