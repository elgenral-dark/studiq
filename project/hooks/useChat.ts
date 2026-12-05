"use client";
import { useState } from "react";
import { Conversation, Message } from "@/lib/types";
import { aiReplies, fallbackReply, initialConversations } from "@/data/mock";

const now = () => new Date().toLocaleTimeString("ar-EG", { hour: "numeric", minute: "2-digit" });

export function useChat() {
  const [conversations, setConversations] = useState<Conversation[]>(initialConversations);
  const [activeId, setActiveId] = useState(initialConversations[0].id);
  const [isTyping, setIsTyping] = useState(false);
  const active = conversations.find((c) => c.id === activeId)!;

  const append = (id: string, msg: Message) =>
    setConversations((list) => list.map((c) => (c.id === id ? { ...c, updatedAt: "اليوم", messages: [...c.messages, msg] } : c)));

  const sendMessage = (text: string) => {
    const clean = text.trim();
    if (!clean || isTyping) return;
    const id = activeId;
    append(id, { id: crypto.randomUUID(), role: "user", text: clean, time: now() });
    setIsTyping(true);
    setTimeout(() => {
      append(id, { id: crypto.randomUUID(), role: "ai", text: aiReplies[clean] ?? fallbackReply, time: now() });
      setIsTyping(false);
    }, 1200);
  };

  const startNewChat = () => {
    const id = crypto.randomUUID();
    const welcome: Message = { id: crypto.randomUUID(), role: "ai", time: now(), text: "أهلًا! أخبرني ما الذي تريد تعديله في خطتك اليوم؟" };
    setConversations((list) => [{ id, title: "محادثة جديدة", updatedAt: "الآن", messages: [welcome] }, ...list]);
    setActiveId(id);
  };

  return { conversations, active, activeId, setActiveId, isTyping, sendMessage, startNewChat };
}
