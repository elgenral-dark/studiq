import { toMin } from "./profile.js";
import { methodsFor } from "./methods.js";

const SESSION = 30, GAP = 10, DAY = 864e5;
const TRAVEL_BEFORE = 15, HOME_REST = 30;
const addDays = (iso, n) => new Date(Date.parse(iso + "T00:00:00Z") + n * DAY).toISOString().slice(0, 10);
const weekday = (iso) => new Date(iso + "T00:00:00Z").getUTCDay();
const diffDays = (a, b) => Math.round((Date.parse(b + "T00:00:00Z") - Date.parse(a + "T00:00:00Z")) / DAY);

function subtract(free, busy) {
  let out = free;
  for (const [bs, be] of busy) {
    out = out.flatMap(([s, e]) => (be <= s || bs >= e ? [[s, e]] : [[s, Math.max(s, bs)], [Math.min(e, be), e]].filter(([x, y]) => y > x)));
  }
  return out;
}
function intersect(a, b) {
  const out = [];
  for (const [s1, e1] of a) for (const [s2, e2] of b) { const s = Math.max(s1, s2), e = Math.min(e1, e2); if (e > s) out.push([s, e]); }
  return out.sort((x, y) => x[0] - y[0]);
}

/** الفترات الفاضية للمذاكرة في يوم معيّن (بالدقائق). */
export function freeWindows(p, wd) {
  const wake = toMin(p.wake), sleep = toMin(p.sleep);
  const end = sleep > wake ? sleep : 1440;
  let free = [[wake + 60, end - 60]];
  const busy = [];
  if (p.attends !== "none" && p.schoolDays.includes(wd)) busy.push([toMin(p.leaveHome), toMin(p.returnHome) + HOME_REST]);
  for (const l of p.lessons) if (l.day === wd) busy.push([toMin(l.from) - TRAVEL_BEFORE, toMin(l.arriveHome) + HOME_REST]);
  free = subtract(free, busy);
  if (p.studyWindows.length) free = intersect(free, p.studyWindows.map((w) => [toMin(w.from), toMin(w.to)]));
  return free.filter(([s, e]) => e - s >= SESSION);
}

function slotsFor(p, wd) {
  const max = Math.max(1, Math.floor((p.studyHoursPerDay * 60) / SESSION));
  const out = [];
  for (const [s, e] of freeWindows(p, wd)) for (let t = s; t + SESSION <= e && out.length < max; t += SESSION + GAP) out.push(t);
  return out;
}

/**
 * يولّد خطة مذاكرة.
 * opts.startDate (YYYY-MM-DD) و opts.doneBySubject لخصم الدروس المنجزة عند إعادة التوليد.
 */
export function generatePlan(p, opts = {}) {
  const startDate = opts.startDate || new Date().toISOString().slice(0, 10);
  const done = opts.doneBySubject || {};
  const pool = p.subjects.map((s) => ({ name: s.name, total: s.backlog, remaining: Math.max(0, s.backlog - (done[s.name] || 0)), assigned: done[s.name] || 0, last: 0 }));
  const totalBacklog = pool.reduce((a, s) => a + s.remaining, 0);
  const lastExam = p.exams.reduce((m, e) => (e.date > m ? e.date : m), startDate);
  const horizon = Math.min(180, Math.max(30, p.backlogDeadlineDays, diffDays(startDate, lastExam) + 1));
  const exams = p.exams.filter((e) => e.date >= startDate);
  const days = [];
  let id = 1, order = 0, reviewCursor = 0, lastLessonIdx = -1, daysWithSlots = 0, slotsInDeadline = 0;

  for (let i = 0; i < horizon; i++) {
    const date = addDays(startDate, i), wd = weekday(date);
    const day = { date, isRest: wd === p.restDay, isExam: exams.filter((e) => e.date === date).map((e) => e.subject), tasks: [] };
    const slots = day.isRest ? [] : slotsFor(p, wd);
    if (slots.length) daysWithSlots++;
    if (i < p.backlogDeadlineDays) slotsInDeadline += slots.length;
    const soon = exams.filter((e) => { const d = diffDays(date, e.date); return d >= 1 && d <= 5; }).map((e) => e.subject);
    let prev = "";
    slots.forEach((startMinute, k) => {
      let subject, kind = "lesson";
      const examSub = soon.length && k % 5 < 2 ? pool.find((s) => s.name === soon[(k + i) % soon.length]) : null;
      if (examSub) { subject = examSub; kind = "exam"; }
      else {
        const c = pool.filter((s) => s.remaining > 0).sort((a, b) => b.remaining - a.remaining || a.last - b.last);
        subject = c[0];
        if (subject && subject.name === prev && c.length > 1) subject = c[1];
        if (subject) { subject.remaining--; subject.assigned++; lastLessonIdx = i; }
        else { subject = pool[reviewCursor++ % pool.length]; kind = "review"; }
      }
      subject.last = ++order; prev = subject.name;
      const sInfo = p.subjects.find((s) => s.name === subject.name);
      day.tasks.push({
        id: id++, subject: subject.name, kind, startMinute, minutes: SESSION, done: false,
        title: kind === "lesson" ? `${subject.name} · درس ${subject.assigned}` : kind === "exam" ? `${subject.name} · مراجعة للامتحان` : `${subject.name} · مراجعة`,
        needsMethod: kind === "lesson" && sInfo && !sInfo.knowsHowToStudy,
      });
    });
    days.push(day);
  }

  const remainingLessons = pool.reduce((a, s) => a + s.remaining, 0);
  const warnings = [];
  const deadline = addDays(startDate, p.backlogDeadlineDays - 1);
  const finishDate = totalBacklog === 0 ? startDate : lastLessonIdx >= 0 && remainingLessons === 0 ? addDays(startDate, lastLessonIdx) : null;
  const perDayNow = daysWithSlots ? slotsInDeadline / Math.min(p.backlogDeadlineDays, horizon) : 0;
  const neededPerDay = Math.ceil(totalBacklog / p.backlogDeadlineDays);
  let feasible = true;
  if (!daysWithSlots) { feasible = false; warnings.push("مفيش وقت فاضي للمذاكرة بالمواعيد دي. وسّع مواعيد المذاكرة أو قلل الدروس."); }
  else if (remainingLessons > 0) {
    feasible = false;
    warnings.push(`التراكم مش هيخلص في خلال ${horizon} يوم بالساعات الحالية. زوّد ساعات المذاكرة أو المدة.`);
  } else if (finishDate > deadline) {
    feasible = false;
    const extraDays = diffDays(deadline, finishDate);
    warnings.push(`التراكم هيخلص يوم ${finishDate} أي بعد المدة اللي حددتها بـ ${extraDays} يوم. زوّد ساعات المذاكرة أو المدة لحد ${neededPerDay} دروس/يوم.`);
  }
  for (const e of exams) if (diffDays(startDate, e.date) < 3) warnings.push(`امتحان ${e.subject} قريب جدًا (${e.date}). ركّز على المراجعة.`);

  const methods = {};
  for (const s of p.subjects) if (!s.knowsHowToStudy) methods[s.name] = methodsFor(p.learningStyle, s.name);
  return {
    startDate, generatedAt: new Date().toISOString(), days,
    summary: { totalBacklog, neededPerDay, capacityPerDay: Math.round(perDayNow * 10) / 10, deadline, finishDate, feasible, warnings, sessionMinutes: SESSION },
    methods,
  };
}

/** عدد الدروس المنجزة لكل مادة في خطة قديمة. */
export function doneLessons(plan) {
  const out = {};
  for (const d of plan?.days || []) for (const t of d.tasks) if (t.kind === "lesson" && t.done) out[t.subject] = (out[t.subject] || 0) + 1;
  return out;
}
