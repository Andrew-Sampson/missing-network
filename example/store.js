// Where records live. An app needs four functions, so any database with a compare-and-swap would do.
//   get(key)                         { value, version } or null
//   put(key, value, version, wake)   true, or false if someone else changed it first. A null version means it must be new.
//   remove(key)
//   due(now)                         keys whose wake time has passed
export function memoryStore() {
  const rows = new Map();
  return {
    async get(key) {
      const row = rows.get(key);
      return row ? { value: JSON.parse(row.value), version: row.version } : null;
    },
    async put(key, value, version, wake = null) {
      if ((rows.get(key)?.version ?? null) !== version) return false;
      rows.set(key, { value: JSON.stringify(value), version: (version ?? 0) + 1, wake });
      return true;
    },
    async remove(key) { rows.delete(key); },
    async due(now) { return [...rows].filter(([, { wake }]) => wake !== null && wake <= now).map(([key]) => key).slice(0, 100); }
  };
}

export async function fileStore(file) {
  const { DatabaseSync } = await import('node:sqlite');
  const db = new DatabaseSync(file);
  db.exec(`PRAGMA journal_mode = WAL; PRAGMA busy_timeout = 5000; PRAGMA secure_delete = ON;
    CREATE TABLE IF NOT EXISTS records (key TEXT PRIMARY KEY, value TEXT NOT NULL, version INTEGER NOT NULL, wake INTEGER) WITHOUT ROWID;
    CREATE INDEX IF NOT EXISTS waking ON records (wake) WHERE wake IS NOT NULL;`);
  const read = db.prepare('SELECT value, version FROM records WHERE key = ?');
  const add = db.prepare('INSERT INTO records (key, value, version, wake) VALUES (?, ?, 1, ?) ON CONFLICT DO NOTHING');
  const swap = db.prepare('UPDATE records SET value = ?, version = version + 1, wake = ? WHERE key = ? AND version = ?');
  const drop = db.prepare('DELETE FROM records WHERE key = ?');
  const waking = db.prepare('SELECT key FROM records WHERE wake <= ? ORDER BY wake LIMIT 100');
  return {
    async get(key) {
      const row = read.get(key);
      return row ? { value: JSON.parse(row.value), version: row.version } : null;
    },
    async put(key, value, version, wake = null) {
      const result = version === null ? add.run(key, JSON.stringify(value), wake) : swap.run(JSON.stringify(value), wake, key, version);
      return Number(result.changes) === 1;
    },
    async remove(key) { drop.run(key); },
    async due(now) { return waking.all(now).map(({ key }) => key); },
    close() { db.close(); }
  };
}
