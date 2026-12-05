export type Role = "user" | "ai";
export interface Message { id: string; role: Role; text: string; time: string }
export interface Conversation { id: string; title: string; updatedAt: string; messages: Message[] }
export type Subject = "physics" | "math" | "chemistry" | "english";
export type DayTab = "today" | "tomorrow";
export interface StudyTask { id: string; title: string; time: string; minutes: number; subject: Subject; done: boolean; secondsLeft: number; running: boolean }
export type DayState = "done" | "today" | "upcoming";

export interface StudentProfile {
  subjects: { name: string; backlog: number }[];
  lessonDays: number[]; lessonFrom: string; lessonTo: string; // 0 = الأحد
  wake: string; sleep: string; freeHours: number; restDay: number; goal: string;
}
export interface PlanTask { id: number; subject: string; kind: "lesson" | "review"; title: string; startMinute: number; minutes: number; done: boolean }
export interface PlanDay { isRest: boolean; tasks: PlanTask[] }
export interface StudyPlan { startDate: number; days: PlanDay[] }
