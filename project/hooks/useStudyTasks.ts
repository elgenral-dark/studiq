"use client";
import { useEffect, useState } from "react";
import { DayTab, StudyTask } from "@/lib/types";
import { initialTasks } from "@/data/mock";

export function useStudyTasks() {
  const [tasks, setTasks] = useState<Record<DayTab, StudyTask[]>>(initialTasks);
  const [tab, setTab] = useState<DayTab>("today");
  const updateTask = (id: string, change: (t: StudyTask) => StudyTask) =>
    setTasks((all) => ({ ...all, [tab]: all[tab].map((t) => (t.id === id ? change(t) : t)) }));

  const toggleDone = (id: string) => updateTask(id, (t) => ({ ...t, done: !t.done, running: false }));
  const toggleTimer = (id: string) => updateTask(id, (t) => ({ ...t, running: !t.running }));
  const moveToOtherDay = (id: string) =>
    setTasks((all) => {
      const other: DayTab = tab === "today" ? "tomorrow" : "today";
      const moved = all[tab].find((t) => t.id === id);
      if (!moved) return all;
      return { ...all, [tab]: all[tab].filter((t) => t.id !== id), [other]: [...all[other], { ...moved, running: false }] };
    });

  const hasRunning = tasks[tab].some((t) => t.running);
  useEffect(() => {
    if (!hasRunning) return;
    const timer = setInterval(() => {
      setTasks((all) => ({
        ...all,
        [tab]: all[tab].map((t) => {
          if (!t.running) return t;
          const left = t.secondsLeft - 1;
          return left <= 0 ? { ...t, running: false, done: true, secondsLeft: t.minutes * 60 } : { ...t, secondsLeft: left };
        }),
      }));
    }, 1000);
    return () => clearInterval(timer);
  }, [tab, hasRunning]);

  return { tasks: tasks[tab], tab, setTab, toggleDone, toggleTimer, moveToOtherDay };
}
