import { DatabaseSync } from "node:sqlite";
import path from "node:path";

export function openDb(dataDir) {
  const db = new DatabaseSync(path.join(dataDir, "studymate.db"));
  db.exec(`
  PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;
  CREATE TABLE IF NOT EXISTS users(
    id INTEGER PRIMARY KEY, email TEXT UNIQUE NOT NULL, name TEXT NOT NULL, pass_hash TEXT NOT NULL,
    avatar TEXT, language TEXT NOT NULL DEFAULT 'ar', theme TEXT NOT NULL DEFAULT 'light',
    device_id TEXT NOT NULL, created_at INTEGER NOT NULL);
  CREATE TABLE IF NOT EXISTS sessions(
    id TEXT PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    device_id TEXT NOT NULL, created_at INTEGER NOT NULL, last_seen INTEGER NOT NULL, revoked INTEGER NOT NULL DEFAULT 0);
  CREATE TABLE IF NOT EXISTS profiles(user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE, data TEXT NOT NULL, updated_at INTEGER NOT NULL);
  CREATE TABLE IF NOT EXISTS plans(user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE, data TEXT NOT NULL, updated_at INTEGER NOT NULL);
  CREATE TABLE IF NOT EXISTS subscriptions(user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE, expires_at INTEGER NOT NULL, plan_code TEXT, updated_at INTEGER NOT NULL);
  CREATE TABLE IF NOT EXISTS payments(
    id INTEGER PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    plan_code TEXT NOT NULL, amount INTEGER NOT NULL, sender_phone TEXT NOT NULL, reference TEXT,
    image TEXT NOT NULL, image_hash TEXT UNIQUE NOT NULL, status TEXT NOT NULL DEFAULT 'pending',
    note TEXT, created_at INTEGER NOT NULL, reviewed_at INTEGER);
  CREATE INDEX IF NOT EXISTS idx_pay_status ON payments(status, created_at);
  CREATE TABLE IF NOT EXISTS support(
    id INTEGER PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    subject TEXT NOT NULL, message TEXT NOT NULL, reply TEXT, status TEXT NOT NULL DEFAULT 'open',
    created_at INTEGER NOT NULL, replied_at INTEGER);
  `);
  // ترقية القاعدة القديمة من غير ما نمس بياناتها (إضافة أعمدة فقط)
  const cols = db.prepare("PRAGMA table_info(users)").all().map((c) => c.name);
  if (!cols.includes("must_change_pw")) db.exec("ALTER TABLE users ADD COLUMN must_change_pw INTEGER NOT NULL DEFAULT 0");
  if (!cols.includes("terms_at")) db.exec("ALTER TABLE users ADD COLUMN terms_at INTEGER");
  return db;
}
