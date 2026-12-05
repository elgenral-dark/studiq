import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

export const PLANS = {
  monthly: { code: "monthly", label: "شهر", price: 50, days: 30 },
  quarterly: { code: "quarterly", label: "3 شهور", price: 100, days: 90 },
};

export function loadConfig(over = {}) {
  const env = { ...process.env, ...over };
  const dataDir = path.resolve(env.DATA_DIR || "./data");
  fs.mkdirSync(path.join(dataDir, "uploads", "avatars"), { recursive: true });
  fs.mkdirSync(path.join(dataDir, "uploads", "payments"), { recursive: true });
  let secret = env.JWT_SECRET;
  if (!secret) {
    const f = path.join(dataDir, "secret.key");
    if (!fs.existsSync(f)) fs.writeFileSync(f, crypto.randomBytes(48).toString("hex"), { mode: 0o600 });
    secret = fs.readFileSync(f, "utf8").trim();
  }
  return {
    port: Number(env.PORT || 4000),
    host: env.HOST || "",
    production: env.NODE_ENV === "production",
    dataDir,
    secret,
    adminKey: env.ADMIN_KEY || "",
    adminEmail: String(env.ADMIN_EMAIL || "").trim().toLowerCase(),
    adminPassword: env.ADMIN_PASSWORD || "",
    corsOrigin: env.CORS_ORIGIN || "*",
    trustProxy: env.TRUST_PROXY === "1",
    vodafoneCash: env.VODAFONE_CASH || "01287288506",
    whatsapp: env.WHATSAPP || "201068524301",
    tokenDays: 60,
  };
}
