import { createClient, type Client } from "@libsql/client";
import path from "path";
import fs from "fs";

function buildUrl(): string {
  // Production: use Turso cloud URL
  if (process.env.TURSO_DATABASE_URL) {
    return process.env.TURSO_DATABASE_URL;
  }
  // Development: use local SQLite file
  // On Vercel the project root is read-only — use /tmp instead
  const dataDir = process.env.VERCEL
    ? "/tmp"
    : path.join(process.cwd(), "data");
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
  // libsql requires forward slashes even on Windows
  const filePath = path.join(dataDir, "app.db").replace(/\\/g, "/");
  return `file:${filePath}`;
}

const db: Client = createClient({
  url: buildUrl(),
  authToken: process.env.TURSO_AUTH_TOKEN,
});

// ── Table initialization (idempotent — safe to run on every cold start) ──
const INIT_SQL = `
  CREATE TABLE IF NOT EXISTS users (
    id            TEXT PRIMARY KEY,
    name          TEXT NOT NULL,
    email         TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    created_at    TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS teams (
    id          TEXT PRIMARY KEY,
    name        TEXT NOT NULL,
    invite_code TEXT UNIQUE NOT NULL,
    created_by  TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS team_members (
    id      TEXT PRIMARY KEY,
    team_id TEXT NOT NULL,
    user_id TEXT NOT NULL,
    role    TEXT NOT NULL CHECK(role IN ('lead', 'member')),
    UNIQUE(team_id, user_id)
  );

  CREATE TABLE IF NOT EXISTS tasks (
    id          TEXT PRIMARY KEY,
    user_id     TEXT NOT NULL,
    team_id     TEXT NOT NULL,
    week_start  TEXT NOT NULL,
    description TEXT NOT NULL,
    status      TEXT NOT NULL CHECK(status IN ('done', 'in_progress', 'planned', 'blocker')),
    created_at  TEXT DEFAULT (datetime('now'))
  );
`;

export const dbReady: Promise<void> = db
  .executeMultiple(INIT_SQL)
  .catch((err) => {
    console.error("[db] Init error:", err);
  });

// ── Query helpers ───────────────────────────────────────────────────────────

type SqlArgs = (string | number | null | undefined)[];

/** Run a query, return the first row as T, or null */
export async function queryOne<T>(
  sql: string,
  args: SqlArgs = []
): Promise<T | null> {
  await dbReady;
  const result = await db.execute({ sql, args: args as never[] });
  if (!result.rows[0]) return null;
  return result.rows[0] as unknown as T;
}

/** Run a query, return all rows as T[] */
export async function queryAll<T>(
  sql: string,
  args: SqlArgs = []
): Promise<T[]> {
  await dbReady;
  const result = await db.execute({ sql, args: args as never[] });
  return result.rows as unknown as T[];
}

/** Run an INSERT / UPDATE / DELETE (no return value) */
export async function execute(
  sql: string,
  args: SqlArgs = []
): Promise<void> {
  await dbReady;
  await db.execute({ sql, args: args as never[] });
}

export default db;
