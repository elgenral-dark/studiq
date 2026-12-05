# رفع studiQ أونلاين (دومين + HTTPS + تشغيل دائم)

> الخطوات دي جاهزة في الملفات: `Dockerfile` و`docker-compose.yml` و`Caddyfile` و`scripts/gen-env.js`.
> ملحوظة أمانة: أنا كتبتها واختبرت السكريبتات والسيرفر نفسهم، لكن مقدرتش أشغّل Docker في بيئتي، فأول مرة هتشغّلها على سيرفرك راجع الـlogs (`docker compose logs -f`).

## 0) اللي هتحتاجه
- **سيرفر VPS** بنظام Ubuntu 24.04 (رام 1 جيجا كفاية للبداية، غالبًا بيتكلّف كام دولار في الشهر — Hetzner / DigitalOcean / Contabo وغيرهم).
- **دومين** (مثلًا `studiq.com`) وتقدر تعدّل الـDNS بتاعه.
- ⚠ **مهم:** التطبيق بيخزّن بياناته في ملفات (SQLite) على الـdisk. لازم قرص دائم (VPS عادي تمام). متستخدمش خدمات استضافة قرصها مؤقت (بتمسح البيانات مع كل تحديث) إلا لو ضفت Persistent Volume على مسار `/data`.

## 1) الدومين
في لوحة الدومين ضيف سجل **A** يوجّه `@` (ولو عايز `www` كمان) لعنوان IP بتاع السيرفر. استنى شوية لحد ما ينتشر.

## 2) تجهيز السيرفر
```bash
ssh root@IP-السيرفر
apt update && apt upgrade -y
curl -fsSL https://get.docker.com | sh          # تثبيت Docker
ufw allow OpenSSH && ufw allow 80 && ufw allow 443 && ufw allow 443/udp && ufw --force enable   # فاير وول
```
(يفضّل بعدها تعمل دخول بـSSH Key وتقفل الدخول بكلمة سر.)

## 3) رفع المشروع
من جهازك: ارفع `StudyMate-AI.zip` وفكّه على السيرفر:
```bash
scp StudyMate-AI.zip root@IP-السيرفر:/opt/
ssh root@IP-السيرفر
cd /opt && apt install -y unzip && unzip StudyMate-AI.zip && mv StudyMate-AI studiq && cd studiq/server
```

## 4) توليد الأسرار (ADMIN_KEY / ADMIN_EMAIL / ADMIN_PASSWORD قوية)
```bash
docker run --rm -v "$PWD":/w -w /w node:22-slim node scripts/gen-env.js --domain دومينك.com --email إيميل-الأدمن@دومينك.com
```
هيطبع **إيميل وكلمة سر الأدمن** — احفظهم دلوقتي في مدير كلمات سر (مش هيتعرضوا تاني، بس موجودين في ملف `.env`).
ملف `.env` ده سرّي: متبعتوش لحد ومترفعوش على جيت.
(لو عايز تغيّر رقم فودافون كاش أو الواتساب: افتح `.env` وعدّل `VODAFONE_CASH` و`WHATSAPP`.)

## 5) التشغيل
```bash
mkdir -p data backups && chown -R 1000:1000 data backups
docker compose up -d --build
docker compose logs -f          # لازم تشوف: studiQ API on http://0.0.0.0:4000  (Ctrl+C للخروج)
```
Caddy هيجيب شهادة HTTPS لوحده أول ما الدومين يوصل للسيرفر (ممكن ياخد دقيقة).

افتح `https://دومينك.com` للتطبيق، و`https://دومينك.com/admin` للأدمن.

## 6) اختبار بعد التشغيل (5 دقايق)
1. اعمل حساب طالب تجريبي (علّم على الموافقة على الشروط).
2. كمّل البيانات، وابعت طلب دفع بأي صورة.
3. ادخل `/admin` بإيميل وكلمة سر الأدمن، وافتح الطلب، **قبول**، وارجع للطالب وتأكد إن الجدول فتح.
4. جرّب "نسيت كلمة السر" من الأدمن (المشتركين ← نسيت كلمة السر) وتأكد إن الطالب يدخل بالمؤقتة ويغيّرها.
5. جرّب `https://دومينك.com/api/health` (لازم يرجع `{"ok":true}`).

## 7) النسخ الاحتياطي (متسيبوش!)
```bash
# جرّب نسخة يدوي:
docker compose exec -T app node --disable-warning=ExperimentalWarning scripts/backup.js
ls backups/
# وخليها تلقائي كل يوم 3 الفجر:
crontab -e      # ولصق السطر الخاص بـDocker من ملف deploy/cron.example
```
- بيحتفظ بآخر **14 نسخة** (غيّر `BACKUP_KEEP` في `.env`).
- النسخة بتشمل: قاعدة البيانات + صور الدفع والصور الشخصية + مفتاح التوقيع.
- ⚠ النسخة على نفس السيرفر مش كفاية لو السيرفر اتمسح. **انسخها بره السيرفر**: يدوي أسبوعيًا (`scp root@IP:/opt/studiq/server/backups/* ./`) أو تلقائي بـ`BACKUP_UPLOAD_CMD` (مثال rclone في `deploy/cron.example`).
- النسخ بتحتوي بيانات الطلبة وصور تحويل، فاحفظها في مكان خاص.

### الاسترجاع
```bash
cd /opt/studiq/server
docker compose stop app
docker compose run --rm --no-deps app node --disable-warning=ExperimentalWarning scripts/restore.js /backups/studiq-backup-XXXXXXXX-XXXXXX.tar.gz --force
docker compose start app
```
مع `--force` البيانات الحالية بتتنقل لمجلد `data.before-restore-…` (مش بتتمسح). جرّب الاسترجاع مرة على سيرفر تجربة قبل ما تحتاجه فعلًا.

## 8) التحديث لنسخة جديدة
ارفع الملفات الجديدة (من غير ما تمس `data/` و`.env` و`backups/`)، وبعدين:
```bash
docker compose up -d --build
```
قاعدة البيانات بتترقّى لوحدها من غير ما تفقد بيانات.

## 9) تشغيل من غير Docker (اختياري)
- ثبّت Node 22.13+، ومثّل المشروع في `/opt/studiq/server`، واعمل `.env` بـ`gen-env.js`، واستخدم `deploy/studiq.service` (systemd) وضيف في Caddyfile `reverse_proxy 127.0.0.1:4000`.
- الأمر اليدوي للتجربة: `npm run start:env`.

## 10) قايمة أمان سريعة
- [ ] `.env` فيه قيم عشوائية (التطبيق نفسه بيرفض يشتغل في الإنتاج بقيم ضعيفة أو `CORS_ORIGIN=*`).
- [ ] مفيش حد غيرك يعرف إيميل وكلمة سر الأدمن، ومتتبعتش في واتساب.
- [ ] الفاير وول مفتوح 22/80/443 بس (البورت 4000 مش مكشوف بره).
- [ ] نسخة احتياطية يومية + نسخة بره السيرفر.
- [ ] راقب `https://دومينك.com/api/health` بخدمة مجانية (UptimeRobot أو غيرها) عشان يجيلك تنبيه لو وقع.
- [ ] راقب مساحة القرص (`df -h`) — صور الدفع بتكبر مع الوقت.
- [ ] مراجعة قانونية لصفحتي الشروط والخصوصية (`/terms` و`/privacy`) من مختص، خصوصًا لو بتبيع لطلبة تحت 18.
