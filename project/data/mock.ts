import { Conversation, StudyTask, DayState, DayTab, Subject } from "@/lib/types";

export const studyGoal = "اجتياز اختبارات منتصف الفصل بمعدل 90% أو أعلى";
export const planStats = { progress: 38, sessionsDone: 14, sessionsTotal: 36, hours: 21.5, currentDay: 12, currentWeek: 2 };

const task = (id: string, title: string, time: string, minutes: number, subject: Subject, done = false): StudyTask =>
  ({ id, title, time, minutes, subject, done, secondsLeft: minutes * 60, running: false });

export const initialTasks: Record<DayTab, StudyTask[]> = {
  today: [
    task("t1", "قوانين نيوتن · فيزياء", "4:00 م", 25, "physics", true),
    task("t2", "20 مسألة تفاضل · رياضيات", "6:00 م", 25, "math"),
    task("t3", "الجدول الدوري · كيمياء", "8:30 م", 25, "chemistry"),
    task("t4", "مفردات الوحدة 5 · إنجليزي", "9:30 م", 15, "english"),
  ],
  tomorrow: [
    task("t5", "قانون الحركة الثالث · فيزياء", "4:00 م", 25, "physics"),
    task("t6", "مراجعة التكامل · رياضيات", "6:00 م", 25, "math"),
    task("t7", "كتابة فقرة · إنجليزي", "9:30 م", 15, "english"),
  ],
};

export const weekFocus = [
  { day: "سبت", hours: 3 }, { day: "أحد", hours: 2.5 }, { day: "اثنين", hours: 3 },
  { day: "ثلاثاء", hours: 2 }, { day: "أربعاء", hours: 3.5 }, { day: "خميس", hours: 2 }, { day: "جمعة", hours: 1 },
];
export const todayIndex = 4;

export const monthDays: DayState[] = Array.from({ length: 30 }, (_, i) =>
  i + 1 < planStats.currentDay ? "done" : i + 1 === planStats.currentDay ? "today" : "upcoming");

export const backlog = [
  { subject: "فيزياء", lessons: 7 }, { subject: "رياضيات", lessons: 9 },
  { subject: "كيمياء", lessons: 5 }, { subject: "إنجليزي", lessons: 3 },
];

export const quickActions = ["عدّل جدول اليوم", "ركّز على الفيزياء", "لخّص أسبوعي", "ذكّرني بموعد المراجعة"];

export const aiReplies: Record<string, string> = {
  "عدّل جدول اليوم": "نقلت حل مسائل التفاضل إلى 5:30 م لأنه أثقل مهمة، وأبقيت الكيمياء بعد العشاء. هل يناسبك هذا الترتيب؟",
  "ركّز على الفيزياء": "عندك 7 دروس متراكمة في الفيزياء. اقترحت جلستين إضافيتين هذا الأسبوع (الخميس والجمعة) بمدة 45 دقيقة لكل منهما.",
  "لخّص أسبوعي": "أنجزت 14 من 36 جلسة، وبقي لك هذا الأسبوع 11 ساعة تقريبًا. أقوى يوم كان الأربعاء، وأقلها نشاطًا الثلاثاء.",
  "ذكّرني بموعد المراجعة": "ضبطت تذكيرًا للمراجعة الأسبوعية يوم الجمعة 7:00 م، قبل نومك بساعتين ونصف.",
};
export const fallbackReply = "فهمت. سأعدّل الخطة بما يناسب مواعيد دروسك ونومك، وأخبرك بالتغييرات قبل تثبيتها.";

export const initialConversations: Conversation[] = [
  { id: "c1", title: "خطة اختبارات منتصف الفصل", updatedAt: "اليوم", messages: [
    { id: "m1", role: "ai", time: "9:12 ص", text: "صباح الخير! أنت في اليوم 12 من 30، وأنجزت 38% من الخطة. اليوم أمامك 4 جلسات، وأصعبها حل مسائل التفاضل." },
    { id: "m2", role: "user", time: "9:14 ص", text: "أحس أن الفيزياء متأخرة عن باقي المواد." },
    { id: "m3", role: "ai", time: "9:14 ص", text: "صحيح، عندك 7 دروس متراكمة فيها. أقترح أن أضيف جلسة قصيرة كل مساء هذا الأسبوع. تحب أن أطبّق ذلك؟" },
  ]},
  { id: "c2", title: "تنظيم مواعيد النوم", updatedAt: "أمس", messages: [
    { id: "m4", role: "user", time: "10:20 م", text: "أنام 11:30 م وأستيقظ 6:00 ص. هل الجدول مناسب؟" },
    { id: "m5", role: "ai", time: "10:21 م", text: "نعم، جلسة 9:30 م هي آخر جلسة وتنتهي قبل نومك بساعتين، وهذا مناسب." },
  ]},
  { id: "c3", title: "مراجعة الرياضيات", updatedAt: "قبل 3 أيام", messages: [
    { id: "m6", role: "ai", time: "5:00 م", text: "قسّمت 9 دروس تفاضل متراكمة على 6 جلسات خلال الأسبوعين القادمين." },
  ]},
];
