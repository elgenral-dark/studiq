import AiAvatar from "./AiAvatar";
export default function EmptyHero() {
  return (
    <div className="flex flex-col items-center pb-2 pt-6 text-center">
      <AiAvatar size="hero" />
      <h2 className="mb-2 mt-5 text-[38px] font-bold leading-tight">مساعد المذاكرة<span className="block text-[#A3A3A8]">الذكي</span></h2>
      <p className="max-w-[300px] text-sm text-mist">اسأل عن جدولك، أو عدّل خطتك، أو لخّص أسبوعك.</p>
    </div>
  );
}
