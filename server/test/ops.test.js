import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawn, spawnSync } from "node:child_process";
import { DatabaseSync } from "node:sqlite";
import { createApp } from "../src/app.js";
import { openDb } from "../src/db.js";

const tmp = (p) => fs.mkdtempSync(path.join(os.tmpdir(), p));
const PNG = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==";
async function boot(over = {}) {
  const dir = tmp("sm-ops-"), app = createApp({ DATA_DIR: dir, ADMIN_KEY: "k".repeat(32), CORS_ORIGIN: "*", ...over });
  await new Promise((r) => app.server.listen(0, r));
  const base = `http://127.0.0.1:${app.server.address().port}`;
  const call = async (method, url, body, token, headers = {}) => {
    const r = await fetch(base + url, { method, headers: { "Content-Type": "application/json", ...(token ? { Authorization: "Bearer " + token } : {}), ...headers }, body: body ? JSON.stringify(body) : undefined });
    const ct = r.headers.get("content-type") || ""; return { s: r.status, b: ct.includes("json") ? await r.json() : await r.text() };
  };
  return { app, dir, base, call, admin: (m, u, b) => call(m, u, b, null, { "x-admin-key": "k".repeat(32) }) };
}
const reg = (call, email, extra = {}) => call("POST", "/api/auth/register", { email, name: "Student", password: "12345678", deviceId: "device-aaaa1", acceptTerms: true, ...extra });

test("terms: registration needs explicit acceptance and records it; pages are served", async (t) => {
  const { app, base, call } = await boot(); t.after(() => app.close());
  const no = await reg(call, "a@x.com", { acceptTerms: undefined }); assert.equal(no.s, 400); assert.equal(no.b.error.code, "TERMS_REQUIRED");
  assert.equal((await reg(call, "a@x.com", { acceptTerms: "yes" })).s, 400);
  assert.equal((await reg(call, "a@x.com")).s, 201);
  for (const p of ["/terms", "/privacy"]) { const r = await fetch(base + p); assert.equal(r.status, 200); assert.match(await r.text(), /studiQ/); }
});

test("forgot password: admin sets a temporary password, student must change it", async (t) => {
  const { app, call, admin } = await boot(); t.after(() => app.close());
  const r = await reg(call, "s@x.com"); assert.equal(r.s, 201); assert.equal(r.b.user.mustChangePassword, false);
  const uid = r.b.user.id;
  assert.equal((await call("POST", "/api/admin/users/" + uid + "/reset-password", {}, r.b.token)).s, 401); // توكن الطالب مش أدمن
  const rp = await admin("POST", "/api/admin/users/" + uid + "/reset-password", {}); assert.equal(rp.s, 200); assert.match(rp.b.password, /^[a-zA-Z0-9]{10}$/);
  assert.equal((await call("GET", "/api/me", null, r.b.token)).s, 401); // الجلسات القديمة اتلغت
  assert.equal((await call("POST", "/api/auth/login", { email: "s@x.com", password: "12345678", deviceId: "device-aaaa1" })).s, 401); // القديمة مبقتش تشتغل
  const lg = await call("POST", "/api/auth/login", { email: "s@x.com", password: rp.b.password, deviceId: "device-newphone1" });
  assert.equal(lg.s, 200); assert.equal(lg.b.user.mustChangePassword, true); // جهاز جديد اتربط
  const ch = await call("POST", "/api/me/password", { current: rp.b.password, next: "my-new-password" }, lg.b.token); assert.equal(ch.s, 200);
  assert.equal((await call("GET", "/api/me", null, lg.b.token)).b.user.mustChangePassword, false);
  assert.equal((await call("POST", "/api/auth/login", { email: "s@x.com", password: "my-new-password", deviceId: "device-newphone1" })).s, 200);
  assert.equal((await admin("POST", "/api/admin/users/99999/reset-password", {})).s, 404);
});

test("old database is upgraded in place without losing data", () => {
  const dir = tmp("sm-old-"), f = path.join(dir, "studymate.db"), old = new DatabaseSync(f);
  old.exec(`CREATE TABLE users(id INTEGER PRIMARY KEY, email TEXT UNIQUE NOT NULL, name TEXT NOT NULL, pass_hash TEXT NOT NULL, avatar TEXT, language TEXT NOT NULL DEFAULT 'ar', theme TEXT NOT NULL DEFAULT 'light', device_id TEXT NOT NULL, created_at INTEGER NOT NULL);
    INSERT INTO users(email,name,pass_hash,device_id,created_at) VALUES('old@x.com','Old','h','d',1);`); old.close();
  const db = openDb(dir), u = db.prepare("SELECT * FROM users").get();
  assert.equal(u.email, "old@x.com"); assert.equal(u.must_change_pw, 0); assert.equal(u.terms_at, null); db.close();
  openDb(dir).close(); // تشغيل تاني ما يكسرش
});

test("backup + restore round trip keeps users and uploaded files", async (t) => {
  const { app, dir, call } = await boot(); t.after(() => app.close());
  const r = await reg(call, "b@x.com"); assert.equal((await call("PUT", "/api/me/avatar", { image: PNG }, r.b.token)).s, 200);
  const out = tmp("sm-bk-"), env = { ...process.env, DATA_DIR: dir, BACKUP_DIR: out, BACKUP_KEEP: "2" };
  for (let i = 0; i < 3; i++) { const b = spawnSync(process.execPath, ["--disable-warning=ExperimentalWarning", "scripts/backup.js"], { env, encoding: "utf8" }); assert.equal(b.status, 0, b.stderr); await new Promise((r) => setTimeout(r, 1100)); }
  const files = fs.readdirSync(out).filter((f) => f.endsWith(".tar.gz")).sort(); assert.equal(files.length, 2); // الأقدم اتشال
  const target = tmp("sm-restore-"), restored = path.join(target, "data");
  const rs = spawnSync(process.execPath, ["--disable-warning=ExperimentalWarning", "scripts/restore.js", path.join(out, files.at(-1))], { env: { ...process.env, DATA_DIR: restored }, encoding: "utf8" });
  assert.equal(rs.status, 0, rs.stderr); assert.match(rs.stdout, /عدد المستخدمين: 1/);
  assert.equal(fs.readdirSync(path.join(restored, "uploads", "avatars")).length, 1);
  const again = spawnSync(process.execPath, ["--disable-warning=ExperimentalWarning", "scripts/restore.js", path.join(out, files.at(-1))], { env: { ...process.env, DATA_DIR: restored }, encoding: "utf8" });
  assert.equal(again.status, 1); // يرفض يكتب فوق بيانات موجودة من غير --force
  const forced = spawnSync(process.execPath, ["--disable-warning=ExperimentalWarning", "scripts/restore.js", path.join(out, files.at(-1)), "--force"], { env: { ...process.env, DATA_DIR: restored }, encoding: "utf8" });
  assert.equal(forced.status, 0, forced.stderr); assert.ok(fs.readdirSync(target).some((n) => n.startsWith("data.before-restore-"))); // القديم اتحفظ مش اتمسح
});

test("gen-env creates strong secrets; production refuses weak ones", async () => {
  const dir = tmp("sm-env-"), file = path.join(dir, ".env");
  const g = spawnSync(process.execPath, ["scripts/gen-env.js", "--domain", "https://studiq.example.com/", "--email", "Admin@Studiq.example.com"], { env: { ...process.env, ENV_FILE: file }, encoding: "utf8" });
  assert.equal(g.status, 0, g.stderr);
  const env = Object.fromEntries(fs.readFileSync(file, "utf8").split("\n").filter((l) => /^[A-Z_]+=/.test(l)).map((l) => [l.split("=")[0], l.slice(l.indexOf("=") + 1)]));
  assert.equal(env.CORS_ORIGIN, "https://studiq.example.com"); assert.equal(env.ADMIN_KEY.length, 64); assert.ok(env.ADMIN_PASSWORD.length >= 20); assert.equal(env.TRUST_PROXY, "1");
  assert.equal(fs.statSync(file).mode & 0o777, 0o600);
  assert.equal(spawnSync(process.execPath, ["scripts/gen-env.js", "--domain", "a.com", "--email", "a@a.com"], { env: { ...process.env, ENV_FILE: file }, encoding: "utf8" }).status, 1); // مايكتبش فوق الموجود
  const weak = spawnSync(process.execPath, ["--disable-warning=ExperimentalWarning", "src/server.js"], { env: { ...process.env, NODE_ENV: "production", DATA_DIR: tmp("sm-w-"), ADMIN_KEY: "change-me-to-a-long-random-string", CORS_ORIGIN: "https://a.com" }, encoding: "utf8", timeout: 8000 });
  assert.equal(weak.status, 1); assert.match(weak.stderr, /ADMIN_KEY ضعيف/);
  const child = spawn(process.execPath, ["--disable-warning=ExperimentalWarning", "src/server.js"], { env: { ...process.env, ...env, DATA_DIR: tmp("sm-ok-"), PORT: "4871", HOST: "127.0.0.1" }, stdio: "ignore" });
  try { let ok = false; for (let i = 0; i < 30 && !ok; i++) { await new Promise((r) => setTimeout(r, 200)); try { ok = (await fetch("http://127.0.0.1:4871/api/health")).ok; } catch {} } assert.ok(ok, "السيرفر لازم يشتغل بالـ env المتولّد"); }
  finally { child.kill(); }
});
