import { Plus, MessageSquareText } from "lucide-react";
import { Conversation } from "@/lib/types";

interface Props { conversations: Conversation[]; activeId: string; onSelect: (id: string) => void; onNewChat: () => void }

export default function ConversationSidebar({ conversations, activeId, onSelect, onNewChat }: Props) {
  return (
    <aside className="flex h-full flex-col gap-4 bg-panel p-4">
      <div className="text-xl font-bold">StudyMate <span className="text-brand">AI</span></div>
      <button onClick={onNewChat} className="flex items-center justify-center gap-2 rounded-xl bg-brand py-2.5 font-semibold text-white">
        <Plus size={18} /> محادثة جديدة
      </button>
      <nav className="space-y-1 overflow-y-auto">
        {conversations.map((c) => (
          <button key={c.id} onClick={() => onSelect(c.id)}
            className={`flex w-full items-start gap-3 rounded-xl p-3 text-right transition ${c.id === activeId ? "bg-panel2" : "hover:bg-brand/5"}`}>
            <MessageSquareText size={16} className="mt-1 shrink-0 text-mist" />
            <span><span className="block text-sm font-medium">{c.title}</span><span className="text-xs text-mist">{c.updatedAt}</span></span>
          </button>
        ))}
      </nav>
    </aside>
  );
}
