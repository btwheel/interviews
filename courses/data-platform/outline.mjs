import { roadmap } from './app/src/content/roadmap.ts'

export default [{ title: 'Lessons', items: roadmap.map(({ title, summary }) => ({ title, summary })) }]
