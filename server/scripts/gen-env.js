#!/usr/bin/env node
// يطلّع ملف .env جاهز بأسرار عشوائية قوية (ADMIN_KEY / ADMIN_PASSWORD / JWT_SECRET).
// الاستخدام: node scripts/gen-env.js --domain studiq.example.com --email admin@studiq.example.com [--force]
import fs from "node:fs";
import crypto from "node:crypto";

const arg = (n) => { const i = process.argv.indexOf("--" + n); return i > -1 ? process.argv[i + 1] : undefined; };
const file = process.env.ENV_FILE || ".env", force = process.argv.includes("--force");
const domain = (arg("domain") || "").replace(/^https?:\/\//, "").replace(/\/.*$/, ""), email = (arg("email") || "").trim();
if (!domain || !email) { console.error("الاستخدام: node scripts/gen-env.js --domain دومينك.com --email إيميل-الأدمن@دومينك.com [--force]"); process.exit(1); }
if (fs.existsSync(file) && !force) { console.error(`✖ ${file} موجود. استخدم --force (هيتحفظ القديم كنسخة .bak).`); process.exit(1); }
if (fs.existsSync(file)) fs.copyFileSync(file, file + ".bak-" + Date.now());
const alphabet = "abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789-_.!@";
const password = Array.from({ length: 22 }, () => alphabet[crypto.randomInt(alphabet.length)]).join("");
const out = `# اتولّد بـ gen-env.js — متشاركش الملف ده مع حد ومترفعوش على جيت
NODE_ENV=production
PORT=4000
TRUST_PROXY=1
DOMAIN=${domain}
CORS_ORIGIN=https://${domain}
JWT_SECRET=${crypto.randomBytes(48).toString("hex")}
ADMIN_KEY=${crypto.randomBytes(32).toString("hex")}
ADMIN_EMAIL=${email}
ADMIN_PASSWORD=${password}
# أرقام الدفع والدعم (غيّرهم لو لزم)
VODAFONE_CASH=01287288506
WHATSAPP=201068524301
`;
fs.writeFileSync(file, out, { mode: 0o600 });
console.log(`✔ اتكتب ${file}\n\nدخول صفحة الأدمن:  https://${domain}/admin\n  الإيميل:      ${email}\n  كلمة السر:    ${password}\n\n⚠ احفظ كلمة السر دي في مدير كلمات سر دلوقتي — مش هتتعرض تاني (موجودة في ${file}).`);
