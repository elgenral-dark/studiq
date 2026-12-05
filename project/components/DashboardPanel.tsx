"use client";
import { Target, CheckCircle2, Clock } from "lucide-react";
import { backlog, monthDays, planStats, studyGoal, todayIndex, weekFocus } from "@/data/mock";
import { useStudyTasks } from "@/hooks/useStudyTasks";
import TaskCard from "./TaskCard";

function ProgressRing({ value }: { value: number }) {
  const r = 34, c = 2 * Math.PI * r;
  return (
    <svg className="h-16 w-16 shrink-0" viewBox="0 0 88 88" role="img" aria-label={`إنجاز ${value}%`}>
      <circle cx="44" cy="44" r={r} fill="none" stroke="#DCDCDE" strokeWidth="8" />
      <circle cx="44" cy="44" r={r} fill="none" stroke="#0A0A0A" strokeWidth="8" strokeLinecap="round"
        strokeDasharray={c} strokeDashoffset={c * (1 - value / 100)} transform="rotate(-90 44 44)" />
      <text x="44" y="50" textAnchor="middle" fill="#0A0A0A" fontSize="18" fontWeight="700">{value}%</text>
    </svg>
  );
}

const tabLabels = { today: "اليوم", tomorrow: "غدًا" } as const;

export default function DashboardPanel() {
  const { tasks, tab, setTab, toggleDone, toggleTimer, moveToOtherDay } = useStudyTasks();
  const maxHours = Math.max(...weekFocus.map((d) => d.hours));
  return (
    <aside className="h-full space-y-4 overflow-y-auto border-r border-line bg-[#EFEFF0] p-5">
      <div className="flex items-center justify-between">
        <h1 className="text-[22px] font-semibold">خطتي</h1>
        <span className="rounded-full border border-ink/25 px-2.5 py-0.5 font-mono text-xs">اليوم {planStats.currentDay} من 30</span>
      </div>
      <div className="flex items-center gap-3.5 rounded-2xl bg-panel p-3.5">
        <ProgressRing value={planStats.progress} />
        <div><div className="flex items-center gap-1.5 text-xs text-mist"><Target size={14} /> الهدف الحالي</div>
          <p className="text-sm font-medium leading-7">{studyGoal}</p></div>
      </div>
      <div className="grid grid-cols-2 border-b border-line">
        {(["today", "tomorrow"] as const).map((key) => (
          <button key={key} onClick={() => setTab(key)}
            className={`-mb-px border-b-2 py-2.5 text-sm ${tab === key ? "border-ink text-ink" : "border-transparent text-mist"}`}>{tabLabels[key]}</button>
        ))}
      </div>
      <div className="space-y-2">
        {tasks.length === 0 && <p className="py-6 text-center font-mono text-[13px] text-mist">لا توجد مهام هنا.</p>}
        {tasks.map((t) => (
          <TaskCard key={t.id} task={t} tab={tab} onToggleDone={() => toggleDone(t.id)} onToggleTimer={() => toggleTimer(t.id)} onMove={() => moveToOtherDay(t.id)} />
        ))}
      </div>
      <div className="grid grid-cols-2 gap-3 font-mono text-xs">
        <div className="rounded-2xl bg-panel p-3"><CheckCircle2 size={16} />
          <b className="mt-2 block text-lg">{planStats.sessionsDone}/{planStats.sessionsTotal}</b>جلسة مكتملة</div>
        <div className="rounded-2xl bg-panel p-3"><Clock size={16} />
          <b className="mt-2 block text-lg">{planStats.hours}</b>ساعة مذاكرة</div>
      </div>
      <section>
        <h2 className="mb-2 font-mono text-[13px] font-medium">الأسبوع {planStats.currentWeek}: التركيز</h2>
        <div className="flex h-24 items-end gap-2">
          {weekFocus.map((d, i) => (
            <div key={d.day} className="flex flex-1 flex-col items-center gap-1 text-[11px] text-mist">
              <div className={`w-full rounded-md ${i === todayIndex ? "bg-brand" : "bg-brand/20"}`} style={{ height: `${(d.hours / maxHours) * 64}px` }} />{d.day}
            </div>))}
        </div>
        <p className="mt-3 text-xs text-mist">المتراكم: {backlog.map((b) => `${b.subject} ${b.lessons}`).join(" • ")} دروس</p>
      </section>
      <section>
        <h2 className="mb-2 font-mono text-[13px] font-medium">جدول الشهر</h2>
        <div className="grid grid-cols-10 gap-1.5">
          {monthDays.map((d, i) => (
            <div key={i} title={`اليوم ${i + 1}`} className={`grid aspect-square place-items-center rounded-md text-[10px] ${d === "done" ? "bg-brand/10 text-brand" : d === "today" ? "bg-brand font-bold text-white" : "bg-panel text-mist"}`}>{i + 1}</div>))}
        </div>
      </section>
    </aside>
  );
}
