import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createApp } from "../src/app.js";

const PNG = "data:image/png;base64," + Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), Buffer.from("fake-image-A")]).toString("base64");
const PNG2 = "data:image/png;base64," + Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), Buffer.from("fake-image-B")]).toString("base64");
const ADMIN = { "x-admin-key": "k".repeat(32) };

const profile = {
  grade: "تالتة ثانوي", attends: "school", leaveHome: "07:00", returnHome: "14:00", schoolDays: [0, 1, 2, 3, 4],
  wake: "06:00", sleep: "23:00", studyHoursPerDay: 3, backlogDeadlineDays: 14, learningStyle: "understand", restDay: 5,
  hasExams: true, exams: [{ subject: "فيزياء", date: "2027-01-10" }],
  subjects: [{ name: "فيزياء", backlog: 10, knowsHowToStudy: false }, { name: "رياضيات", backlog: 8 }],
  lessons: [{ day: 6, from: "17:00", to: "19:00", arriveHome: "19:30" }], studyWindows: [{ from: "15:00", to: "22:00" }],
};

test("full flow", async (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "sm-"));
  const app = createApp({ DATA_DIR: dir, ADMIN_KEY: ADMIN["x-admin-key"], CORS_ORIGIN: "*" });
  await new Promise((r) => app.server.listen(0, r));
  const base = `http://127.0.0.1:${app.server.address().port}`;
  t.after(() => app.close());
  const call = async (method, url, body, token, extra = {}) => {
    const r = await fetch(base + url, { method, headers: { "Content-Type": "application/json", ...(token ? { Authorization: "Bearer " + token } : {}), ...extra }, body: body ? JSON.stringify(body) : undefined });
    const ct = r.headers.get("content-type") || "";
    return { s: r.status, b: ct.includes("json") ? await r.json() : Buffer.from(await r.arrayBuffer()), r };
  };

  await t.test("config", async () => {
    const { b } = await call("GET", "/api/config");
    assert.equal(b.vodafoneCash, "01287288506"); assert.equal(b.plans.find((p) => p.code === "monthly").price, 50); assert.equal(b.plans.find((p) => p.code === "quarterly").price, 100);
  });

  let tokenA, user;
  await t.test("register + validation", async () => {
    assert.equal((await call("POST", "/api/auth/register", { email: "x", name: "Ali", password: "12345678", acceptTerms: true, deviceId: "device-aaaa" })).s, 400);
    assert.equal((await call("POST", "/api/auth/register", { email: "a@b.com", name: "Ali", password: "123", acceptTerms: true, deviceId: "device-aaaa" })).s, 400);
    const r = await call("POST", "/api/auth/register", { email: "A@b.com", name: "علي", password: "12345678", acceptTerms: true, deviceId: "device-aaaa" });
    assert.equal(r.s, 201); tokenA = r.b.token; user = r.b.user;
    assert.equal(user.email, "a@b.com");
    assert.deepEqual([r.b.subscription.active, r.b.subscription.isTrial, r.b.subscription.trialActive, r.b.subscription.hoursLeft, r.b.subscription.plan], [true, true, true, 24, "trial"]);
    assert.equal((await call("POST", "/api/auth/register", { email: "a@b.com", name: "علي", password: "12345678", acceptTerms: true, deviceId: "device-zzzz" })).s, 409);
  });

  await t.test("device lock + single session", async () => {
    const other = await call("POST", "/api/auth/login", { email: "a@b.com", password: "12345678", acceptTerms: true, deviceId: "device-bbbb" });
    assert.equal(other.s, 403); assert.equal(other.b.error.code, "DEVICE_LOCKED");
    assert.equal((await call("POST", "/api/auth/login", { email: "a@b.com", password: "wrongpass", acceptTerms: true, deviceId: "device-aaaa" })).s, 401);
    const again = await call("POST", "/api/auth/login", { email: "a@b.com", password: "12345678", acceptTerms: true, deviceId: "device-aaaa" });
    assert.equal(again.s, 200);
    assert.equal((await call("GET", "/api/me", null, tokenA)).b.error.code, "SESSION_REPLACED"); // التوكن القديم اتلغى
    tokenA = again.b.token;
    assert.equal((await call("GET", "/api/me", null, tokenA)).s, 200);
  });

  await t.test("settings: change email", async () => {
    assert.equal((await call("POST", "/api/me/email", { email: "new@b.com", password: "wrong-pass" }, tokenA)).s, 401);
    assert.equal((await call("POST", "/api/me/email", { email: "bad", password: "12345678" }, tokenA)).s, 400);
    const r = await call("POST", "/api/me/email", { email: "New@B.com", password: "12345678" }, tokenA);
    assert.equal(r.s, 200); assert.equal(r.b.user.email, "new@b.com");
    assert.equal((await call("POST", "/api/me/email", { email: "a@b.com", password: "12345678" }, tokenA)).s, 200); // رجّعه للباقي من الاختبارات
  });

  await t.test("settings: name, language, theme, avatar", async () => {
    const r = await call("PATCH", "/api/me", { name: "علي أحمد", language: "ar-EG", theme: "dark" }, tokenA);
    assert.deepEqual([r.b.user.name, r.b.user.language, r.b.user.theme], ["علي أحمد", "ar-EG", "dark"]);
    assert.equal((await call("PATCH", "/api/me", { language: "fr" }, tokenA)).s, 400);
    assert.equal((await call("PUT", "/api/me/avatar", { image: "data:image/png;base64,AAAA" }, tokenA)).s, 400);
    assert.equal((await call("PUT", "/api/me/avatar", { image: PNG }, tokenA)).s, 200);
    const got = await call("GET", "/api/me/avatar", null, tokenA);
    assert.equal(got.s, 200); assert.equal(got.r.headers.get("content-type"), "image/png");
    assert.equal((await call("GET", "/api/me", null, tokenA)).b.user.hasAvatar, true);
  });

  await t.test("profile validation", async () => {
    assert.equal((await call("PUT", "/api/profile", { ...profile, sleep: "03:00", wake: "05:00" }, tokenA)).s, 400);
    assert.equal((await call("PUT", "/api/profile", { ...profile, learningStyle: "x" }, tokenA)).s, 400);
    const r = await call("PUT", "/api/profile", profile, tokenA);
    assert.equal(r.s, 200); assert.equal(r.b.profile.subjects[1].knowsHowToStudy, true);
    assert.equal((await call("GET", "/api/profile", null, tokenA)).b.profile.grade, "تالتة ثانوي");
  });

  await t.test("24h trial allows plan, expiry locks while keeping data", async () => {
    const g = await call("POST", "/api/plan/generate", { today: "2026-12-03" }, tokenA);
    assert.equal(g.s, 200);
    const first = g.b.plan.days.find((d) => d.tasks.length);
    assert.equal((await call("PATCH", "/api/plan/tasks", { date: first.date, id: first.tasks[0].id, done: true }, tokenA)).b.task.done, true);
    app.db.prepare("UPDATE subscriptions SET expires_at=? WHERE user_id=?").run(Date.now() - 1000, user.id);
    const sub = (await call("GET", "/api/subscription", null, tokenA)).b.subscription;
    assert.deepEqual([sub.active, sub.expired, sub.trialExpired, sub.hoursLeft], [false, true, true, 0]);
    const r = await call("POST", "/api/plan/generate", {}, tokenA);
    assert.equal(r.s, 402); assert.equal(r.b.error.code, "SUBSCRIPTION_REQUIRED"); assert.equal(r.b.error.trialExpired, true);
    assert.equal((await call("GET", "/api/plan", null, tokenA)).s, 402);
    assert.equal((await call("GET", "/api/profile", null, tokenA)).b.profile.grade, "تالتة ثانوي");
  });

  let payId;
  await t.test("payment flow", async () => {
    assert.equal((await call("POST", "/api/payments", { planCode: "yearly", senderPhone: "01012345678", image: PNG }, tokenA)).s, 400);
    assert.equal((await call("POST", "/api/payments", { planCode: "monthly", senderPhone: "123", image: PNG }, tokenA)).s, 400);
    const r = await call("POST", "/api/payments", { planCode: "quarterly", senderPhone: "01012345678", image: PNG }, tokenA);
    assert.equal(r.s, 201); assert.equal(r.b.payment.amount, 100); payId = r.b.payment.id;
    assert.equal((await call("POST", "/api/payments", { planCode: "monthly", senderPhone: "01012345678", image: PNG2 }, tokenA)).s, 409); // طلب معلّق
    assert.equal((await call("GET", "/api/subscription", null, tokenA)).b.subscription.pendingPayment.id, payId);
  });

  await t.test("admin protection + approve", async () => {
    assert.equal((await call("GET", "/api/admin/payments")).s, 401);
    assert.equal((await call("GET", "/api/admin/payments", null, tokenA)).s, 401); // توكن مستخدم مش كفاية
    const list = await call("GET", "/api/admin/payments", null, null, ADMIN);
    assert.equal(list.b.payments.length, 1);
    assert.equal((await call("GET", `/api/admin/payments/${payId}/image`, null, null, ADMIN)).s, 200);
    const ap = await call("POST", `/api/admin/payments/${payId}/approve`, {}, null, ADMIN);
    assert.equal(ap.s, 200); assert.equal(ap.b.subscription.active, true); assert.equal(ap.b.subscription.isTrial, false); assert.equal(ap.b.subscription.daysLeft, 90);
    // بيانات وخطة وتقدم فترة التجربة لسه محفوظة بعد الاشتراك
    const savedPlan = (await call("GET", "/api/plan", null, tokenA)).b.plan;
    assert.equal(savedPlan.days.find((d) => d.tasks.length).tasks[0].done, true);
    assert.equal((await call("POST", `/api/admin/payments/${payId}/approve`, {}, null, ADMIN)).s, 409);
    // تجديد بيتضاف على المتبقي
    assert.equal((await call("POST", "/api/payments", { planCode: "monthly", senderPhone: "01012345678", image: PNG2 }, tokenA)).s, 201);
    const next = (await call("GET", "/api/admin/payments", null, null, ADMIN)).b.payments[0];
    assert.equal((await call("POST", `/api/admin/payments/${next.id}/approve`, {}, null, ADMIN)).b.subscription.daysLeft, 120);
  });

  await t.test("plan generate / update / progress", async () => {
    const g = await call("POST", "/api/plan/generate", { today: "2026-12-03", keepProgress: false }, tokenA);
    assert.equal(g.s, 200);
    const plan = g.b.plan;
    assert.equal(plan.summary.totalBacklog, 18);
    assert.ok(plan.methods["فيزياء"].steps.length > 3 && !plan.methods["رياضيات"]);
    const first = plan.days.find((d) => d.tasks.length);
    assert.ok(first.tasks.every((x) => x.startMinute >= 15 * 60)); // داخل نافذة المذاكرة
    assert.equal(plan.days.find((d) => d.date === "2026-12-04").isRest, true); // الجمعة
    const t0 = first.tasks[0];
    assert.equal((await call("PATCH", "/api/plan/tasks", { date: first.date, id: t0.id, done: true }, tokenA)).b.task.done, true);
    const regen = await call("POST", "/api/plan/generate", { today: "2026-12-04" }, tokenA); // إعادة توليد مع الاحتفاظ بالتقدم
    assert.equal(regen.b.plan.summary.totalBacklog, 17);
    assert.equal((await call("GET", "/api/plan", null, tokenA)).b.plan.summary.totalBacklog, 17);
    const methods = await call("GET", "/api/methods?style=memorize&subject=" + encodeURIComponent("إنجليزي"), null, tokenA);
    assert.ok(methods.b.subjectHint && methods.b.steps.length);
  });

  await t.test("support", async () => {
    assert.equal((await call("POST", "/api/support", { subject: "x", message: "hi" }, tokenA)).s, 400);
    const r = await call("POST", "/api/support", { subject: "مشكلة", message: "مش قادر افتح الخطة" }, tokenA);
    assert.equal(r.s, 201); assert.ok(r.b.whatsappLink.includes("201068524301"));
    const list = await call("GET", "/api/admin/support", null, null, ADMIN);
    await call("POST", `/api/admin/support/${list.b.messages[0].id}/reply`, { reply: "تم الحل" }, null, ADMIN);
    assert.equal((await call("GET", "/api/support", null, tokenA)).b.messages[0].reply, "تم الحل");
  });

  await t.test("expiry + reset device + delete", async () => {
    app.db.prepare("UPDATE subscriptions SET expires_at=?").run(Date.now() - 1000);
    const s = (await call("GET", "/api/subscription", null, tokenA)).b.subscription;
    assert.deepEqual([s.active, s.expired, s.daysLeft], [false, true, 0]);
    assert.equal((await call("GET", "/api/plan", null, tokenA)).s, 402);
    await call("POST", `/api/admin/users/${user.id}/reset-device`, {}, null, ADMIN);
    assert.equal((await call("GET", "/api/me", null, tokenA)).s, 401);
    assert.equal((await call("POST", "/api/auth/login", { email: "a@b.com", password: "12345678", acceptTerms: true, deviceId: "device-new1" })).s, 200); // الجهاز الجديد اتربط
    assert.equal((await call("POST", "/api/auth/login", { email: "a@b.com", password: "12345678", acceptTerms: true, deviceId: "device-aaaa" })).s, 403);
    const tk = (await call("POST", "/api/auth/login", { email: "a@b.com", password: "12345678", acceptTerms: true, deviceId: "device-new1" })).b.token;
    assert.equal((await call("DELETE", "/api/me", { password: "bad" }, tk)).s, 401);
    assert.equal((await call("DELETE", "/api/me", { password: "12345678" }, tk)).s, 200);
    assert.equal((await call("POST", "/api/auth/login", { email: "a@b.com", password: "12345678", acceptTerms: true, deviceId: "device-new1" })).s, 401);
  });

  await t.test("misc: 404, bad json, CORS", async () => {
    assert.equal((await call("GET", "/api/nope")).s, 404);
    const r = await fetch(base + "/api/auth/login", { method: "POST", body: "{bad", headers: { "Content-Type": "application/json" } });
    assert.equal(r.status, 400);
    assert.equal((await fetch(base + "/api/config", { method: "OPTIONS" })).status, 204);
  });
});

test("admin page: login by email+password, users locked out", async (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "sm-adm-"));
  const app = createApp({ DATA_DIR: dir, ADMIN_EMAIL: "Boss@Site.com", ADMIN_PASSWORD: "S3cret-Admin-Pass", CORS_ORIGIN: "*" });
  await new Promise((r) => app.server.listen(0, r));
  const base = `http://127.0.0.1:${app.server.address().port}`;
  t.after(() => app.close());
  const call = async (method, url, body, token, extra = {}) => {
    const r = await fetch(base + url, { method, headers: { "Content-Type": "application/json", ...(token ? { Authorization: "Bearer " + token } : {}), ...extra }, body: body ? JSON.stringify(body) : undefined });
    const ct = r.headers.get("content-type") || "";
    return { s: r.status, b: ct.includes("json") ? await r.json() : await r.text() };
  };
  const reg = await call("POST", "/api/auth/register", { email: "stu@x.com", name: "Student", password: "12345678", acceptTerms: true, deviceId: "device-stud1" });
  assert.equal(reg.s, 201); const userToken = reg.b.token;
  const pay = await call("POST", "/api/payments", { planCode: "monthly", senderPhone: "01012345678", image: PNG }, userToken); assert.equal(pay.s, 201);

  await t.test("admin page is served and noindex", async () => {
    const r = await fetch(base + "/admin"); assert.equal(r.status, 200);
    assert.match(await r.text(), /لوحة الأدمن/); assert.match(r.headers.get("x-robots-tag") || "", /noindex/);
    assert.equal((await fetch(base + "/admin.js")).status, 200);
  });
  await t.test("no token / user token / wrong creds are rejected", async () => {
    assert.equal((await call("GET", "/api/admin/payments")).s, 401);
    assert.equal((await call("GET", "/api/admin/payments", null, userToken)).s, 401);
    assert.equal((await call("POST", "/api/admin/payments/1/approve", {}, userToken)).s, 401);
    assert.equal((await call("POST", "/api/admin/login", { email: "boss@site.com", password: "wrong" })).s, 401);
    assert.equal((await call("POST", "/api/admin/login", { email: "other@site.com", password: "S3cret-Admin-Pass" })).s, 401);
  });
  let adminToken;
  await t.test("admin logs in and approves a payment", async () => {
    const l = await call("POST", "/api/admin/login", { email: "boss@SITE.com", password: "S3cret-Admin-Pass" });
    assert.equal(l.s, 200); adminToken = l.b.token;
    const list = await call("GET", "/api/admin/payments?status=pending", null, adminToken);
    assert.equal(list.s, 200); assert.equal(list.b.payments.length, 1); assert.equal(list.b.payments[0].email, "stu@x.com");
    assert.equal((await call("GET", "/api/admin/payments/" + list.b.payments[0].id + "/image", null, adminToken)).s, 200);
    const ok = await call("POST", `/api/admin/payments/${list.b.payments[0].id}/approve`, {}, adminToken);
    assert.equal(ok.s, 200); assert.equal(ok.b.subscription.active, true);
    assert.equal((await call("GET", "/api/me", null, userToken)).b.subscription.active, true);
  });
  await t.test("admin token is not a user token; admin email can't be registered", async () => {
    assert.equal((await call("GET", "/api/me", null, adminToken)).s, 401);
    assert.equal((await call("POST", "/api/auth/register", { email: "boss@site.com", name: "Fake", password: "12345678", acceptTerms: true, deviceId: "device-fake1" })).s, 409);
  });
  await t.test("login is rate limited", async () => {
    let last; for (let i = 0; i < 12; i++) last = (await call("POST", "/api/admin/login", { email: "boss@site.com", password: "nope" })).s;
    assert.equal(last, 429);
  });
});
