import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import crypto from "node:crypto";
import { loadConfig, PLANS } from "./config.js";
import { openDb } from "./db.js";
import { HttpError, bad, hashPassword, verifyPassword, signToken, verifyToken, safeEqual, readJson, createLimiter, parseImage } from "./util.js";
import { validateProfile } from "./profile.js";
import { generatePlan, doneLessons } from "./planner.js";
import { methodsFor } from "./methods.js";

const PUBLIC_DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "public");
const MIME = { html: "text/html; charset=utf-8", js: "text/javascript; charset=utf-8", webmanifest: "application/manifest+json", svg: "image/svg+xml", png: "image/png" };
const CSP = "default-src 'self'; img-src 'self' data: blob:; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; script-src 'self'; connect-src 'self'; manifest-src 'self'; worker-src 'self'; frame-ancestors 'none'; base-uri 'none'";
const LANGS = ["ar", "ar-EG", "en"], THEMES = ["light", "dark", "system"];
const EMAIL = /^[^\s@]{1,64}@[^\s@]{1,255}\.[^\s@]{2,}$/;
const PHONE = /^01[0125]\d{8}$/;
const TRIAL_HOURS = 24;
const J = JSON.stringify, now = () => Date.now();

export function createApp(over = {}) {
  const cfg = loadConfig(over);
  const db = openDb(cfg.dataDir);
  const limit = createLimiter();
  const q = (sql) => db.prepare(sql);

  const userDto = (u) => ({ id: u.id, email: u.email, name: u.name, language: u.language, theme: u.theme, hasAvatar: !!u.avatar, mustChangePassword: !!u.must_change_pw, createdAt: new Date(u.created_at).toISOString() });
  function subInfo(uid) {
    const r = q("SELECT * FROM subscriptions WHERE user_id=?").get(uid);
    const exp = r?.expires_at || 0, active = exp > now();
    const pending = q("SELECT id, plan_code AS planCode, created_at AS createdAt FROM payments WHERE user_id=? AND status='pending'").get(uid) || null;
    const isTrial = r?.plan_code === "trial";
    const hoursLeft = active ? Math.max(1, Math.ceil((exp - now()) / 36e5)) : 0;
    return {
      active, expired: !!exp && !active, isTrial, trialActive: active && isTrial, trialExpired: isTrial && !active,
      expiresAt: exp ? new Date(exp).toISOString() : null,
      daysLeft: active ? Math.ceil((exp - now()) / 864e5) : 0, hoursLeft,
      plan: r?.plan_code || null, pendingPayment: pending,
    };
  }
  const needActive = (uid) => {
    const s = subInfo(uid);
    if (!s.active) throw new HttpError(402, "SUBSCRIPTION_REQUIRED", s.trialExpired ? "انتهت فترة التجربة المجانية (24 ساعة). بياناتك محفوظة — اشترك عشان تكمل." : "اشتراكك منتهي أو لسه متفعّلش. اشترك عشان تكمل.", { whatsapp: cfg.whatsapp, trialExpired: s.trialExpired });
  };
  function newSession(user, deviceId) {
    q("UPDATE sessions SET revoked=1 WHERE user_id=?").run(user.id); // جلسة واحدة نشطة فقط
    const sid = crypto.randomUUID();
    q("INSERT INTO sessions(id,user_id,device_id,created_at,last_seen) VALUES(?,?,?,?,?)").run(sid, user.id, deviceId, now(), now());
    return signToken({ sid, uid: user.id, exp: now() + cfg.tokenDays * 864e5 }, cfg.secret);
  }
  const checkDevice = (v) => { const s = String(v ?? ""); if (s.length < 8 || s.length > 100) throw bad("BAD_DEVICE", "معرّف الجهاز مطلوب (deviceId)."); return s; };
  const saveFile = (kind, p) => { const name = crypto.randomBytes(16).toString("hex") + "." + p.ext; fs.writeFileSync(path.join(cfg.dataDir, "uploads", kind, name), p.buf); return name; };
  const delFile = (kind, name) => { if (name) fs.rm(path.join(cfg.dataDir, "uploads", kind, path.basename(name)), { force: true }, () => {}); };
  const sendFile = (res, kind, name) => {
    const f = path.join(cfg.dataDir, "uploads", kind, path.basename(name || ""));
    if (!name || !fs.existsSync(f)) throw new HttpError(404, "NO_FILE", "الصورة مش موجودة.");
    const ext = path.extname(f).slice(1), type = ext === "jpg" ? "image/jpeg" : "image/" + ext;
    res.writeHead(200, { "Content-Type": type, "Cache-Control": "private, max-age=3600" }); res.end(fs.readFileSync(f)); return false;
  };
  const tx = (fn) => { db.exec("BEGIN"); try { const r = fn(); db.exec("COMMIT"); return r; } catch (e) { db.exec("ROLLBACK"); throw e; } };
  const getProfile = (uid) => { const r = q("SELECT data FROM profiles WHERE user_id=?").get(uid); return r ? JSON.parse(r.data) : null; };
  const getPlan = (uid) => { const r = q("SELECT data, updated_at FROM plans WHERE user_id=?").get(uid); return r ? { plan: JSON.parse(r.data), updatedAt: r.updated_at } : null; };
  const putPlan = (uid, plan) => { const t = now(); q("INSERT INTO plans(user_id,data,updated_at) VALUES(?,?,?) ON CONFLICT(user_id) DO UPDATE SET data=excluded.data, updated_at=excluded.updated_at").run(uid, J(plan), t); return t; };

  // ---------- المسارات ----------
  // auth: "public" | "user" | "admin"
  const routes = [];
  const R = (method, p, auth, handler, maxBody = 64 * 1024) =>
    routes.push({ method, re: new RegExp("^" + p.replace(/:(\w+)/g, "(?<$1>[^/]+)") + "$"), auth, handler, maxBody });

  R("GET", "/api/health", "public", () => ({ ok: true }));
  R("GET", "/api/config", "public", () => ({
    plans: Object.values(PLANS), trialHours: TRIAL_HOURS, vodafoneCash: cfg.vodafoneCash, whatsapp: cfg.whatsapp,
    whatsappLink: `https://wa.me/${cfg.whatsapp}`, languages: LANGS, themes: THEMES,
  }));

  R("POST", "/api/auth/register", "public", ({ body, ip }) => {
    limit("reg:" + ip, 10, 3600e3);
    const email = String(body.email ?? "").trim().toLowerCase(), name = String(body.name ?? "").trim();
    if (!EMAIL.test(email)) throw bad("BAD_EMAIL", "البريد الإلكتروني غير صحيح.");
    if (name.length < 2 || name.length > 60) throw bad("BAD_NAME", "الاسم لازم يبقى من 2 إلى 60 حرف.");
    const pw = String(body.password ?? "");
    if (pw.length < 8 || pw.length > 100) throw bad("WEAK_PASSWORD", "كلمة السر لازم تكون 8 حروف على الأقل.");
    if (body.acceptTerms !== true) throw bad("TERMS_REQUIRED", "لازم توافق على شروط الاستخدام وسياسة الخصوصية.");
    const deviceId = checkDevice(body.deviceId);
    const language = LANGS.includes(body.language) ? body.language : "ar";
    if ((q("SELECT 1 FROM users WHERE email=?").get(email) || (cfg.adminEmail && email === cfg.adminEmail))) throw new HttpError(409, "EMAIL_TAKEN", "البريد ده مسجّل قبل كده.");
    const createdAt = now(), trialExp = createdAt + TRIAL_HOURS * 36e5;
    const id = tx(() => {
      const uid = Number(q("INSERT INTO users(email,name,pass_hash,language,device_id,created_at,terms_at) VALUES(?,?,?,?,?,?,?)").run(email, name, hashPassword(pw), language, deviceId, createdAt, createdAt).lastInsertRowid);
      q("INSERT INTO subscriptions(user_id,expires_at,plan_code,updated_at) VALUES(?,?,'trial',?)").run(uid, trialExp, createdAt);
      return uid;
    });
    const user = q("SELECT * FROM users WHERE id=?").get(id);
    return { status: 201, body: { token: newSession(user, deviceId), user: userDto(user), subscription: subInfo(id) } };
  });

  R("POST", "/api/auth/login", "public", ({ body, ip }) => {
    const email = String(body.email ?? "").trim().toLowerCase();
    limit("login:" + ip, 15, 15 * 60e3); limit("loginE:" + email, 8, 15 * 60e3);
    const deviceId = checkDevice(body.deviceId);
    const user = q("SELECT * FROM users WHERE email=?").get(email);
    if (!user || !verifyPassword(String(body.password ?? ""), user.pass_hash)) throw new HttpError(401, "BAD_CREDENTIALS", "البريد أو كلمة السر غلط.");
    if (user.device_id.startsWith("reset-")) { q("UPDATE users SET device_id=? WHERE id=?").run(deviceId, user.id); user.device_id = deviceId; } // بعد ريسيت من الأدمن: أول جهاز يتربط
    if (user.device_id !== deviceId) throw new HttpError(403, "DEVICE_LOCKED", "الحساب ده مربوط بجهاز تاني. الحساب مش مسموح يتشارك. لو غيّرت جهازك كلّم الدعم.", { whatsapp: cfg.whatsapp });
    return { token: newSession(user, deviceId), user: userDto(user), subscription: subInfo(user.id) };
  });

  R("POST", "/api/auth/logout", "user", ({ session }) => { q("UPDATE sessions SET revoked=1 WHERE id=?").run(session.id); return { ok: true }; });

  R("GET", "/api/me", "user", ({ user }) => ({ user: userDto(user), subscription: subInfo(user.id) }));
  R("PATCH", "/api/me", "user", ({ user, body }) => {
    const name = body.name === undefined ? user.name : String(body.name).trim();
    if (name.length < 2 || name.length > 60) throw bad("BAD_NAME", "الاسم لازم يبقى من 2 إلى 60 حرف.");
    const language = body.language === undefined ? user.language : body.language, theme = body.theme === undefined ? user.theme : body.theme;
    if (!LANGS.includes(language)) throw bad("BAD_LANGUAGE", "لغة غير مدعومة.");
    if (!THEMES.includes(theme)) throw bad("BAD_THEME", "مظهر غير مدعوم.");
    q("UPDATE users SET name=?, language=?, theme=? WHERE id=?").run(name, language, theme, user.id);
    return { user: userDto(q("SELECT * FROM users WHERE id=?").get(user.id)) };
  });
  R("PUT", "/api/me/avatar", "user", ({ user, body }) => {
    const name = saveFile("avatars", parseImage(body.image, 2 * 1048576));
    q("UPDATE users SET avatar=? WHERE id=?").run(name, user.id); delFile("avatars", user.avatar);
    return { ok: true, hasAvatar: true };
  }, 3.5 * 1048576);
  R("DELETE", "/api/me/avatar", "user", ({ user }) => { q("UPDATE users SET avatar=NULL WHERE id=?").run(user.id); delFile("avatars", user.avatar); return { ok: true }; });
  R("GET", "/api/me/avatar", "user", ({ user, res }) => sendFile(res, "avatars", user.avatar));
  R("POST", "/api/me/email", "user", ({ user, body }) => {
    limit("email:" + user.id, 5, 15 * 60e3);
    if (!verifyPassword(String(body.password ?? ""), user.pass_hash)) throw new HttpError(401, "BAD_CREDENTIALS", "كلمة السر غلط.");
    const email = String(body.email ?? "").trim().toLowerCase();
    if (!EMAIL.test(email)) throw bad("BAD_EMAIL", "البريد الإلكتروني غير صحيح.");
    if (email !== user.email && (q("SELECT 1 FROM users WHERE email=?").get(email) || (cfg.adminEmail && email === cfg.adminEmail))) throw new HttpError(409, "EMAIL_TAKEN", "البريد ده مسجّل قبل كده.");
    q("UPDATE users SET email=? WHERE id=?").run(email, user.id);
    return { user: userDto(q("SELECT * FROM users WHERE id=?").get(user.id)) };
  });
  R("POST", "/api/me/password", "user", ({ user, session, body, ip }) => {
    limit("pw:" + user.id, 5, 15 * 60e3);
    if (!verifyPassword(String(body.current ?? ""), user.pass_hash)) throw new HttpError(401, "BAD_CREDENTIALS", "كلمة السر الحالية غلط.");
    const next = String(body.next ?? "");
    if (next.length < 8 || next.length > 100) throw bad("WEAK_PASSWORD", "كلمة السر الجديدة لازم تكون 8 حروف على الأقل.");
    q("UPDATE users SET pass_hash=?, must_change_pw=0 WHERE id=?").run(hashPassword(next), user.id);
    q("UPDATE sessions SET revoked=1 WHERE user_id=? AND id<>?").run(user.id, session.id);
    return { ok: true };
  });
  R("DELETE", "/api/me", "user", ({ user, body }) => {
    if (!verifyPassword(String(body.password ?? ""), user.pass_hash)) throw new HttpError(401, "BAD_CREDENTIALS", "كلمة السر غلط.");
    for (const p of q("SELECT image FROM payments WHERE user_id=?").all(user.id)) delFile("payments", p.image);
    delFile("avatars", user.avatar); q("DELETE FROM users WHERE id=?").run(user.id);
    return { ok: true };
  });

  // الاشتراك والدفع
  R("GET", "/api/subscription", "user", ({ user }) => ({ subscription: subInfo(user.id) }));
  R("POST", "/api/payments", "user", ({ user, body }) => {
    limit("pay:" + user.id, 10, 864e5);
    const plan = PLANS[body.planCode];
    if (!plan) throw bad("BAD_PLAN", "باقة غير موجودة.");
    const phone = String(body.senderPhone ?? "").trim();
    if (!PHONE.test(phone)) throw bad("BAD_PHONE", "رقم فودافون كاش اللي حوّلت منه غير صحيح.");
    if (q("SELECT 1 FROM payments WHERE user_id=? AND status='pending'").get(user.id)) throw new HttpError(409, "PENDING_EXISTS", "عندك طلب دفع لسه تحت المراجعة.");
    const img = parseImage(body.image, 5 * 1048576);
    const hash = crypto.createHash("sha256").update(img.buf).digest("hex");
    if (q("SELECT 1 FROM payments WHERE image_hash=?").get(hash)) throw new HttpError(409, "DUPLICATE_IMAGE", "صورة التحويل دي اتبعتت قبل كده.");
    const name = saveFile("payments", img);
    const id = Number(q("INSERT INTO payments(user_id,plan_code,amount,sender_phone,reference,image,image_hash,created_at) VALUES(?,?,?,?,?,?,?,?)")
      .run(user.id, plan.code, plan.price, phone, String(body.reference ?? "").slice(0, 60) || null, name, hash, now()).lastInsertRowid);
    return { status: 201, body: { payment: { id, planCode: plan.code, amount: plan.price, status: "pending" }, message: "تم استلام صورة التحويل وهنراجعها ونفعّل اشتراكك قريب." } };
  }, 7.5 * 1048576);
  R("GET", "/api/payments", "user", ({ user }) => ({
    payments: q("SELECT id, plan_code AS planCode, amount, status, note, created_at AS createdAt, reviewed_at AS reviewedAt FROM payments WHERE user_id=? ORDER BY id DESC").all(user.id),
  }));

  // بيانات الطالب والخطة
  R("GET", "/api/profile", "user", ({ user }) => ({ profile: getProfile(user.id) }));
  R("PUT", "/api/profile", "user", ({ user, body }) => {
    const p = validateProfile(body.profile ?? body);
    q("INSERT INTO profiles(user_id,data,updated_at) VALUES(?,?,?) ON CONFLICT(user_id) DO UPDATE SET data=excluded.data, updated_at=excluded.updated_at").run(user.id, J(p), now());
    return { profile: p };
  });
  R("GET", "/api/methods", "user", ({ query }) => methodsFor(query.get("style"), query.get("subject")));
  R("POST", "/api/plan/generate", "user", ({ user, body }) => {
    needActive(user.id);
    let profile = getProfile(user.id);
    if (body.profile) { profile = validateProfile(body.profile); q("INSERT INTO profiles(user_id,data,updated_at) VALUES(?,?,?) ON CONFLICT(user_id) DO UPDATE SET data=excluded.data, updated_at=excluded.updated_at").run(user.id, J(profile), now()); }
    if (!profile) throw bad("NO_PROFILE", "املا بيانات الطالب الأول.");
    const startDate = /^\d{4}-\d{2}-\d{2}$/.test(body.today || "") ? body.today : undefined;
    const old = body.keepProgress === false ? null : getPlan(user.id)?.plan;
    const plan = generatePlan(profile, { startDate, doneBySubject: doneLessons(old) });
    return { plan, updatedAt: putPlan(user.id, plan) };
  });
  R("GET", "/api/plan", "user", ({ user }) => { needActive(user.id); return getPlan(user.id) || { plan: null, updatedAt: null }; });
  R("PUT", "/api/plan", "user", ({ user, body }) => {
    needActive(user.id);
    if (!body.plan || !Array.isArray(body.plan.days) || body.plan.days.length > 400) throw bad("BAD_PLAN", "الخطة غير صحيحة.");
    const cur = getPlan(user.id);
    if (cur && body.baseUpdatedAt && body.baseUpdatedAt < cur.updatedAt) throw new HttpError(409, "PLAN_CONFLICT", "الخطة اتعدّلت من مكان تاني. حدّثها الأول.", { updatedAt: cur.updatedAt });
    return { updatedAt: putPlan(user.id, body.plan) };
  }, 1048576);
  R("PATCH", "/api/plan/tasks", "user", ({ user, body }) => {
    needActive(user.id);
    const cur = getPlan(user.id); if (!cur) throw new HttpError(404, "NO_PLAN", "مفيش خطة.");
    const task = cur.plan.days.find((d) => d.date === body.date)?.tasks.find((t) => t.id === Number(body.id));
    if (!task) throw new HttpError(404, "NO_TASK", "المهمة مش موجودة.");
    task.done = !!body.done;
    return { task, updatedAt: putPlan(user.id, cur.plan) };
  });

  // الدعم
  R("POST", "/api/support", "user", ({ user, body }) => {
    limit("sup:" + user.id, 5, 3600e3);
    const subject = String(body.subject ?? "").trim(), message = String(body.message ?? "").trim();
    if (subject.length < 2 || subject.length > 100) throw bad("BAD_SUBJECT", "اكتب عنوان للرسالة.");
    if (message.length < 5 || message.length > 2000) throw bad("BAD_MESSAGE", "الرسالة لازم تكون من 5 إلى 2000 حرف.");
    const id = Number(q("INSERT INTO support(user_id,subject,message,created_at) VALUES(?,?,?,?)").run(user.id, subject, message, now()).lastInsertRowid);
    return { status: 201, body: { id, whatsappLink: `https://wa.me/${cfg.whatsapp}?text=${encodeURIComponent(subject)}` } };
  });
  R("GET", "/api/support", "user", ({ user }) => ({
    whatsappLink: `https://wa.me/${cfg.whatsapp}`,
    messages: q("SELECT id, subject, message, reply, status, created_at AS createdAt, replied_at AS repliedAt FROM support WHERE user_id=? ORDER BY id DESC").all(user.id),
  }));

  // الأدمن: تسجيل دخول بإيميل + كلمة سر من .env (ADMIN_EMAIL / ADMIN_PASSWORD) أو هيدر x-admin-key
  R("POST", "/api/admin/login", "public", ({ body, ip }) => {
    if (!cfg.adminEmail || !cfg.adminPassword) throw new HttpError(503, "ADMIN_DISABLED", "صفحة الأدمن مش مفعّلة.");
    limit("adminlogin:" + ip, 10, 15 * 60e3); limit("adminlogin:all", 40, 15 * 60e3);
    const okE = safeEqual(String(body.email ?? "").trim().toLowerCase(), cfg.adminEmail), okP = safeEqual(String(body.password ?? ""), cfg.adminPassword);
    if (!(okE && okP)) throw new HttpError(401, "BAD_CREDENTIALS", "الإيميل أو كلمة السر غلط.");
    const exp = now() + 8 * 3600e3;
    return { token: signToken({ role: "admin", exp }, cfg.secret), expiresAt: new Date(exp).toISOString() };
  });
  // الأدمن (هيدر x-admin-key أو توكن الأدمن)
  R("GET", "/api/admin/payments", "admin", ({ query }) => {
    const st = query.get("status") || "pending";
    return { payments: q("SELECT p.id, p.user_id AS userId, u.name, u.email, p.plan_code AS planCode, p.amount, p.sender_phone AS senderPhone, p.reference, p.status, p.note, p.created_at AS createdAt FROM payments p JOIN users u ON u.id=p.user_id WHERE p.status=? ORDER BY p.id").all(st) };
  });
  R("GET", "/api/admin/payments/:id/image", "admin", ({ params, res }) => {
    const p = q("SELECT image FROM payments WHERE id=?").get(Number(params.id)); if (!p) throw new HttpError(404, "NOT_FOUND", "مش موجود.");
    return sendFile(res, "payments", p.image);
  });
  R("POST", "/api/admin/payments/:id/approve", "admin", ({ params }) => tx(() => {
    const p = q("SELECT * FROM payments WHERE id=?").get(Number(params.id));
    if (!p) throw new HttpError(404, "NOT_FOUND", "مش موجود.");
    if (p.status !== "pending") throw new HttpError(409, "ALREADY_REVIEWED", "الطلب اتراجع قبل كده.");
    const cur = q("SELECT expires_at FROM subscriptions WHERE user_id=?").get(p.user_id);
    const expires = Math.max(now(), cur?.expires_at || 0) + PLANS[p.plan_code].days * 864e5; // التجديد بيتضاف على المتبقي
    q("INSERT INTO subscriptions(user_id,expires_at,plan_code,updated_at) VALUES(?,?,?,?) ON CONFLICT(user_id) DO UPDATE SET expires_at=excluded.expires_at, plan_code=excluded.plan_code, updated_at=excluded.updated_at").run(p.user_id, expires, p.plan_code, now());
    q("UPDATE payments SET status='approved', reviewed_at=? WHERE id=?").run(now(), p.id);
    return { ok: true, subscription: subInfo(p.user_id) };
  }));
  R("POST", "/api/admin/payments/:id/reject", "admin", ({ params, body }) => {
    const p = q("SELECT status FROM payments WHERE id=?").get(Number(params.id));
    if (!p) throw new HttpError(404, "NOT_FOUND", "مش موجود.");
    if (p.status !== "pending") throw new HttpError(409, "ALREADY_REVIEWED", "الطلب اتراجع قبل كده.");
    q("UPDATE payments SET status='rejected', note=?, reviewed_at=? WHERE id=?").run(String(body.note ?? "").slice(0, 300) || null, now(), Number(params.id));
    return { ok: true };
  });
  R("GET", "/api/admin/users", "admin", () => ({ users: q("SELECT id, email, name, created_at AS createdAt FROM users ORDER BY id DESC LIMIT 500").all().map((u) => ({ ...u, subscription: subInfo(u.id) })) }));
  R("POST", "/api/admin/users/:id/reset-device", "admin", ({ params }) => {
    const id = Number(params.id); if (!q("SELECT 1 FROM users WHERE id=?").get(id)) throw new HttpError(404, "NOT_FOUND", "مش موجود.");
    q("UPDATE sessions SET revoked=1 WHERE user_id=?").run(id);
    q("UPDATE users SET device_id=? WHERE id=?").run("reset-" + crypto.randomUUID(), id); // أول جهاز يسجّل دخول بعدها يتربط
    return { ok: true, note: "أول جهاز هيسجّل دخول بعد كده هيتربط بالحساب." };
  });
  // نسيت كلمة السر: الأدمن يعمل كلمة سر مؤقتة ويبعتها للطالب، والطالب يغيّرها أول ما يدخل
  R("POST", "/api/admin/users/:id/reset-password", "admin", ({ params }) => {
    const id = Number(params.id), u = q("SELECT id, email, name FROM users WHERE id=?").get(id);
    if (!u) throw new HttpError(404, "NOT_FOUND", "مش موجود.");
    const alphabet = "abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // من غير حروف متشابهة (0/O و1/l/I)
    const temp = Array.from({ length: 10 }, () => alphabet[crypto.randomInt(alphabet.length)]).join("");
    q("UPDATE users SET pass_hash=?, must_change_pw=1, device_id=? WHERE id=?").run(hashPassword(temp), "reset-" + crypto.randomUUID(), id);
    q("UPDATE sessions SET revoked=1 WHERE user_id=?").run(id);
    return { password: temp, email: u.email, name: u.name, note: "ابعتها للطالب. هيتطلب منه يغيّرها أول ما يدخل، وأول جهاز يدخل بيها هيتربط بالحساب." };
  });
  R("POST", "/api/admin/users/:id/grant", "admin", ({ params, body }) => {
    const id = Number(params.id), days = Number(body.days);
    if (!q("SELECT 1 FROM users WHERE id=?").get(id)) throw new HttpError(404, "NOT_FOUND", "مش موجود.");
    if (!Number.isInteger(days) || days < 1 || days > 730) throw bad("BAD_DAYS", "عدد الأيام بين 1 و730.");
    const cur = q("SELECT expires_at FROM subscriptions WHERE user_id=?").get(id);
    q("INSERT INTO subscriptions(user_id,expires_at,plan_code,updated_at) VALUES(?,?,'manual',?) ON CONFLICT(user_id) DO UPDATE SET expires_at=excluded.expires_at, plan_code=excluded.plan_code, updated_at=excluded.updated_at").run(id, Math.max(now(), cur?.expires_at || 0) + days * 864e5, now());
    return { subscription: subInfo(id) };
  });
  R("GET", "/api/admin/support", "admin", ({ query }) => ({
    messages: q("SELECT s.id, s.user_id AS userId, u.name, u.email, s.subject, s.message, s.reply, s.status, s.created_at AS createdAt FROM support s JOIN users u ON u.id=s.user_id WHERE s.status=? ORDER BY s.id").all(query.get("status") || "open"),
  }));
  R("POST", "/api/admin/support/:id/reply", "admin", ({ params, body }) => {
    const reply = String(body.reply ?? "").trim(); if (!reply || reply.length > 2000) throw bad("BAD_REPLY", "اكتب رد.");
    const r = q("UPDATE support SET reply=?, status='answered', replied_at=? WHERE id=?").run(reply, now(), Number(params.id));
    if (!r.changes) throw new HttpError(404, "NOT_FOUND", "مش موجود.");
    return { ok: true };
  });

  // ---------- الخادم ----------
  const headers = (req) => ({
    "Access-Control-Allow-Origin": cfg.corsOrigin, "Vary": "Origin",
    "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Admin-Key", "Access-Control-Allow-Methods": "GET,POST,PUT,PATCH,DELETE,OPTIONS",
    "X-Content-Type-Options": "nosniff", "Referrer-Policy": "no-referrer", "Cache-Control": "no-store",
  });
  function authUser(req) {
    const m = /^Bearer (.+)$/.exec(req.headers.authorization || "");
    const t = m && verifyToken(m[1], cfg.secret);
    if (!t || t.role === "admin" || t.sid == null || t.uid == null) throw new HttpError(401, "UNAUTHORIZED", "سجّل دخول الأول.");
    const s = q("SELECT * FROM sessions WHERE id=?").get(t.sid);
    if (!s || s.revoked) throw new HttpError(401, "SESSION_REPLACED", "الجلسة انتهت أو اتفتح الحساب من مكان تاني. سجّل دخول تاني.");
    const user = q("SELECT * FROM users WHERE id=?").get(t.uid);
    if (!user) throw new HttpError(401, "UNAUTHORIZED", "الحساب مش موجود.");
    if (s.device_id !== user.device_id) throw new HttpError(401, "SESSION_REPLACED", "الجلسة مش مرتبطة بجهاز الحساب.");
    if (now() - s.last_seen > 6e4) q("UPDATE sessions SET last_seen=? WHERE id=?").run(now(), s.id);
    return { user, session: s };
  }

  const server = http.createServer(async (req, res) => {
    const h = headers(req);
    const wh = res.writeHead.bind(res); res.writeHead = (s, hd) => wh(s, { ...h, ...hd });
    const send = (status, obj) => { res.writeHead(status, { "Content-Type": "application/json; charset=utf-8" }); res.end(J(obj)); };
    try {
      if (req.method === "OPTIONS") { res.writeHead(204); return res.end(); }
      const url = new URL(req.url, "http://x");
      if (!url.pathname.startsWith("/api/")) { // الفرونت (ملفات static)
        if (req.method !== "GET" && req.method !== "HEAD") throw new HttpError(405, "METHOD_NOT_ALLOWED", "غير مسموح.");
        let name = url.pathname === "/" ? "index.html" : (url.pathname === "/admin" || url.pathname === "/admin/") ? "admin.html" : (url.pathname === "/terms" || url.pathname === "/terms/") ? "terms.html" : (url.pathname === "/privacy" || url.pathname === "/privacy/") ? "privacy.html" : url.pathname.slice(1);
        if (!/^[\w.-]+$/.test(name) || !fs.existsSync(path.join(PUBLIC_DIR, name))) { if (path.extname(name)) throw new HttpError(404, "NOT_FOUND", "مش موجود."); name = "index.html"; }
        const ext = path.extname(name).slice(1);
        res.writeHead(200, { "Content-Type": MIME[ext] || "application/octet-stream", "Cache-Control": "no-cache", "X-Content-Type-Options": "nosniff", "Content-Security-Policy": CSP, ...(name === "admin.html" ? { "X-Robots-Tag": "noindex, nofollow" } : {}), ...(name === "sw.js" ? { "Service-Worker-Allowed": "/" } : {}) });
        return res.end(fs.readFileSync(path.join(PUBLIC_DIR, name)));
      }
      let matched = null, params = {}, pathMatched = false;
      for (const r of routes) { const m = r.re.exec(url.pathname); if (m) { pathMatched = true; if (r.method === req.method) { matched = r; params = { ...m.groups }; break; } } }
      if (!matched) throw new HttpError(pathMatched ? 405 : 404, pathMatched ? "METHOD_NOT_ALLOWED" : "NOT_FOUND", "المسار غير موجود.");
      const ip = (cfg.trustProxy && String(req.headers["x-forwarded-for"] || "").split(",")[0].trim()) || req.socket.remoteAddress || "?";
      const ctx = { req, res, params, query: url.searchParams, ip };
      if (matched.auth === "admin") {
        if (!cfg.adminKey && !(cfg.adminEmail && cfg.adminPassword)) throw new HttpError(503, "ADMIN_DISABLED", "لوحة الأدمن مش مفعّلة (ADMIN_KEY).");
        limit("admin:" + ip, 120, 60e3);
        const bm = /^Bearer (.+)$/.exec(req.headers.authorization || ""), at = bm && verifyToken(bm[1], cfg.secret);
        const keyOk = !!cfg.adminKey && safeEqual(req.headers["x-admin-key"] || "", cfg.adminKey);
        if (!(keyOk || (at && at.role === "admin"))) throw new HttpError(401, "UNAUTHORIZED", "سجّل دخول الأدمن الأول.");
      } else if (matched.auth === "user") Object.assign(ctx, authUser(req));
      ctx.body = req.method === "GET" ? {} : await readJson(req, matched.maxBody);
      const out = await matched.handler(ctx);
      if (out === false) return; // الـ handler كتب الاستجابة بنفسه
      if (out && out.status && out.body) return send(out.status, out.body);
      return send(200, out);
    } catch (e) {
      if (e instanceof HttpError) return send(e.status, { error: { code: e.code, message: e.message, ...(e.extra || {}) } });
      console.error(e);
      return send(500, { error: { code: "SERVER_ERROR", message: "حصل خطأ في السيرفر." } });
    }
  });
  return { server, cfg, db, close: () => new Promise((r) => server.close(() => { db.close(); r(); })) };
}
