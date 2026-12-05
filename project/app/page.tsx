"use client";
import { useState } from "react";
import { History, MessageCircle, LayoutDashboard } from "lucide-react";
import { useChat } from "@/hooks/useChat";
import ConversationSidebar from "@/components/ConversationSidebar";
import ChatWindow from "@/components/ChatWindow";
import DashboardPanel from "@/components/DashboardPanel";

type MobileView = "history" | "chat" | "plan";
const tabs = [{ id: "history", label: "السجل", Icon: History }, { id: "chat", label: "المحادثة", Icon: MessageCircle }, { id: "plan", label: "خطتي", Icon: LayoutDashboard }] as const;

export default function Home() {
  const chat = useChat();
  const [view, setView] = useState<MobileView>("chat");
  const show = (v: MobileView) => (view === v ? "flex" : "hidden") + " lg:flex";
  return (
    <main className="flex h-[100dvh] flex-col lg:grid lg:grid-cols-[270px_1fr_340px]">
      <div className={`${show("history")} min-h-0 flex-1 flex-col lg:flex-none`}>
        <ConversationSidebar conversations={chat.conversations} activeId={chat.activeId}
          onSelect={(id) => { chat.setActiveId(id); setView("chat"); }} onNewChat={() => { chat.startNewChat(); setView("chat"); }} />
      </div>
      <div className={`${show("chat")} min-h-0 min-w-0 flex-1 flex-col`}>
        <ChatWindow conversation={chat.active} isTyping={chat.isTyping} onSend={chat.sendMessage} />
      </div>
      <div className={`${show("plan")} min-h-0 flex-1 flex-col lg:flex-none`}><DashboardPanel /></div>
      <nav className="grid grid-cols-3 border-t border-line bg-panel lg:hidden">
        {tabs.map(({ id, label, Icon }) => (
          <button key={id} onClick={() => setView(id)} className={`flex flex-col items-center gap-1 py-2.5 text-xs ${view === id ? "text-brand" : "text-mist"}`}>
            <Icon size={20} />{label}</button>))}
      </nav>
    </main>
  );
}
