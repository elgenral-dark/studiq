import { bad } from "./util.js";

const HHMM = /^([01]\d|2[0-3]):[0-5]\d$/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;
export const toMin = (s) => { const [h, m] = s.split(":").map(Number); return h * 60 + m; };

const int = (v, lo, hi, f) => { const n = Number(v); if (!Number.isInteger(n) || n < lo || n > hi) throw bad("BAD_FIELD", `قيمة غير صحيحة: ${f}`, { field: f }); return n; };
const str = (v, min, max, f) => { const s = String(v ?? "").trim(); if (s.length < min || s.length > max) throw bad("BAD_FIELD", `قيمة غير صحيحة: ${f}`, { field: f }); return s; };
const time = (v, f) => { if (!HHMM.test(String(v))) throw bad("BAD_FIELD", `الوقت لازم يبقى HH:MM — ${f}`, { field: f }); return String(v); };
const days = (v, f) => { if (!Array.isArray(v)) throw bad("BAD_FIELD", `قيمة غير صحيحة: ${f}`, { field: f }); return [...new Set(v.map((d) => int(d, 0, 6, f)))]; };

/** يتحقق من بيانات الطالب ويرجّعها منظفة. (0 = الأحد ... 6 = السبت) */
export function validateProfile(r) {
  if (!r || typeof r !== "object") throw bad("BAD_PROFILE", "بيانات الطالب مطلوبة.");
  const attends = ["school", "university", "none"].includes(r.attends) ? r.attends : (() => { throw bad("BAD_FIELD", "attends لازم school أو university أو none", { field: "attends" }); })();
  const p = {
    grade: str(r.grade, 1, 60, "grade"),
    attends,
    schoolDays: r.schoolDays === undefined ? [0, 1, 2, 3, 4] : days(r.schoolDays, "schoolDays"),
    wake: time(r.wake, "wake"),
    sleep: time(r.sleep, "sleep"),
    studyHoursPerDay: (() => { const n = Number(r.studyHoursPerDay); if (!(n >= 0.5 && n <= 12)) throw bad("BAD_FIELD", "ساعات المذاكرة بين 0.5 و12", { field: "studyHoursPerDay" }); return n; })(),
    backlogDeadlineDays: int(r.backlogDeadlineDays ?? 30, 1, 365, "backlogDeadlineDays"),
    learningStyle: ["memorize", "understand", "both"].includes(r.learningStyle) ? r.learningStyle : (() => { throw bad("BAD_FIELD", "learningStyle لازم memorize أو understand أو both", { field: "learningStyle" }); })(),
    restDay: int(r.restDay ?? -1, -1, 6, "restDay"),
    goal: String(r.goal ?? "").trim().slice(0, 200),
    hasExams: !!r.hasExams,
  };
  if (attends !== "none") {
    p.leaveHome = time(r.leaveHome, "leaveHome");
    p.returnHome = time(r.returnHome, "returnHome");
    if (toMin(p.leaveHome) >= toMin(p.returnHome)) throw bad("BAD_FIELD", "ساعة الرجوع لازم تبقى بعد ساعة الذهاب.", { field: "returnHome" });
  }
  if (!Array.isArray(r.subjects) || r.subjects.length < 1 || r.subjects.length > 15) throw bad("BAD_FIELD", "لازم تضيف من 1 إلى 15 مادة.", { field: "subjects" });
  const names = new Set();
  p.subjects = r.subjects.map((s) => {
    const name = str(s?.name, 1, 40, "subjects.name");
    if (names.has(name)) throw bad("BAD_FIELD", `المادة مكررة: ${name}`, { field: "subjects" });
    names.add(name);
    return { name, backlog: int(s.backlog ?? 0, 0, 500, "subjects.backlog"), knowsHowToStudy: s.knowsHowToStudy !== false };
  });
  const lessons = r.lessons ?? [];
  if (!Array.isArray(lessons) || lessons.length > 30) throw bad("BAD_FIELD", "مواعيد الدروس غير صحيحة.", { field: "lessons" });
  p.lessons = lessons.map((l) => {
    const o = { day: int(l.day, 0, 6, "lessons.day"), from: time(l.from, "lessons.from"), to: time(l.to, "lessons.to") };
    o.arriveHome = l.arriveHome ? time(l.arriveHome, "lessons.arriveHome") : o.to;
    if (toMin(o.from) >= toMin(o.to) || toMin(o.arriveHome) < toMin(o.to)) throw bad("BAD_FIELD", "أوقات الدرس غير منطقية.", { field: "lessons" });
    if (l.subject) o.subject = str(l.subject, 1, 40, "lessons.subject");
    return o;
  });
  const sw = r.studyWindows ?? [];
  if (!Array.isArray(sw) || sw.length > 6) throw bad("BAD_FIELD", "مواعيد المذاكرة غير صحيحة.", { field: "studyWindows" });
  p.studyWindows = sw.map((w) => {
    const o = { from: time(w.from, "studyWindows.from"), to: time(w.to, "studyWindows.to") };
    if (toMin(o.from) >= toMin(o.to)) throw bad("BAD_FIELD", "ميعاد المذاكرة: البداية لازم قبل النهاية.", { field: "studyWindows" });
    return o;
  });
  const ex = r.exams ?? [];
  if (!Array.isArray(ex) || ex.length > 20) throw bad("BAD_FIELD", "الامتحانات غير صحيحة.", { field: "exams" });
  p.exams = p.hasExams ? ex.map((e) => {
    const subject = str(e.subject, 1, 40, "exams.subject");
    if (!DATE.test(String(e.date)) || isNaN(Date.parse(e.date))) throw bad("BAD_FIELD", "تاريخ الامتحان لازم YYYY-MM-DD", { field: "exams.date" });
    return { subject, date: e.date };
  }) : [];
  if (p.hasExams && !p.exams.length) throw bad("BAD_FIELD", "اكتب مواعيد الامتحانات أو اختار إن مفيش امتحانات.", { field: "exams" });
  let sleepH = (toMin(p.wake) - toMin(p.sleep) + 1440) % 1440 / 60;
  if (sleepH < 4) throw bad("BAD_FIELD", "ساعات النوم أقل من 4. راجع وقت النوم والصحيان.", { field: "sleep" });
  return p;
}
