import { PlanDay, PlanTask, StudentProfile, StudyPlan } from "./types";

const SESSION_MIN = 25, GAP_MIN = 10, PLAN_DAYS = 30, DAY_MS = 864e5;
const toMinutes = (hhmm: string) => { const [h, m] = hhmm.split(":").map(Number); return h * 60 + m; };
export const sessionsPerDay = (p: StudentProfile) => Math.max(1, Math.min(8, Math.floor((p.freeHours * 60) / (SESSION_MIN + GAP_MIN))));

function windowStart(plan: StudyPlan, p: StudentProfile, dayIndex: number) {
  const weekday = new Date(plan.startDate + dayIndex * DAY_MS).getDay();
  return p.lessonDays.includes(weekday) ? toMinutes(p.lessonTo) + 30 : toMinutes(p.wake) + 90;
}

/** يعيد حساب أوقات جلسات يوم واحد بعد أي تغيير. */
export function layoutDay(plan: StudyPlan, p: StudentProfile, dayIndex: number) {
  const start = windowStart(plan, p, dayIndex);
  plan.days[dayIndex].tasks.forEach((t, i) => { t.startMinute = start + i * (SESSION_MIN + GAP_MIN); });
}

/** يولّد خطة 30 يومًا: الدروس المتراكمة أولًا (الأكبر تراكمًا أولًا مع تبديل المواد)، ثم المراجعة. */
export function generatePlan(p: StudentProfile): StudyPlan {
  const start = new Date(); start.setHours(0, 0, 0, 0);
  const pool = p.subjects.map((s) => ({ name: s.name, remaining: s.backlog, assigned: 0, lastUsed: 0 }));
  const perDay = sessionsPerDay(p);
  let order = 0, reviewCursor = 0, nextId = 1;
  const days: PlanDay[] = [];

  for (let i = 0; i < PLAN_DAYS; i++) {
    const weekday = new Date(start.getTime() + i * DAY_MS).getDay();
    const day: PlanDay = { isRest: weekday === p.restDay, tasks: [] };
    let previous = "";
    for (let k = 0; !day.isRest && k < perDay; k++) {
      const candidates = pool.filter((s) => s.remaining > 0).sort((a, b) => b.remaining - a.remaining || a.lastUsed - b.lastUsed);
      let subject = candidates[0], kind: PlanTask["kind"] = "lesson";
      if (subject && subject.name === previous && candidates.length > 1) subject = candidates[1];
      if (subject) { subject.remaining--; subject.assigned++; }
      else { subject = pool[reviewCursor++ % pool.length]; kind = "review"; }
      subject.lastUsed = ++order; previous = subject.name;
      day.tasks.push({ id: nextId++, subject: subject.name, kind,
        title: kind === "lesson" ? `${subject.name} · درس ${subject.assigned}` : `${subject.name} · مراجعة`,
        startMinute: 0, minutes: SESSION_MIN, done: false });
    }
    days.push(day);
  }
  const plan: StudyPlan = { startDate: start.getTime(), days };
  days.forEach((_, i) => layoutDay(plan, p, i));
  return plan;
}

/** يوزّع الجلسات غير المنجزة ليوم فائت على أقرب الأيام التي فيها مساحة. يرجع عدد الجلسات المنقولة. */
export function redistributeMissed(plan: StudyPlan, p: StudentProfile, missedDay: number, today: number): number {
  const from = missedDay < today ? today : missedDay + 1;
  const missed = plan.days[missedDay].tasks.filter((t) => !t.done);
  if (!missed.length || from >= PLAN_DAYS) return 0;
  plan.days[missedDay].tasks = plan.days[missedDay].tasks.filter((t) => t.done);
  const capacity = sessionsPerDay(p);
  for (const task of missed) {
    let target = -1, lightest = Infinity;
    for (let d = from; d < PLAN_DAYS; d++) {
      const day = plan.days[d];
      if (day.isRest) continue;
      if (day.tasks.length < capacity) { target = d; break; }
      if (day.tasks.length < lightest) { lightest = day.tasks.length; target = d; }
    }
    plan.days[target < 0 ? from : target].tasks.push(task);
  }
  for (let d = missedDay; d < PLAN_DAYS; d++) layoutDay(plan, p, d);
  return missed.length;
}

export function moveTask(plan: StudyPlan, p: StudentProfile, taskId: number, fromDay: number, toDay: number) {
  if (fromDay === toDay) return;
  const index = plan.days[fromDay].tasks.findIndex((t) => t.id === taskId);
  if (index < 0) return;
  const [task] = plan.days[fromDay].tasks.splice(index, 1);
  plan.days[toDay].tasks.push(task);
  layoutDay(plan, p, fromDay); layoutDay(plan, p, toDay);
}
