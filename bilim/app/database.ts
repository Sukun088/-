import { DatabaseSync, type SQLInputValue } from 'node:sqlite'
import { mkdirSync } from 'node:fs'
import { join } from 'node:path'

// Preserve the query interface of the hosted app with a local SQLite file.
let connection: DatabaseSync | undefined
function openDatabase() {
  if (connection) return connection
  const dir = join(process.cwd(), '.data')
  mkdirSync(dir, { recursive: true })
  const db = new DatabaseSync(join(dir, 'bilim.sqlite'))
  db.exec(`
    PRAGMA busy_timeout=5000;
    PRAGMA journal_mode=WAL;
    CREATE TABLE IF NOT EXISTS students(uid TEXT PRIMARY KEY, nick TEXT UNIQUE NOT NULL);
    CREATE TABLE IF NOT EXISTS results(
      uid TEXT NOT NULL, topic INTEGER NOT NULL, best INTEGER NOT NULL,
      day TEXT NOT NULL, last INTEGER NOT NULL, PRIMARY KEY(uid, topic)
    );
    CREATE TABLE IF NOT EXISTS accounts(
      uid TEXT PRIMARY KEY, grade INTEGER, exam TEXT, revision INTEGER NOT NULL DEFAULT 0
    );
  `)
  connection = db
  return db
}

export const db = {
  prepare(sql: string) {
    const statement = openDatabase().prepare(sql)
    function bind(...params: SQLInputValue[]) {
      return {
        first<T = Record<string, unknown>>(key?: string): T | null {
          const row = statement.get(...params)
          if (!row) return null
          return (key ? row[key] : row) as T
        },
        all() { return { results: statement.all(...params) } },
        run() { return { meta: statement.run(...params) } },
      }
    }
    return { bind, ...bind() }
  },
}
