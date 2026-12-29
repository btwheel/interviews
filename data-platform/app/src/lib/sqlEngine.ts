import type { PGlite, Results } from '@electric-sql/pglite'
import { seedSql } from '../content/sqlSeed'

export interface SqlResult {
  fields: string[]
  rows: unknown[][]
  ms: number
}

let dbPromise: Promise<PGlite> | null = null

export function getDb(): Promise<PGlite> {
  if (!dbPromise) {
    dbPromise = (async () => {
      const { PGlite } = await import('@electric-sql/pglite')
      const db = new PGlite()
      await db.exec(seedSql)
      return db
    })()
    dbPromise.catch(() => { dbPromise = null })
  }
  return dbPromise
}

const lastWithFields = (rs: Results[]) => [...rs].reverse().find((r) => r.fields.length > 0)

export async function runSql(sql: string): Promise<SqlResult> {
  const db = await getDb()
  const start = performance.now()
  await db.exec('BEGIN')
  try {
    await db.exec("SET LOCAL statement_timeout = '5s'")
    const r = lastWithFields(await db.exec(sql))
    const ms = performance.now() - start
    if (!r) return { fields: [], rows: [], ms }
    const fields = r.fields.map((f) => f.name)
    return { fields, rows: (r.rows as Record<string, unknown>[]).map((row) => fields.map((f) => row[f])), ms }
  } finally {
    await db.exec('ROLLBACK')
  }
}

export const format = (v: unknown): string => {
  if (v === null || v === undefined) return 'NULL'
  if (v instanceof Date) return v.toISOString().replace('T', ' ').replace('.000Z', 'Z')
  if (typeof v === 'object') return JSON.stringify(v)
  return String(v)
}

const norm = (v: unknown): string => {
  if (typeof v === 'number' || (typeof v === 'string' && /^-?\d+(\.\d+)?$/.test(v))) return String(Math.round(Number(v) * 1e6) / 1e6)
  return format(v)
}

export function sameResult(a: SqlResult, b: SqlResult, ordered: boolean): { ok: boolean; reason?: string } {
  if (a.fields.length !== b.fields.length) return { ok: false, reason: `Expected ${b.fields.length} columns (${b.fields.join(', ')}), got ${a.fields.length}.` }
  if (a.rows.length !== b.rows.length) return { ok: false, reason: `Expected ${b.rows.length} rows, got ${a.rows.length}.` }
  const ra = a.rows.map((r) => r.map(norm).join('\u0001'))
  const rb = b.rows.map((r) => r.map(norm).join('\u0001'))
  if (!ordered) {
    ra.sort()
    rb.sort()
  }
  const i = ra.findIndex((r, k) => r !== rb[k])
  if (i === -1) return { ok: true }
  return { ok: false, reason: ordered ? `Row ${i + 1} differs. Check values and ORDER BY.` : `Row values differ (order is ignored for this exercise).` }
}

export async function resetDb() {
  const old = dbPromise
  dbPromise = null
  if (old) await (await old).close()
  await getDb()
}
