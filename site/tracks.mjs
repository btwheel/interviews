// The in-depth interviews and the jobs each one prepares for. No job list means it helps in every job.
export const catalogue = {
  ceo: { title: 'CEO', kind: 'business', line: 'Direction, money, people and the hard days at the top.', jobs: ['ceo', 'founder', 'chief-of-staff', 'operations-manager', 'product-manager', 'financial-analyst', 'engineering-manager'] },
  frontend: { title: 'Frontend Engineer', kind: 'engineering', line: 'Interfaces that stay fast, safe and usable.', jobs: ['fullstack-engineer', 'mobile-engineer', 'qa-engineer', 'product-designer', 'engineering-manager'] },
  backend: { title: 'Backend Engineer', kind: 'engineering', line: 'APIs and data that survive a bad day.', jobs: ['fullstack-engineer', 'site-reliability-engineer', 'security-engineer', 'devops-engineer', 'solutions-architect', 'engineering-manager'] },
  'ai-fluency': { title: 'AI Fluency', kind: 'ai', line: 'Direct AI and check its work, in any job.' },
  algorithms: { title: 'Algorithms', kind: 'engineering', line: 'From Big-O to graphs, with runnable problems.', jobs: ['fullstack-engineer', 'mobile-engineer', 'machine-learning-engineer', 'ai-engineer', 'data-engineer'] },
  'data-platform': { title: 'Data Platform Engineer', kind: 'engineering', line: 'Kafka, PostgreSQL, streams and Kubernetes.', jobs: ['data-engineer', 'devops-engineer', 'site-reliability-engineer', 'machine-learning-engineer', 'solutions-architect'] },
  english: { title: 'English', kind: 'language', line: 'Listen, speak and write, from A1 to C1.' },
}
const list = Object.entries(catalogue).map(([slug, t]) => ({ slug, ...t }))
export const tracksFor = (jobs) => list.filter((t) => t.jobs?.some((id) => jobs.includes(id)))
export const forEveryJob = list.filter((t) => !t.jobs)
