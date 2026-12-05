import { Atom, BookOpen, Check, FlaskConical, Play, Sigma } from "lucide-react";
import { DayTab, StudyTask, Subject } from "@/lib/types";

const subjectIcons: Record<Subject, typeof Atom> = { physics: Atom, math: Sigma, chemistry: FlaskConical, english: BookOpen };
const formatTime = (s: number) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

interface Props { task: StudyTask; tab: DayTab; onToggleDone: () => void; onToggleTimer: () => void; onMove: () => void }

export default function TaskCard({ task, tab, onToggleDone, onToggleTimer, onMove }: Props) {
  const Icon = subjectIcons[task.subject];
  return (
    <div className="flex items-center gap-3 rounded-2xl bg-panel p-3">
      <div className="grid h-[34px] w-[34px] shrink-0 place-items-center rounded-[10px] bg-panel2"><Icon size={18} /></div>
      <div className="min-w-0 flex-1 font-mono">
        <b className={`block text-[13px] font-medium leading-6 ${task.done ? "text-mist line-through" : ""}`}>{task.title}</b>
        <small className="text-[11px] text-mist">{task.time} · <button onClick={onMove} className="underline hover:text-ink">{tab === "today" ? "رحّل لغدًا" : "رجّع لليوم"}</button></small>
      </div>
      {!task.done && (
        <button onClick={onToggleTimer} aria-label="تشغيل المؤقت" dir="ltr"
          className={`flex shrink-0 items-center gap-1 rounded-full border border-ink px-2 py-0.5 font-mono text-xs font-medium ${task.running ? "bg-ink text-white" : ""}`}>
          <Play size={10} fill="currentColor" />{formatTime(task.secondsLeft)}
        </button>
      )}
      <button onClick={onToggleDone} aria-label="تمت"
        className={`grid h-[22px] w-[22px] shrink-0 place-items-center rounded-[7px] border-[1.5px] border-ink ${task.done ? "bg-ink text-white" : ""}`}>
        {task.done && <Check size={13} />}
      </button>
    </div>
  );
}
