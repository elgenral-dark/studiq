(function () {
"use strict";
/* ============ أدوات ============ */
var $ = function (s) { return document.querySelector(s); };
var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
var LS = {
  get: function (k, d) { try { var v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
  del: function (k) { try { localStorage.removeItem(k); } catch (e) {} }
};
function uid() { return (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : String(Math.random()).slice(2) + Date.now(); }
var DEVICE = LS.get("sm_device", null); if (!DEVICE) { DEVICE = "dev-" + uid(); LS.set("sm_device", DEVICE); }
function ymd(d) { d = d || new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
function addDays(iso, n) { var d = new Date(iso + "T12:00:00"); d.setDate(d.getDate() + n); return ymd(d); }
function clone(o) { return JSON.parse(JSON.stringify(o)); }

/* ============ اللغات ============ */
var L = {
ar: {
 tagline: "مساعدك الذكي لتنظيم المذاكرة", login: "تسجيل الدخول", register: "إنشاء حساب", name: "الاسم", email: "البريد الإلكتروني", password: "كلمة السر", pw_hint: "8 أحرف على الأقل",
 t_today: "اليوم", t_cal: "الجدول", t_sub: "الاشتراك", t_set: "الإعدادات",
 offline_banner: "لا يوجد اتصال — تعمل على النسخة المحفوظة", offline_err: "لا يوجد اتصال بالإنترنت.",
 next: "التالي", back: "السابق", finish: "إنهاء", save: "حفظ", cancel: "إلغاء", add: "إضافة", remove: "حذف", send: "إرسال", copy: "نسخ", copied: "تم النسخ", saved: "تم الحفظ", close: "إغلاق",
 ob1: "الأساسيات", ob2: "المواد والتراكم", ob3: "مواعيد الدروس", ob4: "المذاكرة", ob5: "النوم", ob6: "الهدف والأسلوب",
 grade: "الصف الدراسي", attends: "هل تذهب إلى مدرسة أو جامعة؟", school: "مدرسة", university: "جامعة", none: "لا",
 leaveHome: "وقت الخروج من البيت", returnHome: "وقت الرجوع للبيت", schoolDays: "أيام الذهاب",
 subjects: "المواد الدراسية", subject_name: "اسم المادة", backlog: "التراكم (عدد الدروس)", knows: "هل تعرف كيف تذاكرها؟", knows_yes: "أعرف", knows_no: "لا أعرف", add_subject: "إضافة مادة",
 lessons_title: "الدروس الخارجية", lessons_hint: "مواعيد الدروس ووقت وصولك للبيت (اختياري)", lesson_day: "اليوم", from: "من", to: "إلى", lesson_home: "أصل البيت", add_lesson: "إضافة درس",
 study_windows: "مواعيد المذاكرة المناسبة", study_windows_hint: "الفترات التي تفضّل المذاكرة فيها (اختياري — لو تركتها فارغة نختار لك)", add_window: "إضافة فترة", hours: "ساعات المذاكرة في اليوم", rest_day: "يوم الراحة", no_rest: "لا يوجد",
 wake: "وقت الاستيقاظ", sleep: "وقت النوم",
 deadline: "في كم تريد إنهاء التراكم؟", days: "أيام", weeks: "أسابيع", style: "أيهما تفضّل؟", memorize: "الحفظ", understand: "الفهم", both: "الاثنان", exams: "هل لديك امتحانات؟", yes: "نعم", no: "لا", exam_subject: "المادة", exam_date: "التاريخ", add_exam: "إضافة امتحان",
 fill_required: "أكمل البيانات المطلوبة", dup_subject: "اسم المادة مكرر", time_order: "تحقق من ترتيب الأوقات",
 no_tasks: "لا توجد مهام في هذا اليوم", rest_msg: "يوم راحة", exam_day: "يوم امتحان", remaining: "دروس متبقية", finish_on: "ينتهي التراكم في", regenerate: "إعادة توليد الخطة", edit_profile: "تعديل بياناتي", methods_title: "طريقة المذاكرة", min: "دقيقة", hello: "أهلًا",
 plan_wait: "بياناتك محفوظة. اشترك لتظهر خطتك.", plan_ready: "تم إنشاء خطتك", no_plan: "لا توجد خطة بعد", gen_plan: "إنشاء الخطة", days_unit: "يوم",
 sub_title: "الاشتراك", days_left: "متبقي {n} يوم", sub_active: "اشتراكك فعّال", sub_expired: "انتهى اشتراكك", sub_none: "لا يوجد اشتراك", sub_pending: "طلبك قيد المراجعة", plan_monthly: "شهر", plan_quarterly: "3 شهور", egp: "ج",
 pay_steps: "حوّل المبلغ عبر فودافون كاش إلى الرقم التالي ثم ارفع صورة التحويل:", sender_phone: "رقم المحفظة التي حوّلت منها", upload_proof: "صورة التحويل", submit_payment: "إرسال طلب الاشتراك", pay_sent: "تم الإرسال، سنراجع الدفع ونفعّل اشتراكك قريبًا.", payments_history: "طلباتي", st_pending: "قيد المراجعة", st_approved: "مفعّل", st_rejected: "مرفوض", locked_msg: "هذه الميزة تتطلب اشتراكًا فعّالًا.", choose_plan: "اختر الباقة", expires: "ينتهي في", pick_image: "اختر صورة التحويل", bad_phone: "رقم فودافون كاش غير صحيح (11 رقم يبدأ بـ 01)",
 avatar_change: "تغيير الصورة", avatar_remove: "حذف الصورة", language: "اللغة", lang_ar: "العربية", lang_eg: "العامية المصرية", lang_en: "English", theme: "المظهر", theme_light: "فاتح", theme_dark: "داكن", theme_system: "حسب الجهاز",
 offline_mode: "العمل بدون إنترنت", offline_on: "متاح — بياناتك محفوظة على جهازك", no_share: "الحساب شخصي ومرتبط بجهازك. يُمنع مشاركته مع أي شخص أو استخدامه على جهاز آخر.", change_password: "تغيير كلمة السر", change_email: "تغيير البريد", sub_h: "اختر باقتك", terms_agree1: "أوافق على", terms_t: "شروط الاستخدام", terms_and: "و", terms_p: "سياسة الخصوصية", forgot_pw: "نسيت كلمة السر؟", forgot_msg: "نسيت كلمة السر لحسابي على studiQ", pw_forced: "دي كلمة سر مؤقتة من الإدارة. اختر كلمة سر جديدة تفتكرها.", f_restart: "إعادة من البداية", t_done_ok: "تم تسجيل الدرس منجزًا ✓", sub_h2: "ادفع بفودافون كاش وفعّل اشتراكك في دقايق", cur_plan: "الباقة الحالية", cur_none: "بدون اشتراك", pl_sub_1: "للتجربة والمراجعة الشهرية", pl_sub_3: "الأوفر للطالب", pop: "الأكثر توفيرًا", per_month: "/ شهر", per_q: "لـ {n} شهور", save_pct: "وفّر {n}%", equiv: "≈ {n} ج في الشهر بدل {o} ج", f_plan: "جدول يومي ذكي لكل موادك", f_timer: "مؤقت لكل درس مع تنبيه", f_chat: "محادثة وطرق مذاكرة لكل مادة", f_support: "دعم مباشر عبر واتساب", f_once: "ادفع مرة واحدة وارتاح", buy: "اشترك", renew: "جدّد", under_review: "قيد المراجعة", chosen_plan: "الباقة المختارة", need_help: "محتاج مساعدة قبل الدفع؟", talk_us: "تواصل معنا", t_chat: "المحادثة", chat_title: "المحادثة", chat_hi: "أنا مساعد مذاكرتك. اسألني عن جدولك أو تراكمك أو طريقة المذاكرة.", chat_ph: "اكتب سؤالك…", chat_clear: "مسح", q_today: "إيه مذاكرتي النهاردة؟", q_left: "باقي لي كام درس؟", q_exam: "إمتى الامتحان الجاي؟", q_how: "أذاكر إزاي؟", q_tip: "محتاج تحفيز", r_noplan: "لسه مفيش خطة. اشترك وكمّل بياناتك الأول وبعدها اسألني.", r_today_none: "مفيش مذاكرة النهاردة، يوم راحة. استمتع بيه!", r_today: "النهاردة عندك {n} مهمة: {list}. أول واحدة الساعة {t}. دوس على ⏱ جنب أي درس وابدأ المؤقت.", r_today_done: "خلصت كل مهام النهاردة ({n}). برافو عليك!", r_left: "باقي لك {n} درس من {tot}. بالمعدل ده هتخلّص التراكم يوم {d}.", r_left_done: "خلصت كل الدروس اللي في الخطة. ممتاز!", r_exam: "{names} بعد {d} يوم. ابدأ المراجعة من بدري.", r_exam_none: "مفيش امتحانات مسجّلة في بياناتك.", r_sub: "اشتراكك فاضل له {n} يوم.", r_how_pick: "قولّي اسم المادة (مثلًا: أذاكر فيزياء إزاي؟) وأقولك الطريقة. موادك: {list}.", r_how_none: "ابدأ بتلخيص الدرس بإيديك، وبعدين حل أسئلة عليه، وراجع اللي غلطت فيه.", r_how_mem: "طريقة {s} (حفظ):\n1. اقرا الدرس مرة واحدة بتركيز.\n2. اكتب أهم النقاط من الذاكرة.\n3. كرّرها بعد ساعة وبعد يوم وبعد 3 أيام.\n4. اختبر نفسك قبل ما تنام.", r_how_und: "طريقة {s} (فهم):\n1. اقرا الدرس وحاول تشرحه بكلامك.\n2. حل مسألة أو مثال على كل فكرة.\n3. لو غلطت، ارجع للفكرة قبل ما تكمّل.\n4. لخّص الدرس في 5 أسطر.", r_hello: "أهلًا! اسألني عن مذاكرة النهاردة أو التراكم أو الامتحانات.", r_fallback: "مش متأكد إني فهمتك. جرّب واحد من الأزرار اللي تحت أو اسأل عن: النهاردة، التراكم، الامتحان، طريقة المذاكرة.", r_tips: "قسّم المذاكرة لفترات 25 دقيقة وخد استراحة 5 دقايق بعد كل واحدة.|ابدأ بأصعب مادة وإنت لسه نشيط.|قوم اتحرك دقيقتين واشرب مية قبل ما تكمّل.|كل درس بتخلّصه بيقرّبك من آخر التراكم، كمّل!|النوم الكفاية بيثبّت اللي ذاكرته، متسهرش على حسابه.", timer: "مؤقت", t_pause: "إيقاف مؤقت", t_resume: "استكمال", t_stop: "إلغاء المؤقت", t_custom: "مدة أخرى (بالدقائق)", t_start: "ابدأ", t_done_title: "انتهى الوقت!", t_done_msg: "خلص وقت «{n}». خلصتها؟", t_mark: "علّمها منجزة", t_more: "زوّد 10 دقائق", t_h1: "ساعة", t_h2: "ساعتين", t_h3: "3 ساعات", t_bad: "اكتب مدة من 1 إلى 600 دقيقة.", t_started: "بدأ المؤقت", t_pick: "اختر المدة وسيبدأ العدّ التنازلي فورًا", this_week: "هذا الأسبوع", lessons: "درس", exam_in: "امتحان {n} بعد {d} يوم", new_email: "البريد الجديد", email_pw: "كلمة السر للتأكيد", sub_soon: "اشتراكك قرب يخلص (متبقي {n} يوم). جدّد من تبويب الاشتراك.", current_pw: "كلمة السر الحالية", new_pw: "كلمة السر الجديدة", support: "الدعم", logout: "تسجيل الخروج", delete_account: "حذف الحساب", delete_confirm: "اكتب كلمة السر لتأكيد حذف الحساب نهائيًا",
 support_subject: "عنوان الرسالة", support_message: "رسالتك", support_wa: "تواصل عبر واتساب", support_sent: "تم إرسال رسالتك", support_history: "رسائلي", support_reply: "رد الدعم", account: "الحساب", device_note: "جهاز واحد فقط",
 preferences: "التفضيلات", sub_device: "الاشتراك والجهاز", manage: "إدارة", active_badge: "فعّال", change: "تغيير", pw_hint_row: "تحديث كلمة مرور الحساب", support_hint_row: "تواصل عبر واتساب أو أرسل رسالة",
 plan_trial: "تجربة مجانية (24 ساعة)", trial_active: "التجربة المجانية فعّالة", trial_expired: "انتهت التجربة المجانية", hours_left: "متبقي {n} ساعة", trial_hours_left: "تجربة مجانية · متبقي {n} ساعة",
 trial_banner: "أنت في فترة التجربة المجانية (24 ساعة) — كل المميزات مفتوحة وبياناتك محفوظة. اشترك قبل انتهائها لتواصل خطتك بدون توقف.",
 trial_ended_msg: "انتهت الـ 24 ساعة المجانية. بياناتك وخطتك وتقدّمك محفوظة بالكامل — اشترك الآن لتكمل من حيث توقفت.",
 trial_auth_note: "يشمل 24 ساعة تجربة مجانية كاملة بعد التسجيل", r_trial: "أنت حاليًا في التجربة المجانية ومتبقي لك {n} ساعة."
},
eg: {
 tagline: "مساعدك الذكي لتنظيم المذاكرة", pw_hint: "8 حروف على الأقل", offline_banner: "مفيش نت — شغّال على النسخة المحفوظة", offline_err: "مفيش اتصال بالإنترنت.",
 attends: "بتروح مدرسة ولا جامعة؟", none: "لا", leaveHome: "بتخرج من البيت الساعة كام؟", returnHome: "بترجع البيت الساعة كام؟", schoolDays: "أيام الرواح",
 knows: "عارف تذاكرها ازاي؟", knows_yes: "عارف", knows_no: "مش عارف", lessons_title: "دروسك (السناتر والمجموعات)", lessons_hint: "مواعيد الدروس وبتوصل البيت امتى (اختياري)", lesson_home: "بوصل البيت",
 study_windows_hint: "الأوقات اللي بتحب تذاكر فيها (اختياري — لو سيبتها فاضية هنختار إحنا)", hours: "بتذاكر كام ساعة في اليوم؟", wake: "بتصحى الساعة كام؟", sleep: "بتنام الساعة كام؟",
 deadline: "عايز التراكم يخلص في قد إيه؟", style: "بتحب إيه أكتر؟", exams: "عندك امتحانات؟", fill_required: "كمّل البيانات الناقصة",
 no_tasks: "مفيش مهام النهارده", rest_msg: "يوم راحة", remaining: "دروس لسه متبقية", finish_on: "التراكم هيخلص يوم", methods_title: "ازاي تذاكر المادة دي", hello: "أهلًا",
 plan_wait: "بياناتك اتحفظت. اشترك وهتلاقي خطتك جاهزة.", days_left: "فاضل {n} يوم", sub_active: "اشتراكك شغّال", sub_expired: "اشتراكك خلص", sub_none: "لسه مفيش اشتراك", sub_pending: "طلبك تحت المراجعة",
 pay_steps: "حوّل الفلوس على فودافون كاش للرقم ده وبعدين ابعت صورة التحويل:", sender_phone: "رقم المحفظة اللي حوّلت منها", submit_payment: "ابعت طلب الاشتراك", pay_sent: "اتبعت! هنراجع الدفع ونفعّل اشتراكك قريب.", locked_msg: "الحاجة دي محتاجة اشتراك شغّال.", pick_image: "اختار صورة التحويل", bad_phone: "رقم فودافون كاش غلط (11 رقم بيبدأ بـ 01)",
 no_share: "الحساب شخصي ومربوط بجهازك. ممنوع تدّيه لأي حد أو تفتحه على جهاز تاني.", change_email: "غيّر الإيميل", timer: "مؤقت", t_pause: "إيقاف مؤقت", t_resume: "كمّل", t_stop: "إلغاء المؤقت", t_custom: "مدة تانية (بالدقايق)", t_start: "ابدأ", t_done_title: "الوقت خلص!", t_done_msg: "وقت «{n}» خلص. خلّصتها؟", t_mark: "علّمها منجزة", t_more: "زوّد 10 دقايق", t_h1: "ساعة", t_h2: "ساعتين", t_h3: "3 ساعات", t_bad: "اكتب مدة من 1 إلى 600 دقيقة.", t_started: "المؤقت بدأ", t_pick: "اختار المدة والعدّ التنازلي هيبدأ على طول", this_week: "الأسبوع ده", lessons: "درس", exam_in: "امتحان {n} بعد {d} يوم", new_email: "الإيميل الجديد", email_pw: "كلمة السر للتأكيد", sub_soon: "اشتراكك قرب يخلص (فاضل {n} يوم). جدّد من تبويب الاشتراك.", offline_on: "شغّال — بياناتك محفوظة على جهازك", offline_mode: "الشغل من غير نت", support_wa: "كلّمنا على واتساب", support_sent: "رسالتك وصلت", delete_confirm: "اكتب كلمة السر عشان تأكد مسح الحساب نهائيًا", expires: "بينتهي يوم",
 active_badge: "شغّال", pw_hint_row: "غيّر كلمة السر بتاعة حسابك", support_hint_row: "كلّمنا على واتساب أو ابعت رسالة",
 trial_active: "التجربة المجانية شغّالة", trial_expired: "التجربة المجانية خلصت", hours_left: "فاضل {n} ساعة", trial_hours_left: "تجربة مجانية · فاضل {n} ساعة",
 trial_banner: "إنت دلوقتي في التجربة المجانية (24 ساعة) — المنصة مفتوحة بالكامل وبياناتك محفوظة. اشترك قبل ما تخلص عشان تكمّل بنفس جدولك.",
 trial_ended_msg: "الـ 24 ساعة المجانية خلصت. بياناتك وجدولك وتقدّمك محفوظين زي ما هما — اشترك دلوقتي وكمّل من مكان ما وقفت.",
 trial_auth_note: "معاك 24 ساعة تجربة مجانية كاملة بعد التسجيل", r_trial: "إنت في التجربة المجانية وفاضل لك {n} ساعة."
},
en: {
 tagline: "Your smart study planner", login: "Log in", register: "Create account", name: "Name", email: "Email", password: "Password", pw_hint: "At least 8 characters",
 t_today: "Today", t_cal: "Schedule", t_sub: "Plan", t_set: "Settings",
 offline_banner: "You're offline — using saved data", offline_err: "No internet connection.",
 next: "Next", back: "Back", finish: "Finish", save: "Save", cancel: "Cancel", add: "Add", remove: "Remove", send: "Send", copy: "Copy", copied: "Copied", saved: "Saved", close: "Close",
 ob1: "Basics", ob2: "Subjects & backlog", ob3: "Lessons", ob4: "Study time", ob5: "Sleep", ob6: "Goal & style",
 grade: "Grade / year", attends: "Do you go to school or university?", school: "School", university: "University", none: "No",
 leaveHome: "Leave home at", returnHome: "Back home at", schoolDays: "Days you go",
 subjects: "Subjects", subject_name: "Subject name", backlog: "Backlog (number of lessons)", knows: "Do you know how to study it?", knows_yes: "I do", knows_no: "I don't", add_subject: "Add subject",
 lessons_title: "Private lessons", lessons_hint: "Lesson times and when you get home (optional)", lesson_day: "Day", from: "From", to: "To", lesson_home: "Home at", add_lesson: "Add lesson",
 study_windows: "Preferred study times", study_windows_hint: "When you like to study (optional — leave empty and we'll choose)", add_window: "Add window", hours: "Study hours per day", rest_day: "Rest day", no_rest: "None",
 wake: "Wake-up time", sleep: "Bedtime",
 deadline: "Finish the backlog within", days: "days", weeks: "weeks", style: "What suits you better?", memorize: "Memorizing", understand: "Understanding", both: "Both", exams: "Do you have exams?", yes: "Yes", no: "No", exam_subject: "Subject", exam_date: "Date", add_exam: "Add exam",
 fill_required: "Please complete the required fields", dup_subject: "Duplicate subject name", time_order: "Check the time order",
 no_tasks: "No tasks on this day", rest_msg: "Rest day", exam_day: "Exam day", remaining: "lessons left", finish_on: "Backlog done by", regenerate: "Regenerate plan", edit_profile: "Edit my details", methods_title: "How to study", min: "min", hello: "Hi",
 plan_wait: "Your details are saved. Subscribe to see your plan.", plan_ready: "Your plan is ready", no_plan: "No plan yet", gen_plan: "Create plan", days_unit: "days",
 sub_title: "Subscription", days_left: "{n} days left", sub_active: "Subscription active", sub_expired: "Subscription expired", sub_none: "No subscription", sub_pending: "Your request is under review", plan_monthly: "1 month", plan_quarterly: "3 months", egp: "EGP",
 pay_steps: "Send the amount via Vodafone Cash to this number, then upload the transfer screenshot:", sender_phone: "Wallet number you paid from", upload_proof: "Transfer screenshot", submit_payment: "Submit payment", pay_sent: "Sent! We'll review the payment and activate your plan soon.", payments_history: "My requests", st_pending: "Pending", st_approved: "Approved", st_rejected: "Rejected", locked_msg: "This needs an active subscription.", choose_plan: "Choose a plan", expires: "Expires", pick_image: "Choose the transfer screenshot", bad_phone: "Invalid Vodafone Cash number (11 digits starting with 01)",
 avatar_change: "Change photo", avatar_remove: "Remove photo", language: "Language", lang_ar: "Arabic", lang_eg: "Egyptian Arabic", lang_en: "English", theme: "Appearance", theme_light: "Light", theme_dark: "Dark", theme_system: "System",
 offline_mode: "Offline use", offline_on: "Available — your data is saved on this device", no_share: "This account is personal and tied to your device. Sharing it or using it on another device is not allowed.", change_password: "Change password", change_email: "Change email", sub_h: "Choose your plan", terms_agree1: "I agree to the", terms_t: "Terms of Use", terms_and: "and", terms_p: "Privacy Policy", forgot_pw: "Forgot your password?", forgot_msg: "I forgot my studiQ password", pw_forced: "This is a temporary password from the admins. Choose a new one you will remember.", f_restart: "Restart", t_done_ok: "Lesson marked as done ✓", sub_h2: "Pay with Vodafone Cash and activate in minutes", cur_plan: "Current plan", cur_none: "No subscription", pl_sub_1: "To try it or review monthly", pl_sub_3: "Best value for students", pop: "Best value", per_month: "/ month", per_q: "for {n} months", save_pct: "Save {n}%", equiv: "≈ {n} EGP/month instead of {o} EGP", f_plan: "Smart daily schedule for all subjects", f_timer: "A timer for every lesson with alerts", f_chat: "Chat and study methods for each subject", f_support: "Direct support on WhatsApp", f_once: "Pay once and relax", buy: "Subscribe", renew: "Renew", under_review: "Under review", chosen_plan: "Selected plan", need_help: "Need help before paying?", talk_us: "Talk to us", t_chat: "Chat", chat_title: "Chat", chat_hi: "I'm your study assistant. Ask me about your schedule, backlog or how to study.", chat_ph: "Type your question…", chat_clear: "Clear", q_today: "What do I study today?", q_left: "How many lessons are left?", q_exam: "When is my next exam?", q_how: "How should I study?", q_tip: "I need motivation", r_noplan: "No plan yet. Subscribe and finish your details first, then ask me.", r_today_none: "No study today, it's a rest day. Enjoy it!", r_today: "Today you have {n} tasks: {list}. The first one is at {t}. Tap ⏱ next to any lesson to start a timer.", r_today_done: "You finished all of today's tasks ({n}). Well done!", r_left: "You have {n} of {tot} lessons left. At this pace you'll finish the backlog on {d}.", r_left_done: "You've finished every lesson in the plan. Excellent!", r_exam: "{names} in {d} days. Start revising early.", r_exam_none: "No exams are registered in your details.", r_sub: "Your subscription has {n} days left.", r_how_pick: "Tell me the subject (e.g. How do I study Physics?) and I'll give you the method. Your subjects: {list}.", r_how_none: "Summarize the lesson by hand, then solve questions on it, then review what you got wrong.", r_how_mem: "How to study {s} (memorize):\n1. Read the lesson once, focused.\n2. Write the key points from memory.\n3. Repeat after 1 hour, 1 day and 3 days.\n4. Quiz yourself before bed.", r_how_und: "How to study {s} (understand):\n1. Read the lesson and explain it in your own words.\n2. Solve one example for every idea.\n3. If you get it wrong, go back to the idea before moving on.\n4. Summarize the lesson in 5 lines.", r_hello: "Hi! Ask me about today's study, your backlog or exams.", r_fallback: "I'm not sure I got that. Try one of the buttons below, or ask about: today, backlog, exam, how to study.", r_tips: "Study in 25-minute blocks with a 5-minute break after each.|Start with the hardest subject while you're fresh.|Stand up, move for two minutes and drink water before continuing.|Every lesson you finish brings you closer to clearing the backlog. Keep going!|Enough sleep locks in what you studied. Don't trade it away.", timer: "Timer", t_pause: "Pause", t_resume: "Resume", t_stop: "Cancel timer", t_custom: "Custom (minutes)", t_start: "Start", t_done_title: "Time's up!", t_done_msg: "Time for “{n}” is over. Did you finish?", t_mark: "Mark as done", t_more: "Add 10 minutes", t_h1: "1 hour", t_h2: "2 hours", t_h3: "3 hours", t_bad: "Enter 1–600 minutes.", t_started: "Timer started", t_pick: "Pick a duration — the countdown starts right away", this_week: "This week", lessons: "lessons", exam_in: "{n} exam in {d} days", new_email: "New email", email_pw: "Password to confirm", sub_soon: "Your subscription ends soon ({n} days left). Renew from the Subscription tab.", current_pw: "Current password", new_pw: "New password", support: "Support", logout: "Log out", delete_account: "Delete account", delete_confirm: "Enter your password to permanently delete your account",
 support_subject: "Subject", support_message: "Your message", support_wa: "Chat on WhatsApp", support_sent: "Message sent", support_history: "My messages", support_reply: "Support reply", account: "Account", device_note: "One device only",
 preferences: "Preferences", sub_device: "Plan & device", manage: "Manage", active_badge: "Active", change: "Change", pw_hint_row: "Update your account password", support_hint_row: "Chat on WhatsApp or send a message",
 plan_trial: "24h free trial", trial_active: "Free trial active", trial_expired: "Free trial ended", hours_left: "{n}h left", trial_hours_left: "Free trial · {n}h left",
 trial_banner: "You're on your 24-hour free trial — everything is unlocked and your data is saved. Subscribe before it ends to keep going uninterrupted.",
 trial_ended_msg: "Your 24-hour free trial has ended. Your details, plan, and progress are safely saved — subscribe to pick up right where you left off.",
 trial_auth_note: "Includes a full 24-hour free trial after sign up", r_trial: "You're on the free trial with {n} hours left.",
 hello_x: "Hi"
}};
var DAYS = { ar: ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"], en: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"] };
var GRADES = ["الصف الأول الابتدائي", "الصف الثاني الابتدائي", "الصف الثالث الابتدائي", "الصف الرابع الابتدائي", "الصف الخامس الابتدائي", "الصف السادس الابتدائي", "الصف الأول الإعدادي", "الصف الثاني الإعدادي", "الصف الثالث الإعدادي", "الصف الأول الثانوي", "الصف الثاني الثانوي", "الصف الثالث الثانوي", "جامعة - سنة أولى", "جامعة - سنة ثانية", "جامعة - سنة ثالثة", "جامعة - سنة رابعة"];
var QUICK_SUBJECTS = ["رياضيات", "فيزياء", "كيمياء", "أحياء", "عربي", "إنجليزي", "تاريخ", "جغرافيا"];

/* ============ الحالة ============ */
var cache = LS.get("sm_cache", {});
var S = { token: LS.get("sm_token", null), user: cache.user || null, sub: cache.sub || null, profile: cache.profile || null, plan: cache.plan || null, planUpdatedAt: cache.planUpdatedAt || null,
  cfg: LS.get("sm_cfg", { plans: [{ code: "monthly", price: 50, days: 30 }, { code: "quarterly", price: 100, days: 90 }], vodafoneCash: "01287288506", whatsapp: "201068524301", whatsappLink: "https://wa.me/201068524301" }),
  lang: LS.get("sm_lang", "ar"), theme: LS.get("sm_theme", "light"), view: "today", date: ymd(), offline: !navigator.onLine, authTab: "login", ob: null, obStep: 0, selPlan: "quarterly", proof: null, payments: [], busy: false, loading: false, avatarUrl: null };
var queue = LS.get("sm_queue", []);
function saveCache() { LS.set("sm_cache", { user: S.user, sub: S.sub, profile: S.profile, plan: S.plan, planUpdatedAt: S.planUpdatedAt }); }
function t(k, v) { var s = (L[S.lang] && L[S.lang][k]) || L.ar[k] || k; if (v) for (var x in v) s = s.replace("{" + x + "}", v[x]); return s; }
function isEn() { return S.lang === "en"; }
function dayName(i) { return DAYS[isEn() ? "en" : "ar"][i]; }
function fmtTime(m) { var h = Math.floor(m / 60) % 24, mm = String(m % 60).padStart(2, "0"), pm = h >= 12, h12 = h % 12 || 12; return h12 + ":" + mm + " " + (isEn() ? (pm ? "PM" : "AM") : (pm ? "م" : "ص")); }
function fmtDate(iso, long) { try { return new Intl.DateTimeFormat(isEn() ? "en-US" : "ar-EG-u-nu-latn", long ? { weekday: "long", day: "numeric", month: "long" } : { day: "numeric", month: "short" }).format(new Date(iso + "T12:00:00")); } catch (e) { return iso; } }
function applyLang() {
  var en = isEn(); document.documentElement.lang = en ? "en" : "ar"; document.documentElement.dir = en ? "ltr" : "rtl";
  var th = S.theme === "system" ? (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light") : S.theme;
  document.documentElement.dataset.theme = th;
  var m = document.querySelector('meta[name=theme-color]'); if (m) m.content = th === "dark" ? "#050d1f" : "#eef1f7";
}
function toast(msg, bad) { var d = document.createElement("div"); d.className = "toast" + (bad ? " bad" : ""); d.textContent = msg; document.body.appendChild(d); setTimeout(function () { d.remove(); }, 3200); }
function isTrial() { return !!(S.sub && (S.sub.isTrial || S.sub.plan === "trial")); }
function subActive() { return !!(S.sub && S.sub.active !== false && S.sub.expiresAt && new Date(S.sub.expiresAt).getTime() > Date.now()); }
function daysLeft() { return subActive() ? Math.ceil((new Date(S.sub.expiresAt).getTime() - Date.now()) / 864e5) : 0; }
function hoursLeft() { return subActive() ? Math.max(1, Math.ceil((new Date(S.sub.expiresAt).getTime() - Date.now()) / 36e5)) : 0; }

/* ============ الاتصال بالـ API ============ */
function api(method, url, body, opts) {
  opts = opts || {};
  var h = { "Content-Type": "application/json" }; if (S.token) h.Authorization = "Bearer " + S.token;
  return fetch(url, { method: method, headers: h, body: body ? JSON.stringify(body) : undefined }).then(function (r) {
    return r.json().catch(function () { return null; }).then(function (data) {
      if (!r.ok) {
        var err = (data && data.error) || { code: "ERR", message: "Error" }; err.status = r.status;
        if (r.status === 401 && S.token && (err.code === "SESSION_REPLACED" || err.code === "UNAUTHORIZED") && !opts.keep) logout(true, err.message);
        if (r.status === 402 && !opts.keep) {
          S.sub = Object.assign({}, S.sub, { active: false, trialActive: false, expired: true, trialExpired: !!(err.trialExpired || isTrial()) });
          S.plan = null; saveCache();
        }
        throw err;
      }
      S.offline = false; return data;
    });
  }, function () { S.offline = true; throw { offline: true, code: "OFFLINE", message: t("offline_err") }; });
}
function logout(forced, msg) {
  if (!forced && S.token) fetch("/api/auth/logout", { method: "POST", headers: { Authorization: "Bearer " + S.token } }).catch(function () {});
  S.token = null; S.user = null; S.sub = null; S.profile = null; S.plan = null; S.ob = null; S.loading = false; S.avatarUrl = null; queue = [];
  LS.del("sm_token"); LS.del("sm_cache"); LS.del("sm_queue"); S.view = "today";
  render(); if (msg) toast(msg, true);
}
function setSession(r) { S.token = r.token; LS.set("sm_token", r.token); S.user = r.user; S.sub = r.subscription; S.lang = r.user.language; S.theme = r.user.theme; LS.set("sm_lang", S.lang); LS.set("sm_theme", S.theme); applyLang(); saveCache(); }
function fail(e) { toast(e && e.message ? e.message : "Error", true); }

function loadAll() {
  return api("GET", "/api/me").then(function (m) {
    S.user = m.user; S.sub = m.subscription; S.lang = m.user.language; S.theme = m.user.theme; applyLang();
    return api("GET", "/api/profile");
  }).then(function (p) {
    S.profile = p.profile; saveCache();
    if (S.profile && subActive()) return loadPlan();
  }).then(function () { saveCache(); flushQueue(); }).catch(function (e) { if (!e.offline && e.status !== 401) fail(e); });
}
function loadPlan() {
  return api("GET", "/api/plan").then(function (r) {
    if (r.plan) { S.plan = r.plan; S.planUpdatedAt = r.updatedAt; saveCache(); return; }
    return genPlan();
  }).catch(function (e) { if (e.status === 402) { S.plan = null; } else throw e; });
}
function genPlan() {
  return api("POST", "/api/plan/generate", { today: ymd() }).then(function (r) { S.plan = r.plan; S.planUpdatedAt = r.updatedAt; S.date = ymd(); saveCache(); });
}
function flushQueue() {
  if (!queue.length || !S.token) return;
  var item = queue[0];
  api("PATCH", "/api/plan/tasks", item, { keep: true }).then(function () { queue.shift(); LS.set("sm_queue", queue); flushQueue(); }, function (e) {
    if (e.offline) return;
    queue.shift(); LS.set("sm_queue", queue); flushQueue();
  });
}
function fileToDataUrl(file, maxDim, q) {
  return new Promise(function (res, rej) {
    var fr = new FileReader();
    fr.onerror = function () { rej({ message: "read" }); };
    fr.onload = function () {
      var img = new Image();
      img.onerror = function () { rej({ message: "Bad image" }); };
      img.onload = function () {
        var s = Math.min(1, maxDim / Math.max(img.width, img.height)), c = document.createElement("canvas");
        c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
        var ctx = c.getContext("2d"); ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, c.width, c.height); ctx.drawImage(img, 0, 0, c.width, c.height);
        res(c.toDataURL("image/jpeg", q));
      };
      img.src = fr.result;
    };
    fr.readAsDataURL(file);
  });
}
function loadAvatar() {
  if (!S.user || !S.user.hasAvatar || S.offline) return;
  fetch("/api/me/avatar", { headers: { Authorization: "Bearer " + S.token } }).then(function (r) { return r.ok ? r.blob() : null; }).then(function (b) {
    if (b) { S.avatarUrl = URL.createObjectURL(b); var el = $("#av"); if (el && el.tagName !== "IMG") render(); else if (el) el.src = S.avatarUrl; }
  }).catch(function () {});
}

/* ============ الواجهات ============ */
var ICONS = {
  today: '<path d="M8 2v4M16 2v4M3 9h18M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM9 15l2 2 4-4"/>',
  cal: '<path d="M3 5h18M3 12h18M3 19h18"/>',
  sub: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
  book: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM4 19a2 2 0 0 1 2-2h13"/>',
  chat: '<path d="M21 12a8 8 0 0 1-11.7 7.1L3 21l1.9-5.6A8 8 0 1 1 21 12z"/>',
  set: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"/>',
  cam: '<path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/>',
  trash: '<path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
  lock: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>',
  monitor: '<rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/>',
  offline: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M9 12l2 2 4-4"/>',
  shield: '<rect x="6" y="2" width="12" height="20" rx="2"/><path d="M12 18h.01"/>',
  help: '<circle cx="12" cy="12" r="10"/><path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3M12 17h.01"/>',
  logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',
  chev: '<path d="M15 6l-6 6 6 6"/>'
};
function ic(n, cls) { return '<svg class="ic' + (cls ? " " + cls : "") + '" viewBox="0 0 24 24" aria-hidden="true">' + ICONS[n] + "</svg>"; }
function getPath(o, p) { return p.split(".").reduce(function (a, k) { return a == null ? a : a[k]; }, o); }
function setPath(o, p, v) { var ks = p.split("."), l = ks.pop(), c = ks.reduce(function (a, k) { return a[k]; }, o); c[l] = v; }
function seg(path, opts, tp) { return '<div class="seg">' + opts.map(function (o) { return '<button type="button" class="' + (getPath(S.ob, path) === o[0] ? "on" : "") + '" data-act="set" data-p="' + path + '" data-v="' + o[0] + '" data-t="' + (tp || "str") + '">' + esc(o[1]) + "</button>"; }).join("") + "</div>"; }
function inp(path, type, extra) { return '<input data-b="' + path + '" data-t="' + (type === "number" ? "num" : "str") + '" type="' + type + '" value="' + esc(getPath(S.ob, path)) + '" ' + (extra || "") + ">"; }
function sel(path, opts, re) { var cur = getPath(S.ob, path); return '<select data-b="' + path + '" data-t="num"' + (re ? ' data-re="1"' : "") + ">" + opts.map(function (o) { return '<option value="' + o[0] + '"' + (String(o[0]) === String(cur) ? " selected" : "") + ">" + esc(o[1]) + "</option>"; }).join("") + "</select>"; }
function dayOpts(withNone) { var a = []; if (withNone) a.push([-1, t("no_rest")]); for (var i = 0; i < 7; i++) a.push([i, dayName(i)]); return a; }

function waLink(txt) { var b = (S.cfg && S.cfg.whatsappLink) || "https://wa.me/201068524301"; return b + (b.indexOf("?") > -1 ? "&" : "?") + "text=" + encodeURIComponent(txt); }
function legalLinks() { return '<a href="/terms" target="_blank" rel="noopener">' + t("terms_t") + '</a> · <a href="/privacy" target="_blank" rel="noopener">' + t("terms_p") + "</a>"; }
function viewAuth() {
  var reg = S.authTab === "register";
  return '<div class="page"><div style="text-align:center;padding:28px 0 6px"><div class="orb"></div><img class="brand l" src="/logo.png" alt="studiQ"><img class="brand d" src="/logo-dark.png" alt="studiQ"><p class="muted">' + t("tagline") + "</p></div>" +
    '<div class="seg"><button type="button" class="' + (!reg ? "on" : "") + '" data-act="authTab" data-v="login">' + t("login") + '</button><button type="button" class="' + (reg ? "on" : "") + '" data-act="authTab" data-v="register">' + t("register") + "</button></div>" +
    '<form class="card" id="authForm" data-form="auth">' + (reg ? "<label>" + t("name") + '</label><input name="name" required minlength="2" maxlength="60" autocomplete="name">' : "") +
    "<label>" + t("email") + '</label><input name="email" type="email" required autocomplete="email" dir="ltr">' +
    "<label>" + t("password") + '</label><input name="password" type="password" required minlength="8" autocomplete="' + (reg ? "new-password" : "current-password") + '" dir="ltr" placeholder="' + t("pw_hint") + '">' +
    (reg ? '<label class="chk"><input type="checkbox" name="terms" required><span>' + t("terms_agree1") + ' <a href="/terms" target="_blank" rel="noopener">' + t("terms_t") + "</a> " + t("terms_and") + ' <a href="/privacy" target="_blank" rel="noopener">' + t("terms_p") + "</a></span></label>" : "") +
    '<button class="btn full" style="margin-top:14px" type="submit">' + (reg ? t("register") : t("login")) + "</button>" + (reg ? '<p class="muted" style="text-align:center;margin-top:10px;font-size:13px">' + t("trial_auth_note") + "</p>" : '<p style="text-align:center;margin-top:12px"><a class="linkbtn" href="' + waLink(t("forgot_msg")) + '" target="_blank" rel="noopener">' + t("forgot_pw") + "</a></p>") + "</form>" + '<p class="legal">' + legalLinks() + "</p>" +
    '<div class="card"><label style="margin-top:0">' + t("language") + '</label><select data-act="authLang">' + [["ar", "lang_ar"], ["eg", "lang_eg"], ["en", "lang_en"]].map(function (o) { return '<option value="' + o[0] + '"' + (S.lang === o[0] ? " selected" : "") + ">" + t(o[1]) + "</option>"; }).join("") + "</select></div></div>";
}
/* --- Onboarding --- */
function newOb(p) {
  var o = p ? clone(p) : { grade: "", attends: "school", leaveHome: "07:00", returnHome: "14:00", schoolDays: [0, 1, 2, 3, 4], subjects: [{ name: "", backlog: 0, knowsHowToStudy: true }], lessons: [], studyWindows: [{ from: "16:00", to: "21:00" }], studyHoursPerDay: 3, restDay: 5, wake: "06:30", sleep: "23:00", backlogDeadlineDays: 30, learningStyle: null, hasExams: false, exams: [] };
  o.leaveHome = o.leaveHome || "07:00"; o.returnHome = o.returnHome || "14:00";
  o._dl = o.backlogDeadlineDays % 7 === 0 && o.backlogDeadlineDays >= 7 ? o.backlogDeadlineDays / 7 : o.backlogDeadlineDays; o._unit = o.backlogDeadlineDays % 7 === 0 && o.backlogDeadlineDays >= 7 ? "weeks" : "days";
  return o;
}
function viewOb() {
  var o = S.ob, n = S.obStep, h = '<div class="page"><div class="steps">' + [0, 1, 2, 3, 4, 5].map(function (i) { return '<i class="' + (i <= n ? "on" : "") + '"></i>'; }).join("") + '</div><h2>' + (n + 1) + "/6 — " + t("ob" + (n + 1)) + "</h2>";
  if (n === 0) {
    h += '<div class="card"><label style="margin-top:0">' + t("grade") + '</label><input data-b="grade" data-t="str" list="grades" maxlength="60" value="' + esc(o.grade) + '"><datalist id="grades">' + GRADES.map(function (g) { return '<option value="' + g + '">'; }).join("") + "</datalist>" +
      "<label>" + t("attends") + "</label>" + seg("attends", [["school", t("school")], ["university", t("university")], ["none", t("none")]]);
    if (o.attends !== "none") {
      h += '<div class="row"><div class="grow"><label>' + t("leaveHome") + "</label>" + inp("leaveHome", "time") + '</div><div class="grow"><label>' + t("returnHome") + "</label>" + inp("returnHome", "time") + "</div></div><label>" + t("schoolDays") + '</label><div class="chips">' +
        [0, 1, 2, 3, 4, 5, 6].map(function (d) { return '<button type="button" class="chip ' + (o.schoolDays.indexOf(d) > -1 ? "on" : "") + '" data-act="toggleDay" data-v="' + d + '">' + dayName(d) + "</button>"; }).join("") + "</div>";
    }
    h += "</div>";
  } else if (n === 1) {
    h += '<div class="card"><div class="chips">' + QUICK_SUBJECTS.filter(function (q) { return !o.subjects.some(function (x) { return x.name.trim() === q; }); }).map(function (s) { return '<button type="button" class="chip" data-act="quickSubject" data-v="' + s + '">+ ' + s + "</button>"; }).join("") + "</div>";
    o.subjects.forEach(function (s, i) {
      h += '<div class="item"><div class="row"><div class="grow"><label style="margin-top:0">' + t("subject_name") + "</label>" + inp("subjects." + i + ".name", "text", 'maxlength="40"') + '</div><div style="width:110px"><label style="margin-top:0">' + t("backlog") + "</label>" + inp("subjects." + i + ".backlog", "number", 'min="0" max="500" inputmode="numeric"') + "</div></div>" +
        "<label>" + t("knows") + "</label>" + seg("subjects." + i + ".knowsHowToStudy", [[true, t("knows_yes")], [false, t("knows_no")]], "bool") +
        (o.subjects.length > 1 ? '<button type="button" class="btn bad sm" style="margin-top:8px" data-act="rmSubject" data-v="' + i + '">' + t("remove") + "</button>" : "") + "</div>";
    });
    h += '<button type="button" class="btn ghost full" style="margin-top:10px" data-act="addSubject">+ ' + t("add_subject") + "</button></div>";
  } else if (n === 2) {
    h += '<div class="card"><h3>' + t("lessons_title") + '</h3><p class="muted">' + t("lessons_hint") + "</p>";
    o.lessons.forEach(function (l, i) {
      h += '<div class="item"><label style="margin-top:0">' + t("lesson_day") + "</label>" + sel("lessons." + i + ".day", dayOpts(false)) + '<div class="row"><div class="grow"><label>' + t("from") + "</label>" + inp("lessons." + i + ".from", "time") + '</div><div class="grow"><label>' + t("to") + "</label>" + inp("lessons." + i + ".to", "time") + '</div><div class="grow"><label>' + t("lesson_home") + "</label>" + inp("lessons." + i + ".arriveHome", "time") + '</div></div><button type="button" class="btn bad sm" style="margin-top:8px" data-act="rmLesson" data-v="' + i + '">' + t("remove") + "</button></div>";
    });
    h += '<button type="button" class="btn ghost full" style="margin-top:10px" data-act="addLesson">+ ' + t("add_lesson") + "</button></div>";
  } else if (n === 3) {
    h += '<div class="card"><h3>' + t("study_windows") + '</h3><p class="muted">' + t("study_windows_hint") + "</p>";
    o.studyWindows.forEach(function (w, i) { h += '<div class="item row"><div class="grow"><label style="margin-top:0">' + t("from") + "</label>" + inp("studyWindows." + i + ".from", "time") + '</div><div class="grow"><label style="margin-top:0">' + t("to") + "</label>" + inp("studyWindows." + i + ".to", "time") + '</div><button type="button" class="btn bad sm" style="align-self:flex-end" data-act="rmWindow" data-v="' + i + '">×</button></div>'; });
    h += '<button type="button" class="btn ghost full" style="margin-top:10px" data-act="addWindow">+ ' + t("add_window") + "</button></div>" +
      '<div class="card"><label style="margin-top:0">' + t("hours") + "</label>" + inp("studyHoursPerDay", "number", 'min="0.5" max="12" step="0.5" inputmode="decimal"') + "<label>" + t("rest_day") + "</label>" + sel("restDay", dayOpts(true)) + "</div>";
  } else if (n === 4) {
    h += '<div class="card"><label style="margin-top:0">' + t("wake") + "</label>" + inp("wake", "time") + "<label>" + t("sleep") + "</label>" + inp("sleep", "time") + "</div>";
  } else {
    h += '<div class="card"><label style="margin-top:0">' + t("deadline") + '</label><div class="row"><div class="grow">' + inp("_dl", "number", 'min="1" max="365" inputmode="numeric"') + '</div><div class="grow"><select data-b="_unit" data-t="str"><option value="days"' + (o._unit === "days" ? " selected" : "") + ">" + t("days") + '</option><option value="weeks"' + (o._unit === "weeks" ? " selected" : "") + ">" + t("weeks") + "</option></select></div></div>" +
      "<label>" + t("style") + "</label>" + seg("learningStyle", [["memorize", t("memorize")], ["understand", t("understand")], ["both", t("both")]]) +
      "<label>" + t("exams") + "</label>" + seg("hasExams", [[true, t("yes")], [false, t("no")]], "bool");
    if (o.hasExams) {
      var names = o.subjects.map(function (s) { return s.name; }).filter(Boolean);
      o.exams.forEach(function (e, i) { h += '<div class="item row"><div class="grow"><label style="margin-top:0">' + t("exam_subject") + '</label><select data-b="exams.' + i + '.subject" data-t="str">' + names.map(function (x) { return '<option value="' + esc(x) + '"' + (x === e.subject ? " selected" : "") + ">" + esc(x) + "</option>"; }).join("") + '</select></div><div class="grow"><label style="margin-top:0">' + t("exam_date") + "</label>" + inp("exams." + i + ".date", "date") + '</div><button type="button" class="btn bad sm" style="align-self:flex-end" data-act="rmExam" data-v="' + i + '">×</button></div>'; });
      h += '<button type="button" class="btn ghost full" style="margin-top:10px" data-act="addExam">+ ' + t("add_exam") + "</button>";
    }
    h += "</div>";
  }
  h += '<div class="row"><button type="button" class="btn ghost" data-act="obBack"' + (n === 0 && !S.profile ? " disabled" : "") + ">" + (n === 0 && S.profile ? t("cancel") : t("back")) + '</button><button type="button" class="btn grow" data-act="obNext">' + (n === 5 ? t("finish") : t("next")) + "</button></div></div>";
  return h;
}
function validateStep(n) {
  var o = S.ob, tm = function (s) { var p = String(s).split(":"); return +p[0] * 60 + +p[1]; };
  if (n === 0) { if (!o.grade.trim()) return t("fill_required"); if (o.attends !== "none" && tm(o.leaveHome) >= tm(o.returnHome)) return t("time_order"); }
  if (n === 1) { var seen = {}; for (var i = 0; i < o.subjects.length; i++) { var nm = o.subjects[i].name.trim(); if (!nm) return t("fill_required"); if (seen[nm]) return t("dup_subject"); seen[nm] = 1; o.subjects[i].name = nm; o.subjects[i].backlog = Math.max(0, Math.round(+o.subjects[i].backlog || 0)); } }
  if (n === 2) { for (var j = 0; j < o.lessons.length; j++) { var l = o.lessons[j]; if (!l.from || !l.to || tm(l.from) >= tm(l.to) || tm(l.arriveHome || l.to) < tm(l.to)) return t("time_order"); } }
  if (n === 3) { for (var k = 0; k < o.studyWindows.length; k++) if (tm(o.studyWindows[k].from) >= tm(o.studyWindows[k].to)) return t("time_order"); if (!(o.studyHoursPerDay >= 0.5 && o.studyHoursPerDay <= 12)) return t("fill_required"); }
  if (n === 5) { if (!o.learningStyle || !(+o._dl >= 1)) return t("fill_required"); if (o.hasExams && (!o.exams.length || o.exams.some(function (e) { return !e.date || !e.subject; }))) return t("fill_required"); }
  return null;
}
function finishOb() {
  var o = clone(S.ob); o.backlogDeadlineDays = Math.min(365, Math.round(+o._dl * (o._unit === "weeks" ? 7 : 1))); delete o._dl; delete o._unit;
  if (o.attends === "none") { delete o.leaveHome; delete o.returnHome; } if (!o.hasExams) o.exams = [];
  o.lessons.forEach(function (l) { l.arriveHome = l.arriveHome || l.to; });
  S.busy = true; render();
  api("PUT", "/api/profile", o).then(function (r) {
    S.profile = r.profile; S.ob = null; S.obStep = 0; saveCache();
    if (subActive()) return genPlan().then(function () { S.view = "today"; toast(t("plan_ready")); });
    S.view = "sub"; toast(t("plan_wait"));
  }).catch(fail).then(function () { S.busy = false; render(); if (S.view === "sub") loadPayments(); });
}
/* --- الرئيسية --- */
function planStats() {
  var tot = 0, dn = 0; if (S.plan) S.plan.days.forEach(function (d) { d.tasks.forEach(function (k) { if (k.kind === "lesson") { tot++; if (k.done) dn++; } }); });
  return { tot: tot, dn: dn, left: tot - dn };
}
function viewToday() {
  var act = subActive(), tr = isTrial();
  var badgeTxt = act ? (tr ? t("trial_hours_left", { n: hoursLeft() }) : t("days_left", { n: daysLeft() })) : (tr ? t("trial_expired") : t("sub_expired"));
  var banner = act && tr ? '<div class="card"><p>' + t("trial_banner") + '</p><button class="btn full" style="margin-top:10px" data-act="go" data-v="sub">' + t("t_sub") + "</button></div>"
    : (act && daysLeft() <= 5 ? '<div class="card"><p>' + t("sub_soon", { n: daysLeft() }) + '</p><button class="btn full" style="margin-top:10px" data-act="go" data-v="sub">' + t("t_sub") + "</button></div>" : "");
  var h = '<div class="page"><div class="row between"><div><h1>' + t("hello") + " " + esc(S.user.name.split(" ")[0]) + '</h1></div><span class="badge ' + (act ? "" : "warn") + '">' + badgeTxt + "</span></div>" + banner;
  if (!act) return h + '<div class="card"><p>' + (tr ? t("trial_ended_msg") : t("plan_wait")) + '</p><button class="btn full" style="margin-top:10px" data-act="go" data-v="sub">' + t("t_sub") + "</button></div>" + profileActions() + "</div>";
  if (!S.plan) return h + '<div class="card"><p>' + t("no_plan") + '</p><button class="btn full" style="margin-top:10px" data-act="regen">' + t("gen_plan") + "</button></div></div>";
  var st = planStats(), sm = S.plan.summary || {}, day = S.plan.days.filter(function (d) { return d.date === S.date; })[0];
  h += '<div class="card hero"><div class="row between"><b>' + st.left + " " + t("remaining") + '</b><span class="muted">' + st.dn + "/" + st.tot + '</span></div><div class="bar" style="margin:8px 0"><i style="width:' + (st.tot ? Math.round(st.dn * 100 / st.tot) : 0) + '%"></i></div>' +
    (sm.finishDate ? '<p class="muted">' + t("finish_on") + " " + fmtDate(sm.finishDate, true) + "</p>" : "") + (sm.warnings || []).map(function (w) { return '<p class="badge warn" style="margin-top:6px;display:block;border-radius:10px">' + esc(w) + "</p>"; }).join("") + "</div>";
  h += '<div class="row between"><button class="btn ghost sm" data-act="dayNav" data-v="-1" aria-label="prev">' + (isEn() ? "‹" : "›") + '</button><b>' + (S.date === ymd() ? t("t_today") + " · " : "") + fmtDate(S.date, true) + '</b><button class="btn ghost sm" data-act="dayNav" data-v="1" aria-label="next">' + (isEn() ? "›" : "‹") + "</button></div>";
  h += '<div class="card">';
  if (day && day.isExam.length) h += '<p class="badge warn" style="display:block;margin-bottom:6px">' + t("exam_day") + ": " + esc(day.isExam.join("، ")) + "</p>";
  if (day && day.isRest) h += '<p class="muted">' + t("rest_msg") + "</p>";
  else if (!day || !day.tasks.length) h += '<p class="muted">' + t("no_tasks") + "</p>";
  else day.tasks.forEach(function (k) { h += '<div class="task ' + (k.done ? "done" : "") + '"><button class="tk" data-act="toggle" data-id="' + k.id + '" data-date="' + day.date + '"><em>' + (k.done ? "✓" : "") + '</em><span class="grow"><b>' + esc(k.title) + '</b><small><bdi>' + fmtTime(k.startMinute) + "</bdi> – <bdi>" + fmtTime(k.startMinute + k.minutes) + '</bdi> · <bdi>' + k.minutes + " " + t("min") + "</bdi></small></span></button>" + tmBtn(day.date, k.id) + "</div>"; });
  h += "</div>";
  var ms = S.plan.methods || {}, names = Object.keys(ms);
  if (names.length) { h += '<div class="card"><h3>' + t("methods_title") + "</h3>"; names.forEach(function (n) { var m = ms[n]; h += '<details style="margin-top:6px"><summary>' + esc(n) + " — " + esc(m.title) + "</summary>" + (m.subjectHint ? '<p class="muted" style="margin-top:6px">' + esc(m.subjectHint) + "</p>" : "") + "<ol>" + m.steps.map(function (s) { return "<li>" + esc(s) + "</li>"; }).join("") + "</ol></details>"; }); h += "</div>"; }
  return h + profileActions() + "</div>";
}
function profileActions() { return '<div class="row wrap">' + (subActive() ? '<button class="btn ghost grow" data-act="regen"' + (S.busy ? " disabled" : "") + ">" + t("regenerate") + "</button>" : "") + '<button class="btn ghost grow" data-act="editProfile">' + t("edit_profile") + "</button></div>"; }
/* ============ المؤقتات (لكل مهمة) ============ */
var TM = LS.get("sm_timers", {}) || {};
function tmSave() { LS.set("sm_timers", TM); }
function tmKey(date, id) { return date + "#" + id; }
function tmRemain(x) { return x.paused != null ? x.paused : Math.max(0, Math.ceil((x.end - Date.now()) / 1000)); }
function fmtHMS(sec) { var h = Math.floor(sec / 3600), m = Math.floor(sec % 3600 / 60), q = sec % 60, p = function (n) { return String(n).padStart(2, "0"); }; return (h ? h + ":" : "") + p(m) + ":" + p(q); }
function findTask(date, id) { var d = S.plan && S.plan.days.filter(function (x) { return x.date === date; })[0]; return d && d.tasks.filter(function (x) { return x.id === id; })[0]; }
function setDone(date, id, done) { var tk = findTask(date, id); if (!tk || tk.done === done) return; tk.done = done; saveCache(); queue.push({ date: date, id: id, done: done }); LS.set("sm_queue", queue); flushQueue(); }
function tmBtn(date, id) {
  var x = TM[tmKey(date, id)], at = ' data-act="timer" data-date="' + date + '" data-id="' + id + '"';
  if (!x) return '<button class="tm"' + at + ">⏱ " + t("timer") + "</button>";
  return '<button class="tm run' + (x.paused != null ? " paused" : "") + '"' + at + ">" + (x.paused != null ? "⏸ " : "⏱ ") + '<span class="num" data-tk="' + tmKey(date, id) + '">' + fmtHMS(tmRemain(x)) + "</span></button>";
}
function tmStart(sel, sec) {
  try { if ("Notification" in window && Notification.permission === "default") Notification.requestPermission(); } catch (e) {}
  TM[tmKey(sel.date, sel.id)] = { end: Date.now() + sec * 1000, paused: null, total: sec, date: sel.date, id: sel.id, title: sel.title || "" }; tmSave(); toast(t("t_started"));
}
function tmAlarm(title) {
  var opts = { body: t("t_done_msg", { n: title }), tag: "sm-timer", requireInteraction: true }, nm = t("t_done_title");
  try { if ("Notification" in window && Notification.permission === "granted") { var direct = function () { try { new Notification(nm, opts); } catch (e) {} }; if (navigator.serviceWorker && navigator.serviceWorker.getRegistration) navigator.serviceWorker.getRegistration().then(function (r) { if (r) r.showNotification(nm, opts); else direct(); }).catch(direct); else direct(); } } catch (e) {}
  try { if (navigator.vibrate) navigator.vibrate([300, 150, 300, 150, 600]); } catch (e) {}
  try { var C = window.AudioContext || window.webkitAudioContext, c = new C(); [0, .35, .7].forEach(function (d) { var o = c.createOscillator(), g = c.createGain(); o.frequency.value = 880; g.gain.value = .2; o.connect(g); g.connect(c.destination); o.start(c.currentTime + d); o.stop(c.currentTime + d + .2); }); } catch (e) {}
}
function tmFinish(k) { var x = TM[k]; if (!x) return; delete TM[k]; tmSave(); S.focus = null; wlOff(); tmAlarm(x.title); S.tdone = { date: x.date, id: x.id, title: x.title }; S.sheet = "tdone"; render(); }
function tmTick() {
  if (S.token && S.sub && S.sub.active !== false && S.sub.expiresAt && new Date(S.sub.expiresAt).getTime() <= Date.now()) {
    S.sub.active = false; S.sub.trialActive = false; S.sub.expired = true; if (isTrial()) S.sub.trialExpired = true;
    S.plan = null; saveCache(); render();
  }
  Object.keys(TM).forEach(function (k) { var x = TM[k]; if (!x || x.paused != null) return; var r = tmRemain(x);
    document.querySelectorAll('[data-tk="' + k + '"]').forEach(function (el) { el.textContent = fmtHMS(r); });
    if (r <= 0) tmFinish(k); });
}
/* ============ الكالندر: شريط الأسبوع + جدول زمني ============ */
var WDAY = { ar: ["س", "ح", "ن", "ث", "ر", "خ", "ج"], en: ["S", "S", "M", "T", "W", "T", "F"] };
function wdIdx(iso) { return (new Date(iso + "T12:00:00").getDay() + 1) % 7; }
function weekStartOf(iso) { return addDays(iso, -wdIdx(iso)); }
function hourLabel(m) { var h = Math.floor(m / 60) % 24, x = h % 12 || 12; return isEn() ? x + (h >= 12 ? " PM" : " AM") : x + (h >= 12 ? " م" : " ص"); }
function nextExam() { var td = ymd(), ds = S.plan.days; for (var i = 0; i < ds.length; i++) if (ds[i].date >= td && ds[i].isExam.length) return { names: ds[i].isExam.join("، "), n: Math.round((new Date(ds[i].date + "T12:00:00") - new Date(td + "T12:00:00")) / 864e5) }; return null; }
function viewCal() {
  var h = '<div class="page"><h1>' + t("t_cal") + "</h1>";
  if (!subActive() || !S.plan) return h + '<div class="card"><p>' + (!subActive() && isTrial() ? t("trial_ended_msg") : t("locked_msg")) + '</p><button class="btn full" style="margin-top:10px" data-act="go" data-v="sub">' + t("t_sub") + "</button></div></div>";
  var sel = S.calDate || ymd(), ws = weekStartOf(sel), byDate = {}, wk = [], tot = 0, dn = 0, i, ex = nextExam(), PX = 1.9;
  S.plan.days.forEach(function (d) { byDate[d.date] = d; });
  for (i = 0; i < 7; i++) { var dt = addDays(ws, i), dd = byDate[dt]; wk.push({ date: dt, d: dd }); if (dd) { tot += dd.tasks.length; dn += dd.tasks.filter(function (k) { return k.done; }).length; } }
  h += '<div class="card hero"><div class="row between"><b>' + t("this_week") + '</b><b class="num">' + dn + " / " + tot + " " + t("lessons") + '</b></div><div class="bar" style="margin:10px 0 8px"><i style="width:' + (tot ? Math.round(dn * 100 / tot) : 0) + '%"></i></div><p class="muted">' + (ex ? t("exam_in", { n: esc(ex.names), d: ex.n }) : fmtDate(ws) + " – " + fmtDate(addDays(ws, 6))) + "</p></div>";
  h += '<div class="row between" style="margin:12px 0 8px"><button class="btn ghost sm" data-act="weekNav" data-v="-1" aria-label="prev">' + (isEn() ? "‹" : "›") + "</button><b>" + fmtDate(ws) + " – " + fmtDate(addDays(ws, 6)) + '</b><button class="btn ghost sm" data-act="weekNav" data-v="1" aria-label="next">' + (isEn() ? "›" : "‹") + "</button></div>";
  h += '<div class="wstrip">';
  wk.forEach(function (w, j) { var d = w.d, rest = !d || d.isRest || !d.tasks.length;
    h += '<button class="wd' + (w.date === sel ? " on" : "") + (w.date === ymd() ? " today" : "") + (rest ? " rest" : "") + '" data-act="calDay" data-v="' + w.date + '"><small>' + (isEn() ? WDAY.en : WDAY.ar)[j] + '</small><b class="num">' + (+w.date.slice(8)) + '</b><i class="dt' + (d && d.isExam.length ? " ex" : "") + '"' + (d && (d.tasks.length || d.isExam.length) ? "" : ' style="visibility:hidden"') + "></i></button>"; });
  h += '</div><div class="card" style="margin-top:12px">';
  var day = byDate[sel];
  if (day && day.isExam.length) h += '<p class="badge warn" style="display:block;margin-bottom:8px">' + t("exam_day") + ": " + esc(day.isExam.join("، ")) + "</p>";
  if (!day || !day.tasks.length) h += '<p class="muted">' + (day && day.isRest ? t("rest_msg") : t("no_tasks")) + "</p>";
  else {
    var st = day.tasks.map(function (k) { return k.startMinute; }), en = day.tasks.map(function (k) { return k.startMinute + k.minutes; }), t0 = Math.floor(Math.min.apply(null, st) / 60) * 60, t1 = Math.ceil(Math.max.apply(null, en) / 60) * 60;
    h += '<div class="tl" style="height:' + Math.round((t1 - t0) * PX) + 'px">';
    for (var m = t0; m <= t1; m += 60) h += '<div class="hl" style="top:' + Math.round((m - t0) * PX) + 'px"><span>' + hourLabel(m) + "</span></div>";
    day.tasks.forEach(function (k) { var x = TM[tmKey(day.date, k.id)];
      h += '<div class="tb' + (k.done ? " done" : "") + (x && x.paused == null ? " runb" : "") + '" style="top:' + Math.round((k.startMinute - t0) * PX) + "px;height:" + Math.max(54, Math.round(k.minutes * PX) - 4) + 'px"><button class="ck" data-act="toggle" data-id="' + k.id + '" data-date="' + day.date + '" aria-label="done">' + (k.done ? "✓" : "") + '</button><div class="grow"><b>' + esc(k.title) + "</b><small><bdi>" + fmtTime(k.startMinute) + "</bdi> – <bdi>" + fmtTime(k.startMinute + k.minutes) + "</bdi></small></div>" + tmBtn(day.date, k.id) + "</div>"; });
    h += "</div>";
  }
  return h + "</div></div>";
}
function planName(c) { return c === "monthly" ? t("plan_monthly") : c === "quarterly" ? t("plan_quarterly") : c === "trial" ? t("plan_trial") : c; }
function viewSub() {
  var sb = S.sub || {}, plans = S.cfg.plans, mp = plans.filter(function (p) { return p.days <= 31; })[0] || plans[0], busyRev = !!sb.pendingPayment, act = subActive(), tr = isTrial();
  if (!S.selPlan) S.selPlan = plans[plans.length - 1].code;
  var curTxt = act ? planName(sb.plan) + " · " + (tr ? t("hours_left", { n: hoursLeft() }) : t("days_left", { n: daysLeft() })) : sb.expiresAt ? (tr ? t("trial_expired") : t("sub_expired")) : t("cur_none");
  var h = '<div class="page"><div class="sub-head"><h1>' + t("sub_h") + '</h1><p class="muted">' + t("sub_h2") + '</p><p class="muted" style="margin-top:6px">' + t("cur_plan") + ": <b>" + curTxt + "</b></p></div>";
  h += '<div class="ptoggle">' + plans.map(function (p) { var m = Math.round(p.days / 30), save = mp.price * m - p.price > 0 ? Math.round((1 - p.price / (mp.price * m)) * 100) : 0; return '<button type="button" class="' + (S.selPlan === p.code ? "on" : "") + '" data-act="selPlan" data-v="' + p.code + '">' + planName(p.code) + (save ? ' <span class="pill">-' + save + "%</span>" : "") + "</button>"; }).join("") + "</div>";
  h += '<div class="pgrid">' + plans.map(function (p) {
    var m = Math.max(1, Math.round(p.days / 30)), base = mp.price * m, save = base > p.price ? Math.round((1 - p.price / base) * 100) : 0, pop = save > 0, sel = S.selPlan === p.code;
    return '<div class="pcard' + (sel ? " sel" : "") + '">' + (pop ? '<span class="pop">' + t("pop") + "</span>" : "") +
      '<div class="row" style="gap:12px"><span class="pico">' + ic(pop ? "sub" : "today") + '</span><div><b class="ptitle">' + planName(p.code) + '</b><div class="muted" style="font-size:13px">' + t(pop ? "pl_sub_3" : "pl_sub_1") + "</div></div></div>" +
      '<div class="pprice"><span class="num big">' + p.price + "</span><span class=\"cur\">" + t("egp") + "</span>" + (save ? '<span class="pill">' + t("save_pct", { n: save }) + "</span>" : "") + '</div><p class="muted" style="font-size:13px">' + (m > 1 ? t("per_q", { n: m }) + " · " + t("equiv", { n: Math.round(p.price / m), o: mp.price }) : t("per_month").replace("/ ", "")) + "</p>" +
      '<ul class="feats">' + ["f_plan", "f_timer", "f_chat", "f_support"].concat(m > 1 ? ["f_once"] : []).map(function (k) { return "<li><i>✓</i>" + t(k) + "</li>"; }).join("") + "</ul>" +
      '<button type="button" class="btn full' + (pop ? "" : " ghost") + '" data-act="buyPlan" data-v="' + p.code + '"' + (busyRev ? " disabled" : "") + ">" + (busyRev ? t("under_review") : (act && !tr ? t("renew") : t("buy")) + " · " + p.price + " " + t("egp")) + "</button></div>";
  }).join("") + "</div>";
  var stPct = tr ? Math.min(100, Math.round(hoursLeft() * 100 / 24)) : Math.min(100, Math.round(daysLeft() * 100 / (sb.plan === "quarterly" || daysLeft() > 30 ? 90 : 30)));
  h += '<div class="card"><div class="row between"><b>' + (act ? (tr ? t("trial_active") : t("sub_active")) : sb.expiresAt ? (tr ? t("trial_expired") : t("sub_expired")) : t("sub_none")) + "</b>" + (act ? '<span class="badge">' + (tr ? t("hours_left", { n: hoursLeft() }) : t("days_left", { n: daysLeft() })) + "</span>" : "") + "</div>" +
    (act ? '<div class="bar" style="margin:10px 0"><i style="width:' + stPct + '%"></i></div><p class="muted">' + t("expires") + " " + fmtDate(sb.expiresAt.slice(0, 10), true) + "</p>" : (tr ? '<p class="muted" style="margin-top:8px">' + t("trial_ended_msg") + "</p>" : "")) +
    (sb.pendingPayment ? '<p class="badge warn" style="display:block;margin-top:8px">' + t("sub_pending") + "</p>" : "") + "</div>";
  if (!sb.pendingPayment) {
    var cp = plans.filter(function (p) { return p.code === S.selPlan; })[0] || plans[0];
    h += '<form class="card" id="payform" data-form="pay"><div class="row between"><b>' + t("chosen_plan") + '</b><span class="badge">' + planName(cp.code) + " · " + cp.price + " " + t("egp") + "</span></div><p style=\"margin-top:10px\">" + t("pay_steps") + '</p><div class="row between" style="margin:10px 0"><b class="num" style="font-size:22px">' + esc(S.cfg.vodafoneCash) + '</b><button type="button" class="btn ghost sm" data-act="copyNum">' + t("copy") + "</button></div>" +
      "<label>" + t("sender_phone") + '</label><input name="phone" inputmode="numeric" dir="ltr" maxlength="11" required placeholder="01xxxxxxxxx"><label>' + t("upload_proof") + '</label><label class="btn ghost full" style="margin:0;color:var(--text)">' + (S.proof ? "✓ " + esc(S.proof.name) : t("pick_image")) + '<input type="file" id="proof" accept="image/png,image/jpeg,image/webp" hidden></label><button class="btn full" style="margin-top:12px" type="submit"' + (S.busy ? " disabled" : "") + ">" + t("submit_payment") + "</button></form>";
  }
  if (S.payments.length) h += '<div class="card"><h3>' + t("payments_history") + "</h3>" + S.payments.map(function (p) { return '<div class="row between" style="margin-top:6px"><span>' + planName(p.planCode) + " · " + p.amount + " " + t("egp") + '</span><span class="badge b-' + p.status + '">' + t("st_" + p.status) + "</span></div>" + (p.note ? '<p class="muted">' + esc(p.note) + "</p>" : ""); }).join("") + "</div>";
  h += '<p class="muted" style="text-align:center;margin:14px 0 4px">' + t("need_help") + '</p><p style="text-align:center"><button type="button" class="linkbtn" data-act="sheet" data-v="support">' + t("talk_us") + "</button></p>";
  return h + "</div>";
}
function viewSet() {
  var u = S.user, act = subActive(), tr = isTrial(), dl = daysLeft(), hl = hoursLeft(), sb = S.sub || {};
  var av = S.avatarUrl ? '<img id="av" class="set-av" alt="" src="' + S.avatarUrl + '">' : '<div id="av" class="set-av" aria-hidden="true">' + esc(u.name.charAt(0)) + "</div>";
  var subStatus = act ? (tr ? t("trial_active") + " · " + t("hours_left", { n: hl }) : t("sub_active") + " · " + t("days_left", { n: dl })) : (sb.expiresAt ? (tr ? t("trial_expired") : t("sub_expired")) : t("sub_none"));
  var subBadge = act ? (tr ? t("hours_left", { n: hl }) : t("days_left", { n: dl })) : (sb.expiresAt ? (tr ? t("trial_expired") : t("sub_expired")) : t("sub_none"));
  var subPct = act ? (tr ? Math.min(100, Math.round(hl * 100 / 24)) : Math.min(100, Math.round(dl * 100 / (sb.plan === "quarterly" || dl > 30 ? 90 : 30)))) : 0;
  var thIcons = { light: "sun", dark: "moon", system: "monitor" };

  var h = '<main class="page set-page">' +
    '<header class="set-head"><h1>' + t("t_set") + "</h1></header>" +
    '<div class="set-hero">' +
      '<div class="set-av-wrap">' + av + "</div>" +
      '<div class="set-identity"><div class="set-uname">' + esc(u.name) + '</div><div class="set-uemail" dir="ltr">' + esc(u.email) + "</div>" +
      '<div class="set-status-pill' + (act ? " ok" : "") + '"><i></i><span>' + esc(subStatus) + "</span></div></div>" +
      '<div class="set-av-actions"><label class="btn-chip">' + ic("cam") + "<span>" + t("avatar_change") + '</span><input type="file" id="avatarFile" accept="image/png,image/jpeg,image/webp" class="visually-hidden"></label>' +
      (u.hasAvatar ? '<button type="button" class="btn-chip bad" data-act="rmAvatar">' + ic("trash") + "<span>" + t("avatar_remove") + "</span></button>" : "") + "</div>" +
    "</div>" +

    '<h2 class="set-sec">' + t("account") + "</h2>" +
    '<div class="set-card">' +
      '<form data-form="name"><label class="set-lbl" for="set-name">' + t("name") + '</label><div class="set-field"><input id="set-name" name="name" value="' + esc(u.name) + '" minlength="2" maxlength="60" required autocomplete="name"><button class="btn sm" type="submit">' + t("save") + "</button></div></form>" +
      '<div class="set-list">' +
        '<button type="button" class="set-row" data-act="sheet" data-v="email"><span class="set-ric">' + ic("mail") + '</span><span class="set-rmain"><span class="set-rtit">' + t("email") + '</span><span class="set-rsub"><bdi dir="ltr">' + esc(u.email) + '</bdi></span></span><span class="set-raction">' + t("change") + "</span>" + ic("chev", "set-chev") + "</button>" +
        '<button type="button" class="set-row" data-act="sheet" data-v="pw"><span class="set-ric">' + ic("lock") + '</span><span class="set-rmain"><span class="set-rtit">' + t("change_password") + '</span><span class="set-rsub">' + t("pw_hint_row") + "</span></span>" + ic("chev", "set-chev") + "</button>" +
      "</div>" +
    "</div>" +

    '<h2 class="set-sec">' + t("preferences") + "</h2>" +
    '<div class="set-card">' +
      '<fieldset class="set-fset"><legend>' + t("language") + '</legend><div class="set-seg">' +
      [["ar", "lang_ar"], ["eg", "lang_eg"], ["en", "lang_en"]].map(function (o) {
        return '<label class="set-seg-opt"><input type="radio" class="visually-hidden" name="set_lang" value="' + o[0] + '" data-act="setLang"' + (S.lang === o[0] ? " checked" : "") + "><span>" + t(o[1]) + "</span></label>";
      }).join("") + "</div></fieldset>" +
      '<fieldset class="set-fset"><legend>' + t("theme") + '</legend><div class="set-seg">' +
      ["light", "dark", "system"].map(function (o) {
        return '<label class="set-seg-opt"><input type="radio" class="visually-hidden" name="set_theme" value="' + o + '" data-act="setTheme"' + (S.theme === o ? " checked" : "") + ">" + ic(thIcons[o]) + "<span>" + t("theme_" + o) + "</span></label>";
      }).join("") + "</div></fieldset>" +
    "</div>" +

    '<h2 class="set-sec">' + t("sub_device") + "</h2>" +
    '<div class="set-card">' +
      '<div class="set-sub-box"><div class="set-sub-top"><span class="set-ric ' + (act ? "ok" : "warn") + '">' + ic("sub") + '</span><div class="set-rmain"><div class="set-rtit"><span>' + t("sub_title") + '</span><span class="' + (act ? "set-ok-pill" : "badge warn") + '">' + subBadge + "</span></div>" +
      (act && sb.expiresAt ? '<div class="set-rsub">' + t("expires") + " " + fmtDate(sb.expiresAt.slice(0, 10), true) + "</div>" : (!act && tr ? '<div class="set-rsub">' + t("trial_ended_msg") + "</div>" : "")) + '</div><button type="button" class="btn sm ghost" data-act="go" data-v="sub">' + (act && !tr ? t("manage") : t("buy")) + "</button></div>" +
      (act ? '<div class="bar set-sub-bar"><i style="width:' + subPct + '%"></i></div>' : "") + "</div>" +
      '<div class="set-list">' +
        '<div class="set-row info"><span class="set-ric ok">' + ic("offline") + '</span><div class="set-rmain"><div class="set-rtit"><span>' + t("offline_mode") + '</span><span class="set-ok-pill">' + t("active_badge") + '</span></div><div class="set-rsub">' + t("offline_on") + "</div></div></div>" +
        '<div class="set-row info"><span class="set-ric">' + ic("shield") + '</span><div class="set-rmain"><div class="set-rtit">' + t("device_note") + '</div><div class="set-rsub">' + t("no_share") + "</div></div></div>" +
      "</div>" +
    "</div>" +

    '<div class="set-card flush"><div class="set-list">' +
      '<button type="button" class="set-row" data-act="sheet" data-v="support"><span class="set-ric">' + ic("help") + '</span><span class="set-rmain"><span class="set-rtit">' + t("support") + '</span><span class="set-rsub">' + t("support_hint_row") + "</span></span>" + ic("chev", "set-chev") + "</button>" +
      '<button type="button" class="set-row" data-act="logout"><span class="set-ric">' + ic("logout") + '</span><span class="set-rmain"><span class="set-rtit">' + t("logout") + "</span></span>" + ic("chev", "set-chev") + "</button>" +
    "</div></div>" +

    '<button type="button" class="set-danger-btn" data-act="sheet" data-v="delete">' + ic("trash") + "<span>" + t("delete_account") + "</span></button>" +
    '<footer class="legal">' + legalLinks() + "</footer></main>";
  return h;
}
function viewSheet() {
  var k = S.sheet, b = "";
  if (k === "pw") b = '<h2>' + t("change_password") + '</h2>' + (S.user && S.user.mustChangePassword ? '<p class="badge warn" style="display:block;margin-bottom:8px">' + t("pw_forced") + "</p>" : "") + '<form data-form="pw"><label>' + t("current_pw") + '</label><input name="current" type="password" required autocomplete="current-password" dir="ltr"><label>' + t("new_pw") + '</label><input name="next" type="password" minlength="8" required autocomplete="new-password" dir="ltr"><button class="btn full" style="margin-top:12px" type="submit">' + t("save") + "</button></form>";
  if (k === "email") b = '<h2>' + t("change_email") + '</h2><form data-form="email"><label>' + t("new_email") + '</label><input name="email" type="email" required dir="ltr" autocomplete="email"><label>' + t("email_pw") + '</label><input name="password" type="password" required autocomplete="current-password" dir="ltr"><button class="btn full" style="margin-top:12px" type="submit">' + t("save") + "</button></form>";
  if (k === "timer") { var ts = S.tsel || {}, tkey = tmKey(ts.date, ts.id), tx = TM[tkey];
    b = "<h2>⏱ " + t("timer") + '</h2><p class="muted" style="margin-bottom:10px">' + esc(ts.title || "") + "</p>";
    if (tx) b += '<div class="tm-big num" data-tk="' + tkey + '">' + fmtHMS(tmRemain(tx)) + '</div><div class="row">' + (tx.paused != null ? '<button class="btn grow" data-act="tResume">' + t("t_resume") + "</button>" : '<button class="btn ghost grow" data-act="tPause">' + t("t_pause") + "</button>") + '<button class="btn ghost grow" style="color:var(--bad)" data-act="tStop">' + t("t_stop") + "</button></div>";
    else b += '<p class="muted">' + t("t_pick") + '</p><div class="row wrap" style="margin:10px 0">' + [[15, "15 " + t("min")], [25, "25 " + t("min")], [45, "45 " + t("min")], [60, t("t_h1")], [120, t("t_h2")], [180, t("t_h3")]].map(function (p) { return '<button class="chip" data-act="tPreset" data-v="' + p[0] + '">' + p[1] + "</button>"; }).join("") + '</div><label>' + t("t_custom") + '</label><div class="row"><input id="tmin" type="number" min="1" max="600" inputmode="numeric" dir="ltr" class="grow"><button class="btn" data-act="tCustom">' + t("t_start") + "</button></div>"; }
  if (k === "tdone") { var td = S.tdone || {}; b = "<h2>⏰ " + t("t_done_title") + "</h2><p>" + t("t_done_msg", { n: esc(td.title || "") }) + '</p><button class="btn full" style="margin:10px 0 8px" data-act="tMark">' + t("t_mark") + '</button><button class="btn ghost full" style="margin-bottom:8px" data-act="tMore">' + t("t_more") + "</button>"; }
  if (k === "delete") b = '<h2>' + t("delete_account") + '</h2><p class="muted">' + t("delete_confirm") + '</p><form data-form="delete"><input name="password" type="password" required dir="ltr"><button class="btn bad full" style="margin-top:12px" type="submit">' + t("delete_account") + "</button></form>";
  if (k === "support") b = "<h2>" + t("support") + '</h2><a class="btn full" style="text-decoration:none;display:block" target="_blank" rel="noopener" href="' + esc(S.cfg.whatsappLink) + '">' + t("support_wa") + '</a><form data-form="support"><label>' + t("support_subject") + '</label><input name="subject" required maxlength="100"><label>' + t("support_message") + '</label><textarea name="message" required minlength="5" maxlength="2000"></textarea><button class="btn full" style="margin-top:12px" type="submit">' + t("send") + "</button></form>" +
    ((S.support || []).length ? "<h3>" + t("support_history") + "</h3>" + S.support.map(function (m) { return '<div class="card"><b>' + esc(m.subject) + "</b><p>" + esc(m.message) + "</p>" + (m.reply ? '<p class="b-approved"><b>' + t("support_reply") + ":</b> " + esc(m.reply) + "</p>" : "") + "</div>"; }).join("") : "");
  return '<div class="sheet" data-act="sheetBg"><div>' + b + '<button class="btn ghost full" data-act="closeSheet">' + t("close") + "</button></div></div>";
}
/* ============ المحادثة: ردود جاهزة من بيانات الخطة (من غير ذكاء اصطناعي) ============ */
var CHAT = LS.get("sm_chat", []) || [];
var QUICK = ["q_today", "q_left", "q_exam", "q_how", "q_tip"];
function chatSave() { LS.set("sm_chat", CHAT.slice(-60)); }
function chatReply(q) {
  q = String(q).toLowerCase(); var P = S.plan;
  if (/اهلا|أهلا|مرحبا|سلام|hello|\bhi\b/.test(q)) return t("r_hello");
  if (/تحفيز|تعبان|تعبت|زهقت|مليت|motivat|tired|bored/.test(q)) { var tp = t("r_tips").split("|"); return tp[Math.floor(Math.random() * tp.length)]; }
  if (/اشتراك|subscription/.test(q)) return subActive() ? (isTrial() ? t("r_trial", { n: hoursLeft() }) : t("r_sub", { n: daysLeft() })) : (isTrial() ? t("trial_expired") : t("sub_expired"));
  if (!subActive()) return isTrial() ? t("trial_ended_msg") : t("r_noplan");
  if (!P) return t("r_noplan");
  var st = planStats(), ex = nextExam(), day = P.days.filter(function (d) { return d.date === ymd(); })[0];
  if (/امتحان|exam/.test(q)) return ex ? t("r_exam", { names: ex.names, d: ex.n }) : t("r_exam_none");
  if (/باقي|باقى|متبقي|تراكم|كام درس|left|remaining|backlog/.test(q)) return st.left > 0 ? t("r_left", { n: st.left, tot: st.tot, d: P.summary && P.summary.finishDate ? fmtDate(P.summary.finishDate, true) : "—" }) : t("r_left_done");
  if (/ازاي|إزاي|طريقة|اذاكر|أذاكر|how|method|study/.test(q) && !/النهارد|اليوم|today/.test(q)) {
    var ms = P.methods || {}, names = Object.keys(ms), hit = names.filter(function (n) { return q.indexOf(n.toLowerCase()) > -1; })[0];
    if (hit) { var m = ms[hit]; return m.title + (m.subjectHint ? "\n" + m.subjectHint : "") + "\n" + m.steps.map(function (x, i) { return (i + 1) + ". " + x; }).join("\n"); }
    var subs = ((S.profile && S.profile.subjects) || []).map(function (x) { return x.name; }), sh = subs.filter(function (n) { return n && q.indexOf(n.toLowerCase()) > -1; })[0];
    if (sh) return t(S.profile.learningStyle === "memorize" ? "r_how_mem" : "r_how_und", { s: sh });
    return names.length ? t("r_how_pick", { list: names.join("، ") }) : (subs.length ? t("r_how_pick", { list: subs.join("، ") }) : t("r_how_none"));
  }
  if (/النهارد|اليوم|today|جدول|schedule/.test(q)) {
    if (!day || day.isRest || !day.tasks.length) return t("r_today_none");
    if (day.tasks.every(function (k) { return k.done; })) return t("r_today_done", { n: day.tasks.length });
    return t("r_today", { n: day.tasks.length, list: day.tasks.slice(0, 3).map(function (k) { return k.title; }).join("، ") + (day.tasks.length > 3 ? "…" : ""), t: fmtTime(day.tasks[0].startMinute) });
  }
  return t("r_fallback");
}
function chatScroll() { setTimeout(function () { window.scrollTo(0, document.body.scrollHeight); }, 30); }
function chatSend(text, focus) {
  text = String(text || "").trim().slice(0, 300); if (!text || S.typing) return;
  CHAT.push({ r: "u", x: text }); S.typing = true; chatSave(); render(); chatScroll();
  if (focus) { var i = document.querySelector(".chatbar input"); if (i) i.focus(); }
  setTimeout(function () { S.typing = false; CHAT.push({ r: "a", x: chatReply(text) }); chatSave(); render(); chatScroll(); if (focus) { var j = document.querySelector(".chatbar input"); if (j) j.focus(); } }, 550 + Math.random() * 450);
}
function viewChat() {
  var h = '<div class="page chat"><div class="row between"><h1>' + t("chat_title") + "</h1>" + (CHAT.length ? '<button class="btn ghost sm" data-act="chatClear">' + t("chat_clear") + "</button>" : "") + "</div>";
  if (!CHAT.length) h += '<div class="chat-hero"><div class="orb"></div><b class="chat-hi">' + t("hello") + " " + esc(S.user.name.split(" ")[0]) + "</b><p class=\"muted\">" + t("chat_hi") + "</p></div>";
  else h += '<div class="msgs">' + CHAT.map(function (m) { return '<div class="bub ' + m.r + '">' + esc(m.x) + "</div>"; }).join("") + (S.typing ? '<div class="bub a typing"><i></i><i></i><i></i></div>' : "") + "</div>";
  h += '<form class="chatbar" data-form="chat"><div class="qrow">' + QUICK.map(function (k) { return '<button type="button" class="chip" data-act="chatQ" data-v="' + k + '">' + t(k) + "</button>"; }).join("") + '</div><div class="inbar"><input name="q" autocomplete="off" maxlength="300" placeholder="' + t("chat_ph") + '"><button class="send" type="submit" aria-label="' + t("send") + '">↑</button></div></form></div>';
  return h;
}
/* ============ شاشة التركيز (مؤقت المذاكرة) ============ */
var WL = null;
function wlOn() { try { if (navigator.wakeLock) navigator.wakeLock.request("screen").then(function (l) { WL = l; }).catch(function () {}); } catch (e) {} }
function wlOff() { try { if (WL) WL.release(); } catch (e) {} WL = null; }
function viewFocus() {
  var f = S.focus, k = tmKey(f.date, f.id), x = TM[k]; if (!x) { S.focus = null; return ""; }
  var r = tmRemain(x), paused = x.paused != null, svg = function (p) { return '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + "</svg>"; };
  return '<div class="focus" role="dialog"><button class="fx" data-act="focusClose" aria-label="' + t("close") + '">' + svg('<path d="M6 6l12 12M18 6L6 18"/>') + '</button>' +
    '<div class="fmid"><span class="fico">' + ic("book") + '</span><div class="ftitle">' + esc(x.title) + '</div><div class="ftime num' + (r >= 3600 ? " long" : "") + (paused ? " paused" : "") + '" data-tk="' + k + '">' + fmtHMS(r) + "</div>" + (paused ? '<div class="muted">' + t("t_pause") + "</div>" : "") + "</div>" +
    '<div class="fctl"><button class="fb" data-act="focusRestart" aria-label="' + t("f_restart") + '">' + svg('<path d="M3 12a9 9 0 1 0 3-6.7M3 4v5h5"/>') + '</button><button class="fb main" data-act="focusToggle" aria-label="' + t(paused ? "t_resume" : "t_pause") + '">' + (paused ? svg('<path d="M8 5l11 7-11 7z" fill="currentColor"/>') : svg('<path d="M9 5v14M15 5v14" stroke-width="3"/>')) + '</button><button class="fb" data-act="focusDone" aria-label="' + t("t_mark") + '">' + svg('<path d="M5 12.5l4.5 4.5L19 7.5"/>') + "</button></div>" +
    '<button class="flink" data-act="focusCancel">' + t("t_stop") + "</button></div>";
}
function viewApp() {
  var h = S.view === "cal" ? viewCal() : S.view === "chat" ? viewChat() : S.view === "sub" ? viewSub() : S.view === "set" ? viewSet() : viewToday();
  var tabs = [["today", "t_today"], ["cal", "t_cal"], ["chat", "t_chat"], ["sub", "t_sub"], ["set", "t_set"]];
  return h + '<nav class="tabs"><div>' + tabs.map(function (x) { return '<button class="' + (S.view === x[0] ? "on" : "") + '" data-act="go" data-v="' + x[0] + '">' + ic(x[0]) + t(x[1]) + "</button>"; }).join("") + "</div></nav>";
}
function render() {
  if (S.user && S.user.mustChangePassword && !S.pwAsked && !S.sheet && S.token) { S.pwAsked = true; S.sheet = "pw"; }
  applyLang();
  var h = S.offline && S.token ? '<div class="offline">' + t("offline_banner") + "</div>" : "";
  if (!S.token) h += viewAuth(); else if (!S.user || (S.loading && !S.profile)) h += '<div class="page"><div class="card">…</div></div>'; else if (S.ob || !S.profile) { if (!S.ob) { S.ob = newOb(S.profile); S.obStep = 0; } h += viewOb(); } else h += viewApp();
  if (S.sheet && S.token) h += viewSheet();
  if (S.focus && S.token && S.user) h += viewFocus();
  var saved = {}, fk = function (el) { return el.closest("form[data-form]").dataset.form + "." + el.name; }, skip = function (el) { return el.type === "password" || el.type === "file"; };
  document.querySelectorAll("form[data-form] [name]").forEach(function (el) { if (!skip(el)) saved[fk(el)] = el.value; });
  $("#root").innerHTML = h;
  document.querySelectorAll("form[data-form] [name]").forEach(function (el) { if (!skip(el) && saved[fk(el)] !== undefined) el.value = saved[fk(el)]; }); // لا نفقد اللي اتكتب عند إعادة الرسم
}

/* ============ الأحداث ============ */
function loadPayments() { api("GET", "/api/payments").then(function (r) { S.payments = r.payments; return api("GET", "/api/subscription"); }).then(function (r) { var was = subActive(); S.sub = r.subscription; saveCache(); if (!was && subActive() && S.profile) return loadPlan(); }).catch(function () {}).then(render); }
function go(v) { S.view = v; S.sheet = null; render(); if (v === "sub") loadPayments(); window.scrollTo(0, 0); }
function curSub() { return S.sub || {}; }

document.addEventListener("input", function (e) {
  var el = e.target, p = el.dataset && el.dataset.b; if (!p || !S.ob) return;
  var v = el.value; if (el.dataset.t === "num") v = v === "" ? "" : +v;
  setPath(S.ob, p, v);
});
document.addEventListener("change", function (e) {
  var el = e.target, a = el.dataset && el.dataset.act;
  if (el.dataset && el.dataset.b && S.ob) { var v = el.value; if (el.dataset.t === "num") v = +v; setPath(S.ob, el.dataset.b, v); if (el.dataset.re) render(); return; }
  if (a === "authLang") { S.lang = el.value; LS.set("sm_lang", S.lang); render(); }
  if (a === "setLang" || a === "setTheme") {
    var body = a === "setLang" ? { language: el.value } : { theme: el.value };
    api("PATCH", "/api/me", body).then(function (r) { S.user = r.user; S.lang = r.user.language; S.theme = r.user.theme; LS.set("sm_lang", S.lang); LS.set("sm_theme", S.theme); saveCache(); render(); }).catch(fail);
  }
  if (el.id === "proof" && el.files[0]) { fileToDataUrl(el.files[0], 1600, 0.85).then(function (d) { S.proof = { data: d, name: el.files[0].name }; render(); }).catch(fail); }
  if (el.id === "avatarFile" && el.files[0]) {
    fileToDataUrl(el.files[0], 400, 0.85).then(function (d) { return api("PUT", "/api/me/avatar", { image: d }); }).then(function () { S.user.hasAvatar = true; S.avatarUrl = null; saveCache(); render(); loadAvatar(); toast(t("saved")); }).catch(fail);
  }
});
document.addEventListener("click", function (e) {
  var b = e.target.closest("[data-act]"); if (!b || b.tagName === "SELECT" || b.tagName === "FORM") return;
  var a = b.dataset.act, v = b.dataset.v, o = S.ob;
  if (a === "sheetBg") { if (e.target === b) { S.sheet = null; render(); } return; }
  switch (a) {
    case "authTab": S.authTab = v; render(); break;
    case "go": go(v); break;
    case "set": var val = v; if (b.dataset.t === "bool") val = v === "true"; setPath(o, b.dataset.p, val); render(); break;
    case "toggleDay": var d = +v, i = o.schoolDays.indexOf(d); if (i > -1) o.schoolDays.splice(i, 1); else o.schoolDays.push(d); render(); break;
    case "quickSubject": if (!o.subjects.some(function (s) { return s.name === v; })) { if (o.subjects.length === 1 && !o.subjects[0].name) o.subjects[0].name = v; else o.subjects.push({ name: v, backlog: 0, knowsHowToStudy: true }); } render(); break;
    case "addSubject": o.subjects.push({ name: "", backlog: 0, knowsHowToStudy: true }); render(); break;
    case "rmSubject": o.subjects.splice(+v, 1); render(); break;
    case "addLesson": o.lessons.push({ day: 0, from: "17:00", to: "19:00", arriveHome: "19:30" }); render(); break;
    case "rmLesson": o.lessons.splice(+v, 1); render(); break;
    case "addWindow": o.studyWindows.push({ from: "16:00", to: "20:00" }); render(); break;
    case "rmWindow": o.studyWindows.splice(+v, 1); render(); break;
    case "addExam": o.exams.push({ subject: o.subjects[0].name, date: "" }); render(); break;
    case "rmExam": o.exams.splice(+v, 1); render(); break;
    case "obBack": if (S.obStep > 0) { S.obStep--; render(); } else if (S.profile) { S.ob = null; render(); } break;
    case "obNext": var er = validateStep(S.obStep); if (er) return toast(er, true); if (S.obStep === 5) finishOb(); else { S.obStep++; render(); window.scrollTo(0, 0); } break;
    case "editProfile": S.ob = newOb(S.profile); S.obStep = 0; render(); break;
    case "regen": S.busy = true; render(); genPlan().then(function () { toast(t("plan_ready")); }).catch(fail).then(function () { S.busy = false; render(); }); break;
    case "dayNav": S.date = addDays(S.date, +v); render(); break;
    case "openDay": S.date = v; S.view = "today"; render(); window.scrollTo(0, 0); break;
    case "focusClose": S.focus = null; wlOff(); render(); break;
    case "focusToggle": var xf = TM[tmKey(S.focus.date, S.focus.id)]; if (xf) { if (xf.paused != null) { xf.end = Date.now() + xf.paused * 1000; xf.paused = null; } else { xf.paused = tmRemain(xf); xf.end = null; } tmSave(); } render(); break;
    case "focusRestart": var xs = TM[tmKey(S.focus.date, S.focus.id)]; if (xs) { if (xs.paused != null) xs.paused = xs.total; else xs.end = Date.now() + xs.total * 1000; tmSave(); } render(); break;
    case "focusDone": delete TM[tmKey(S.focus.date, S.focus.id)]; tmSave(); setDone(S.focus.date, S.focus.id, true); S.focus = null; wlOff(); toast(t("t_done_ok")); render(); break;
    case "focusCancel": delete TM[tmKey(S.focus.date, S.focus.id)]; tmSave(); S.focus = null; wlOff(); render(); break;
    case "weekNav": S.calDate = addDays(weekStartOf(S.calDate || ymd()), 7 * (+v)); render(); break;
    case "calDay": S.calDate = v; render(); break;
    case "timer": var tkx = findTask(b.dataset.date, +b.dataset.id); S.tsel = { date: b.dataset.date, id: +b.dataset.id, title: tkx ? tkx.title : "" }; if (TM[tmKey(S.tsel.date, S.tsel.id)]) { S.focus = S.tsel; wlOn(); } else S.sheet = "timer"; render(); break;
    case "tPreset": case "tCustom": var mins = a === "tPreset" ? +v : Math.round(+((document.getElementById("tmin") || {}).value)); if (!(mins >= 1 && mins <= 600)) { toast(t("t_bad"), true); break; } tmStart(S.tsel, mins * 60); S.sheet = null; S.focus = S.tsel; wlOn(); render(); break;
    case "tPause": var xp = TM[tmKey(S.tsel.date, S.tsel.id)]; if (xp && xp.paused == null) { xp.paused = tmRemain(xp); xp.end = null; tmSave(); } render(); break;
    case "tResume": var xr = TM[tmKey(S.tsel.date, S.tsel.id)]; if (xr && xr.paused != null) { xr.end = Date.now() + xr.paused * 1000; xr.paused = null; tmSave(); } render(); break;
    case "tStop": delete TM[tmKey(S.tsel.date, S.tsel.id)]; tmSave(); S.sheet = null; render(); break;
    case "tMark": setDone(S.tdone.date, S.tdone.id, true); S.sheet = null; render(); break;
    case "tMore": tmStart(S.tdone, 600); S.sheet = null; S.focus = S.tdone; wlOn(); render(); break;
    case "chatQ": chatSend(t(v), false); break;
    case "chatClear": CHAT = []; chatSave(); render(); break;
    case "toggle":
      var day = S.plan.days.filter(function (x) { return x.date === b.dataset.date; })[0], tk = day && day.tasks.filter(function (x) { return x.id === +b.dataset.id; })[0];
      if (!tk) return; tk.done = !tk.done; saveCache(); queue.push({ date: day.date, id: tk.id, done: tk.done }); LS.set("sm_queue", queue); flushQueue(); render(); break;
    case "selPlan": S.selPlan = v; render(); break;
    case "buyPlan": S.selPlan = v; render(); setTimeout(function () { var f = document.getElementById("payform"); if (f && f.scrollIntoView) f.scrollIntoView({ behavior: "smooth", block: "start" }); }, 30); break;
    case "copyNum": (navigator.clipboard ? navigator.clipboard.writeText(S.cfg.vodafoneCash) : Promise.reject()).then(function () { toast(t("copied")); }, function () { toast(S.cfg.vodafoneCash); }); break;
    case "rmAvatar": api("DELETE", "/api/me/avatar").then(function () { S.user.hasAvatar = false; S.avatarUrl = null; saveCache(); render(); }).catch(fail); break;
    case "sheet": S.sheet = v; render(); if (v === "support") api("GET", "/api/support").then(function (r) { S.support = r.messages; S.cfg.whatsappLink = r.whatsappLink || S.cfg.whatsappLink; render(); }).catch(function () {}); break;
    case "closeSheet": S.sheet = null; render(); break;
    case "logout": logout(false); break;
  }
});
document.addEventListener("submit", function (e) {
  var f = e.target.closest("[data-form]"); if (!f) return; e.preventDefault();
  var k = f.dataset.form, d = {}; new FormData(f).forEach(function (v, n) { d[n] = v; });
  if (k === "chat") { f.elements.q.value = ""; chatSend(d.q, true); return; }
  if (k === "auth") {
    var reg = S.authTab === "register", body = { email: d.email, password: d.password, deviceId: DEVICE, language: S.lang === "eg" ? "ar-EG" : S.lang };
    if (reg) { body.name = d.name; body.acceptTerms = !!d.terms; }
    body.language = S.lang === "eg" ? "ar-EG" : S.lang;
    api("POST", reg ? "/api/auth/register" : "/api/auth/login", body).then(function (r) { setSession(r); S.pwAsked = false; S.lang = S.lang === "ar-EG" ? "eg" : S.lang; S.view = "today"; S.profile = null; S.plan = null; S.ob = null; S.loading = true; render(); return loadAll(); }).catch(fail).then(function () { S.loading = false; S.lang = langKey(S.user ? S.user.language : S.lang); render(); loadAvatar(); });
  } else if (k === "name") {
    api("PATCH", "/api/me", { name: d.name }).then(function (r) { S.user = r.user; saveCache(); render(); toast(t("saved")); }).catch(fail);
  } else if (k === "email") {
    api("POST", "/api/me/email", d).then(function (r) { S.user = r.user; S.sheet = null; saveCache(); render(); toast(t("saved")); }).catch(fail);
  } else if (k === "pw") {
    api("POST", "/api/me/password", d).then(function () { if (S.user) S.user.mustChangePassword = false; saveCache(); S.sheet = null; render(); toast(t("saved")); }).catch(fail);
  } else if (k === "delete") {
    api("DELETE", "/api/me", { password: d.password }).then(function () { S.sheet = null; logout(true); }).catch(fail);
  } else if (k === "support") {
    api("POST", "/api/support", d).then(function (r) { toast(t("support_sent")); return api("GET", "/api/support"); }).then(function (r) { S.support = r.messages; render(); }).catch(fail);
  } else if (k === "pay") {
    if (!/^01[0125]\d{8}$/.test(d.phone)) return toast(t("bad_phone"), true);
    if (!S.proof) return toast(t("pick_image"), true);
    S.busy = true; render();
    api("POST", "/api/payments", { planCode: S.selPlan, senderPhone: d.phone, image: S.proof.data }).then(function () { S.proof = null; toast(t("pay_sent")); loadPayments(); }).catch(fail).then(function () { S.busy = false; render(); });
  }
});
function langKey(l) { return l === "ar-EG" ? "eg" : l; }
// اللغة في الحساب: ar / ar-EG / en  ↔  في الواجهة: ar / eg / en
var _api = api;
api = function (m, u, b, o) {
  if (b && (u === "/api/me" && m === "PATCH") && b.language) b = Object.assign({}, b, { language: b.language === "eg" ? "ar-EG" : b.language });
  return _api(m, u, b, o).then(function (r) { if (r && r.user) r.user.language = langKey(r.user.language); if (r && r.token && r.user) r.user.language = langKey(r.user.language); return r; });
};

window.addEventListener("online", function () { S.offline = false; render(); flushQueue(); });
window.addEventListener("offline", function () { S.offline = true; render(); });
document.addEventListener("visibilitychange", function () { if (document.visibilityState === "visible" && S.token && !S.ob) loadAll().then(render); });

/* ============ التشغيل ============ */
if ("serviceWorker" in navigator) navigator.serviceWorker.register("/sw.js").catch(function () {});
setInterval(tmTick, 1000);
document.addEventListener("visibilitychange", function () { if (document.visibilityState === "visible") tmTick(); });
S.lang = langKey(S.lang);
if (S.user) S.user.language = langKey(S.user.language);
if (S.token && !S.profile) S.loading = true;
render();
api("GET", "/api/config").then(function (c) { S.cfg = c; LS.set("sm_cfg", c); }).catch(function () {});
if (S.token) loadAll().then(function () { S.loading = false; S.lang = langKey(S.user ? S.user.language : S.lang); render(); loadAvatar(); });
})();
