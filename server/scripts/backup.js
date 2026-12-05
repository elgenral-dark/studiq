#!/usr/bin/env node
// نسخة احتياطية كاملة: قاعدة البيانات (نسخة متسقة حتى والسيرفر شغّال) + صور الدفع والبروفايل + مفتاح التوقيع.
// الاستخدام: node scripts/backup.js        (يتحكم فيه DATA_DIR / BACKUP_DIR / BACKUP_KEEP / BACKUP_UPLOAD_CMD)
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { execFileSync, execSync } from "node:child_process";

const dataDir = path.resolve(process.env.DATA_DIR || "./data");
const outDir = path.resolve(process.env.BACKUP_DIR || "./backups");
const keep = Math.max(1, Number(process.env.BACKUP_KEEP || 14));
const dbFile = path.join(dataDir, "studymate.db");
if (!fs.existsSync(dbFile)) { console.error("✖ مفيش قاعدة بيانات في " + dataDir); process.exit(1); }

fs.mkdirSync(outDir, { recursive: true, mode: 0o700 });
const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\..+/, "").replace("T", "-");
const work = fs.mkdtempSync(path.join(os.tmpdir(), "studiq-bk-"));
try {
  const snap = path.join(work, "studymate.db");
  const db = new DatabaseSync(dbFile);
  db.exec("PRAGMA busy_timeout = 5000");
  db.exec(`VACUUM INTO '${snap.replace(/'/g, "''")}'`);
  db.close();
  const chk = new DatabaseSync(snap), res = chk.prepare("PRAGMA integrity_check").get(); chk.close();
  if (Object.values(res)[0] !== "ok") throw new Error("فحص سلامة القاعدة فشل: " + JSON.stringify(res));
  if (fs.existsSync(path.join(dataDir, "uploads"))) fs.cpSync(path.join(dataDir, "uploads"), path.join(work, "uploads"), { recursive: true });
  const sk = path.join(dataDir, "secret.key"); if (fs.existsSync(sk)) fs.copyFileSync(sk, path.join(work, "secret.key"));
  const out = path.join(outDir, `studiq-backup-${stamp}.tar.gz`);
  execFileSync("tar", ["-czf", out, "-C", work, "."]);
  fs.chmodSync(out, 0o600);
  if (!execFileSync("tar", ["-tzf", out]).toString().includes("studymate.db")) throw new Error("النسخة مش كاملة");
  const all = fs.readdirSync(outDir).filter((f) => /^studiq-backup-\d{8}-\d{6}\.tar\.gz$/.test(f)).sort();
  for (const f of all.slice(0, Math.max(0, all.length - keep))) fs.unlinkSync(path.join(outDir, f)); // بنشيل النسخ الأقدم بس
  console.log(`✔ نسخة جاهزة: ${out} (${(fs.statSync(out).size / 1048576).toFixed(2)} MB) — محتفظ بآخر ${Math.min(keep, all.length)} نسخة`);
  if (process.env.BACKUP_UPLOAD_CMD) { execSync(process.env.BACKUP_UPLOAD_CMD, { stdio: "inherit", env: { ...process.env, BACKUP_FILE: out } }); console.log("✔ اترفعت النسخة بره السيرفر"); }
} catch (e) { console.error("✖ فشل النسخ الاحتياطي: " + e.message); process.exitCode = 1; }
finally { fs.rmSync(work, { recursive: true, force: true }); }
