import type { Database } from '#platform/server/sqlite';
import * as sqlite from '#platform/server/sqlite';

// Schema that exists only in this fork: the users of a budget and which
// of them owns each account. (`accounts.type` needs nothing here: it is an
// unused column upstream has always had.)
//
// This is deliberately not a numbered migration. An upstream client
// refuses to open a budget that lists a migration it doesn't know while
// lacking one it does, which would happen as soon as such a client is
// upgraded before this fork is. Leaving `__migrations__` alone avoids
// that, so these statements must stay idempotent and additive-only:
// upstream clients set aside sync messages for a table or column they
// don't have (see `deferMessage`).
export function ensureLocalSchema(db: Database): void {
  sqlite.execQuery(
    db,
    `CREATE TABLE IF NOT EXISTS budget_users
       (id TEXT PRIMARY KEY,
        name TEXT,
        sort_order REAL,
        tombstone INTEGER DEFAULT 0);`,
  );

  const columns = sqlite.runQuery<{ name: string }>(
    db,
    'PRAGMA table_info(accounts)',
    [],
    true,
  );
  if (!columns.some(column => column.name === 'user_id')) {
    sqlite.execQuery(
      db,
      'ALTER TABLE accounts ADD COLUMN user_id TEXT DEFAULT NULL;',
    );
  }
}
