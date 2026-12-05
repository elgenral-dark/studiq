# StudyMate API (Node.js)

بدون أي مكتبات خارجية — محتاج **Node 22.5+** بس (`node:http` + `node:sqlite` + `node:crypto`). مفيش `npm install`.

```bash
cp .env.example .env     # عدّل ADMIN_KEY و CORS_ORIGIN
set -a; . ./.env; set +a
npm start                # http://localhost:4000
npm test                 # 20 اختبار تكامل
```

البيانات في `data/` (قاعدة SQLite + صور الدفع والصور الشخصية). خد منها نسخة احتياطية دوريًا.

## الواجهة
السيرفر نفسه بيقدّم الواجهة من `public/` على نفس العنوان (`http://localhost:4000`)، فمفيش CORS ولا بناء. فيها: تسجيل الدخول، وOnboarding من 6 خطوات، والخطة اليومية والجدول، والاشتراك والدفع، والإعدادات (الصورة واللغات والدارك مود)، والدعم. وبتشتغل كتطبيق PWA بدون إنترنت (Service Worker + حفظ محلي + طابور مزامنة لتأشيرات الإنجاز).

## القواعد المهمة
- **حساب واحد = جهاز واحد:** الجهاز الأول اللي بيسجّل بيتربط (`deviceId` بيتولّد في الفرونت ويتخزن). أي جهاز تاني بيتلاقي `403 DEVICE_LOCKED`. وأي تسجيل دخول جديد بيلغي الجلسة القديمة (`401 SESSION_REPLACED`). الأدمن بيعمل `reset-device` لو الطالب غيّر جهازه.
- **الاشتراك:** 50 ج/شهر (30 يوم) و100 ج/3 شهور (90 يوم). التجديد بيتضاف على الأيام المتبقية. الخطة محتاجة اشتراك فعّال (`402 SUBSCRIPTION_REQUIRED`)، وبيانات الطالب والإعدادات مفتوحة.
- **الدفع:** فودافون كاش على `01287288506`. الطالب يبعت صورة التحويل ← طلب `pending` ← الأدمن يوافق ← الاشتراك يتفعّل. نفس الصورة مش بتتقبل مرتين، وطلب معلّق واحد في المرة.
- **الدعم:** رسائل داخل التطبيق + واتساب `201068524301`.

## الـ API (كلها JSON، والمحمي بـ `Authorization: Bearer <token>`)
| | |
|---|---|
| `GET /api/config` | الباقات، رقم الكاش، واتساب، اللغات |
| `POST /api/auth/register` `{name,email,password,deviceId,language?}` | تسجيل |
| `POST /api/auth/login` `{email,password,deviceId}` | دخول |
| `POST /api/auth/logout` | خروج |
| `GET /api/me` / `PATCH /api/me` `{name,language,theme}` | الحساب (language: `ar` / `ar-EG` / `en`، theme: `light` / `dark` / `system`) |
| `PUT /api/me/avatar` `{image: dataURL}` / `GET` / `DELETE` | الصورة الشخصية (PNG/JPG/WEBP حتى 2MB) |
| `POST /api/me/email` `{email,password}` | تغيير البريد (بتأكيد كلمة السر) |
| `POST /api/me/password` `{current,next}` · `DELETE /api/me` `{password}` | تغيير كلمة السر / حذف الحساب |
| `GET /api/subscription` | `{active, daysLeft, expiresAt, pendingPayment}` |
| `POST /api/payments` `{planCode: monthly\|quarterly, senderPhone, image: dataURL, reference?}` · `GET /api/payments` | الدفع |
| `GET/PUT /api/profile` | بيانات الطالب (الصف، المواد والتراكم، الدروس ومواعيد الوصول، المذاكرة، النوم، الامتحانات، حفظ/فهم) |
| `POST /api/plan/generate` `{today?, keepProgress?, profile?}` | يولّد الخطة ويحفظها (بيخصم الدروس المنجزة) |
| `GET/PUT /api/plan` · `PATCH /api/plan/tasks` `{date,id,done}` | الخطة والتقدّم (مزامنة بعد الأوفلاين: `baseUpdatedAt`) |
| `GET /api/methods?style=&subject=` | طرق المذاكرة (حفظ/فهم) |
| `POST /api/support` `{subject,message}` · `GET /api/support` | الدعم |

**صفحة الأدمن (`/admin`):** صفحة جوه الموقع لقبول طلبات الدفع. بتدخلها بإيميل وكلمة سر من `.env` (`ADMIN_EMAIL` و`ADMIN_PASSWORD`)، من غير أي رابط ليها في تطبيق الطالب، وتوكن الأدمن (8 ساعات) مش بيشتغل كحساب طالب والعكس. محاولات الدخول محدودة (10 كل 15 دقيقة)، وإيميل الأدمن مش بيتقبل كتسجيل طالب. منها: مراجعة طلبات الدفع وصور التحويل (قبول/رفض بسبب)، وإضافة أيام لمشترك، وفك ربط جهاز، والرد على رسائل الدعم.
`POST /api/admin/login {email,password}` ← `{token}` ويتبعت `Authorization: Bearer`.

**الأدمن بالـAPI** (هيدر `X-Admin-Key` أو توكن الأدمن): `GET /api/admin/payments?status=pending`، `GET /api/admin/payments/:id/image`، `POST .../approve`، `POST .../reject {note}`، `GET /api/admin/users`، `POST /api/admin/users/:id/reset-device`، `POST /api/admin/users/:id/grant {days}`، `GET /api/admin/support`، `POST /api/admin/support/:id/reply {reply}`.

الأخطاء: `{ "error": { "code": "...", "message": "..." } }` والرسائل بالعربي.

## الإنتاج
شغّله ورا HTTPS (Nginx/Caddy) مع `TRUST_PROXY=1`، واضبط `CORS_ORIGIN` على دومين الفرونت، وADMIN_KEY طويل وعشوائي. الأيام في الخطة: 0 = الأحد … 6 = السبت.


## التشغيل الفعلي والعمليات (جديد)
- **الرفع أونلاين:** `DEPLOY.md` (Docker + Caddy + HTTPS تلقائي) و`Dockerfile` و`docker-compose.yml` و`Caddyfile` و`deploy/studiq.service`.
- **أسرار قوية:** `node scripts/gen-env.js --domain دومينك.com --email إيميلك` (بيولّد `.env` بـ`ADMIN_KEY` و`ADMIN_PASSWORD` و`JWT_SECRET` عشوائية). في `NODE_ENV=production` السيرفر بيرفض يشتغل بأسرار ضعيفة أو `CORS_ORIGIN=*`.
- **نسيت كلمة السر:** من صفحة الأدمن (المشتركين ← نسيت كلمة السر) بتطلع كلمة مؤقتة، الجلسات القديمة بتتقفل والطالب بيُطلب منه يغيّرها أول دخول. `POST /api/admin/users/:id/reset-password`.
- **نسخ احتياطي/استرجاع:** `npm run backup` و`npm run restore -- ملف.tar.gz [--force]` (التفاصيل في `DEPLOY.md` و`deploy/cron.example`).
- **الشروط والخصوصية:** `/terms` و`/privacy`، والتسجيل بيتطلب `acceptTerms: true` ومتسجّل وقته في `users.terms_at`.
- **اختبار الموبايل:** `PHONE-TESTING.md`.
- الاختبارات: `npm test` (25 اختبار).
