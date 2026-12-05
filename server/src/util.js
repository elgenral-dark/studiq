import crypto from "node:crypto";

export class HttpError extends Error {
  constructor(status, code, message, extra) { super(message); this.status = status; this.code = code; this.extra = extra; }
}
export const bad = (code, msg, extra) => new HttpError(400, code, msg, extra);

const b64u = (b) => Buffer.from(b).toString("base64url");
export function hashPassword(pw) {
  const salt = crypto.randomBytes(16);
  return salt.toString("hex") + ":" + crypto.scryptSync(pw, salt, 64).toString("hex");
}
export function verifyPassword(pw, stored) {
  const [s, h] = String(stored).split(":");
  if (!s || !h) return false;
  const a = crypto.scryptSync(pw, Buffer.from(s, "hex"), 64), b = Buffer.from(h, "hex");
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
export function signToken(payload, secret) {
  const body = b64u(JSON.stringify(payload));
  return body + "." + crypto.createHmac("sha256", secret).update(body).digest("base64url");
}
export function verifyToken(token, secret) {
  const [body, sig] = String(token || "").split(".");
  if (!body || !sig) return null;
  const exp = crypto.createHmac("sha256", secret).update(body).digest("base64url");
  if (sig.length !== exp.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(exp))) return null;
  try {
    const p = JSON.parse(Buffer.from(body, "base64url").toString());
    return p.exp > Date.now() ? p : null;
  } catch { return null; }
}
export function safeEqual(a, b) {
  const x = Buffer.from(String(a)), y = Buffer.from(String(b));
  return x.length === y.length && crypto.timingSafeEqual(x, y);
}
export async function readJson(req, limit) {
  const chunks = []; let size = 0;
  for await (const c of req) {
    size += c.length;
    if (size > limit) throw new HttpError(413, "BODY_TOO_LARGE", "حجم الطلب كبير جدًا.");
    chunks.push(c);
  }
  if (!size) return {};
  try { const v = JSON.parse(Buffer.concat(chunks).toString("utf8")); return v && typeof v === "object" ? v : {}; }
  catch { throw bad("BAD_JSON", "صيغة البيانات غير صحيحة."); }
}
export function createLimiter() {
  const hits = new Map();
  const t = setInterval(() => { const now = Date.now(); for (const [k, v] of hits) if (!v.some((x) => x > now)) hits.delete(k); }, 60000);
  t.unref();
  return (key, max, windowMs) => {
    const now = Date.now();
    const arr = (hits.get(key) || []).filter((x) => x > now);
    if (arr.length >= max) { hits.set(key, arr); throw new HttpError(429, "RATE_LIMITED", "محاولات كتير. جرّب بعد شوية."); }
    arr.push(now + windowMs); hits.set(key, arr);
  };
}
const IMG = { png: [0x89, 0x50, 0x4e, 0x47], jpeg: [0xff, 0xd8, 0xff], webp: [0x52, 0x49, 0x46, 0x46] };
/** يقرأ data URL لصورة ويتحقق من النوع والحجم والـ magic bytes. */
export function parseImage(dataUrl, maxBytes) {
  const m = /^data:image\/(png|jpeg|webp);base64,([A-Za-z0-9+/=]+)$/.exec(String(dataUrl || ""));
  if (!m) throw bad("BAD_IMAGE", "الصورة لازم تكون PNG أو JPG أو WEBP.");
  const buf = Buffer.from(m[2], "base64");
  if (buf.length > maxBytes) throw new HttpError(413, "IMAGE_TOO_LARGE", `حجم الصورة أكبر من ${Math.round(maxBytes / 1048576)} ميجا.`);
  if (!IMG[m[1]].every((v, i) => buf[i] === v)) throw bad("BAD_IMAGE", "الملف مش صورة صحيحة.");
  return { buf, ext: m[1] === "jpeg" ? "jpg" : m[1] };
}
export const today = () => new Date().toISOString().slice(0, 10);
