import { createApp } from "./app.js";

const app = createApp();
if (!app.cfg.adminKey && !(app.cfg.adminEmail && app.cfg.adminPassword)) console.warn("⚠ ADMIN_EMAIL/ADMIN_PASSWORD غير مضبوطين: صفحة الأدمن (/admin) مقفولة.");
if (app.cfg.corsOrigin === "*") console.warn("⚠ CORS_ORIGIN=* للتجربة فقط.");
if (app.cfg.production) {
  const weak = (v) => !v || /^change-me/i.test(v) || v.length < 12;
  if (app.cfg.adminKey && weak(app.cfg.adminKey)) { console.error("✖ ADMIN_KEY ضعيف أو لسه على القيمة الافتراضية. شغّل: node scripts/gen-env.js"); process.exit(1); }
  if (app.cfg.adminEmail && weak(app.cfg.adminPassword)) { console.error("✖ ADMIN_PASSWORD ضعيف أو لسه على القيمة الافتراضية (12 حرف على الأقل). شغّل: node scripts/gen-env.js"); process.exit(1); }
  if (app.cfg.corsOrigin === "*") { console.error("✖ في الإنتاج لازم CORS_ORIGIN يبقى دومين موقعك (مثلًا https://studiq.example.com)."); process.exit(1); }
}
const onListen = () => console.log(`studiQ API on http://${app.cfg.host || "localhost"}:${app.cfg.port}`);
if (app.cfg.host) app.server.listen(app.cfg.port, app.cfg.host, onListen); else app.server.listen(app.cfg.port, onListen);
for (const s of ["SIGINT", "SIGTERM"]) process.on(s, () => app.close().then(() => process.exit(0)));
