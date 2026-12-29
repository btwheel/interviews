import { DatabaseSync } from 'node:sqlite'
import { createHash, randomBytes } from 'node:crypto'
import { mkdirSync } from 'node:fs'
import { join, resolve } from 'node:path'

const dir = resolve(process.env.PLATFORM_DATA ?? join(import.meta.dirname, 'data'))
mkdirSync(dir, { recursive: true, mode: 0o700 })
export const db = new DatabaseSync(join(dir, 'platform.db'))
db.exec(`
  PRAGMA journal_mode = WAL; PRAGMA busy_timeout = 5000; PRAGMA foreign_keys = ON;
  CREATE TABLE IF NOT EXISTS users (id INTEGER PRIMARY KEY, handle TEXT UNIQUE NOT NULL, token_hash TEXT UNIQUE, role TEXT NOT NULL, created TEXT NOT NULL);
  CREATE TABLE IF NOT EXISTS packs (id INTEGER PRIMARY KEY, owner INTEGER NOT NULL REFERENCES users(id), slug TEXT NOT NULL, title TEXT NOT NULL, description TEXT NOT NULL, published TEXT, hidden TEXT, created TEXT NOT NULL, UNIQUE(owner, slug));
  CREATE TABLE IF NOT EXISTS modules (pack INTEGER NOT NULL REFERENCES packs(id) ON DELETE CASCADE, id TEXT NOT NULL, position INTEGER NOT NULL, draft TEXT NOT NULL, live TEXT, stale TEXT, checked TEXT, updated TEXT NOT NULL, PRIMARY KEY(pack, id));
  CREATE TABLE IF NOT EXISTS crawls (id INTEGER PRIMARY KEY, owner INTEGER NOT NULL REFERENCES users(id), start TEXT NOT NULL, host TEXT NOT NULL, max_pages INTEGER NOT NULL, status TEXT NOT NULL, note TEXT, created TEXT NOT NULL, finished TEXT);
  CREATE TABLE IF NOT EXISTS pages (id INTEGER PRIMARY KEY, crawl INTEGER NOT NULL REFERENCES crawls(id) ON DELETE CASCADE, url TEXT NOT NULL, title TEXT NOT NULL, text TEXT NOT NULL, status TEXT NOT NULL, fetched TEXT NOT NULL, UNIQUE(crawl, url));
  CREATE TABLE IF NOT EXISTS sources (id INTEGER PRIMARY KEY, owner INTEGER REFERENCES users(id), name TEXT NOT NULL, url TEXT NOT NULL, tier TEXT NOT NULL, etag TEXT, modified TEXT, checked TEXT, error TEXT, UNIQUE(owner, url));
  CREATE TABLE IF NOT EXISTS items (id INTEGER PRIMARY KEY, source INTEGER NOT NULL REFERENCES sources(id) ON DELETE CASCADE, url TEXT NOT NULL, title TEXT NOT NULL, summary TEXT NOT NULL, published TEXT NOT NULL, seen TEXT NOT NULL, UNIQUE(source, url));
  CREATE TABLE IF NOT EXISTS matches (item INTEGER NOT NULL REFERENCES items(id) ON DELETE CASCADE, module TEXT NOT NULL, score INTEGER NOT NULL, PRIMARY KEY(item, module));
  CREATE TABLE IF NOT EXISTS reviews (module TEXT PRIMARY KEY, hash TEXT NOT NULL, at TEXT NOT NULL);
  CREATE TABLE IF NOT EXISTS dead_links (module TEXT NOT NULL, url TEXT NOT NULL, status TEXT NOT NULL, seen TEXT NOT NULL, PRIMARY KEY(module, url));
  CREATE TABLE IF NOT EXISTS proposals (id INTEGER PRIMARY KEY, owner INTEGER NOT NULL REFERENCES users(id), module TEXT NOT NULL, change TEXT NOT NULL, claims TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'open', note TEXT, created TEXT NOT NULL);
  CREATE TABLE IF NOT EXISTS reports (id INTEGER PRIMARY KEY, owner INTEGER NOT NULL REFERENCES users(id), pack INTEGER NOT NULL REFERENCES packs(id) ON DELETE CASCADE, reason TEXT NOT NULL, created TEXT NOT NULL, UNIQUE(owner, pack));
  CREATE TABLE IF NOT EXISTS meta (k TEXT PRIMARY KEY, v TEXT NOT NULL);
`)
const columns = db
  .prepare('PRAGMA table_info(packs)')
  .all()
  .map((c) => c.name)
for (const c of ['guide', 'guide_live', 'guide_stale'])
  if (!columns.includes(c)) db.exec(`ALTER TABLE packs ADD COLUMN ${c} TEXT`)

const cache = new Map()
const prep = (sql) => cache.get(sql) ?? cache.set(sql, db.prepare(sql)).get(sql)
export const all = (sql, ...a) => prep(sql).all(...a)
export const one = (sql, ...a) => prep(sql).get(...a)
export const run = (sql, ...a) => prep(sql).run(...a)
export const now = () => new Date().toISOString()
export const daysAgo = (n) => new Date(Date.now() - n * 864e5).toISOString()
export const meta = {
  get: (k) => one('SELECT v FROM meta WHERE k = ?', k)?.v,
  set: (k, v) => run('INSERT INTO meta VALUES (?, ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v', k, v),
}

const hash = (t) => createHash('sha256').update(t).digest('hex')
export function createUser(handle, role = 'contributor') {
  if (!/^[a-z0-9][a-z0-9-]{1,30}$/.test(handle))
    throw new Error('A handle has 2 to 31 lowercase letters, digits or hyphens.')
  const token = `itv_${randomBytes(32).toString('base64url')}`
  run('INSERT INTO users (handle, token_hash, role, created) VALUES (?, ?, ?, ?)', handle, hash(token), role, now())
  return token
}
export const userByToken = (t) => one('SELECT id, handle, role FROM users WHERE token_hash = ?', hash(t))
export function localUser() {
  run(`INSERT INTO users (handle, role, created) VALUES ('local', 'editor', ?) ON CONFLICT(handle) DO NOTHING`, now())
  return one(`SELECT id, handle, role FROM users WHERE handle = 'local'`)
}
