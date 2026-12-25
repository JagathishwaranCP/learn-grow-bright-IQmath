import type { D1Database } from "@cloudflare/workers-types";
import { drizzle } from "drizzle-orm/d1";

import { getD1Database } from "@/server/env";
import * as schema from "@/server/schema";

const SCHEMA_STATEMENTS = [
  `CREATE TABLE IF NOT EXISTS admin_users (
    id TEXT PRIMARY KEY NOT NULL,
    email TEXT NOT NULL,
    name TEXT NOT NULL,
    password_hash TEXT NOT NULL,
    password_salt TEXT NOT NULL,
    role TEXT NOT NULL,
    status TEXT NOT NULL,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    last_login_at TEXT
  )`,
  "CREATE UNIQUE INDEX IF NOT EXISTS admin_users_email_idx ON admin_users (email)",
  `CREATE TABLE IF NOT EXISTS admin_sessions (
    id TEXT PRIMARY KEY NOT NULL,
    admin_user_id TEXT NOT NULL,
    token_hash TEXT NOT NULL,
    expires_at TEXT NOT NULL,
    created_at TEXT NOT NULL,
    ip TEXT,
    user_agent TEXT,
    FOREIGN KEY (admin_user_id) REFERENCES admin_users(id)
  )`,
  "CREATE UNIQUE INDEX IF NOT EXISTS admin_sessions_token_hash_idx ON admin_sessions (token_hash)",
  "CREATE INDEX IF NOT EXISTS admin_sessions_expires_at_idx ON admin_sessions (expires_at)",
  `CREATE TABLE IF NOT EXISTS admin_login_attempts (
    id TEXT PRIMARY KEY NOT NULL,
    email TEXT NOT NULL,
    ip TEXT NOT NULL,
    succeeded INTEGER NOT NULL,
    created_at TEXT NOT NULL
  )`,
  "CREATE INDEX IF NOT EXISTS admin_login_attempts_email_created_idx ON admin_login_attempts (email, created_at)",
  "CREATE INDEX IF NOT EXISTS admin_login_attempts_ip_created_idx ON admin_login_attempts (ip, created_at)",
  `CREATE TABLE IF NOT EXISTS admin_password_resets (
    id TEXT PRIMARY KEY NOT NULL,
    admin_user_id TEXT NOT NULL,
    token_hash TEXT NOT NULL,
    expires_at TEXT NOT NULL,
    used_at TEXT,
    created_at TEXT NOT NULL,
    FOREIGN KEY (admin_user_id) REFERENCES admin_users(id)
  )`,
  "CREATE UNIQUE INDEX IF NOT EXISTS admin_password_resets_token_hash_idx ON admin_password_resets (token_hash)",
  `CREATE TABLE IF NOT EXISTS admin_activity_log (
    id TEXT PRIMARY KEY NOT NULL,
    actor_id TEXT,
    actor_email TEXT,
    action TEXT NOT NULL,
    entity_type TEXT NOT NULL,
    entity_id TEXT,
    detail TEXT,
    created_at TEXT NOT NULL
  )`,
  "CREATE INDEX IF NOT EXISTS admin_activity_log_created_at_idx ON admin_activity_log (created_at)",
  "CREATE INDEX IF NOT EXISTS admin_activity_log_actor_id_idx ON admin_activity_log (actor_id)",
];

let schemaReady: Promise<void> | null = null;

async function ensureSchema(d1: D1Database) {
  if (!schemaReady) {
    schemaReady = (async () => {
      for (const statement of SCHEMA_STATEMENTS) {
        await d1.prepare(statement).run();
      }
    })();
  }
  await schemaReady;
}

export async function getDb() {
  const d1 = await getD1Database();
  await ensureSchema(d1);
  return drizzle(d1, { schema });
}
