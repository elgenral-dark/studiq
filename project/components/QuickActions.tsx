import { quickActions } from "@/data/mock";
export default function QuickActions({ onPick }: { onPick: (text: string) => void }) {
  return (
    <div className="mt-3 flex gap-2 overflow-x-auto sm:justify-center">
      {quickActions.map((action) => (
        <button key={action} onClick={() => onPick(action)}
          className="shrink-0 rounded-full bg-panel px-4 py-2 text-[13px] text-mist shadow-sm transition hover:text-ink">
          {action}
        </button>
      ))}
    </div>
  );
}
