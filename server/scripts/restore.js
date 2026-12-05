#!/usr/bin/env node
// استرجاع نسخة احتياطية. وقّف السيرفر الأول!
// الاستخدام: node scripts/restore.js backups/studiq-backup-XXXX.tar.gz [--force]
// مع --force: البيانات الحالية بتتنقل لمجلد data.before-restore-... (مش بتتمسح).
import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { execFileSync } from "node:child_process";

const archive = process.argv[2], force = process.argv.includes("--force");
const dataDir = path.resolve(process.env.DATA_DIR || "./data");
if (!archive || !fs.existsSync(archive)) { console.error("الاستخدام: node scripts/restore.js <ملف-النسخة.tar.gz> [--force]"); process.exit(1); }
if (!execFileSync("tar", ["-tzf", archive]).toString().includes("studymate.db")) { console.error("✖ الملف ده مش نسخة studiQ صحيحة."); process.exit(1); }
if (fs.existsSync(path.join(dataDir, "studymate.db"))) {
  if (!force) { console.error(`✖ فيه بيانات حالية في ${dataDir}. وقّف السيرفر وكرّر الأمر مع --force (البيانات الحالية هتتحفظ في مجلد جنبها).`); process.exit(1); }
  const keepDir = dataDir + ".before-restore-" + new Date().toISOString().replace(/[-:]/g, "").replace(/\..+/, "").replace("T", "-");
  fs.renameSync(dataDir, keepDir); console.log("• البيانات الحالية اتنقلت إلى: " + keepDir);
}
fs.mkdirSync(dataDir, { recursive: true });
execFileSync("tar", ["-xzf", archive, "-C", dataDir]);
const db = new DatabaseSync(path.join(dataDir, "studymate.db"));
const n = db.prepare("SELECT COUNT(*) AS n FROM users").get().n; db.close();
console.log(`✔ تم الاسترجاع إلى ${dataDir} — عدد المستخدمين: ${n}. شغّل السيرفر.`);
