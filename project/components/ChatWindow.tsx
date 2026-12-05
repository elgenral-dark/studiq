"use client";
import { useEffect, useRef } from "react";
import { Conversation } from "@/lib/types";
import AiAvatar from "./AiAvatar";
import EmptyHero from "./EmptyHero";
import MessageItem from "./MessageItem";
import TypingIndicator from "./TypingIndicator";
import QuickActions from "./QuickActions";
import ChatInput from "./ChatInput";

interface Props { conversation: Conversation; isTyping: boolean; onSend: (text: string) => void }

export default function ChatWindow({ conversation, isTyping, onSend }: Props) {
  const endRef = useRef<HTMLDivElement>(null);
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [conversation.messages.length, isTyping]);
  return (
    <section className="flex min-h-0 flex-1 flex-col">
      <header className="flex items-center gap-2.5 px-6 py-3.5">
        <AiAvatar busy={isTyping} />
        <h1 className="text-[15px] font-medium text-ink">{conversation.title}</h1>
      </header>
      <div className="flex-1 overflow-y-auto px-4 pt-6 sm:px-6">
        <div className="mx-auto flex max-w-[720px] flex-col gap-7">
          {conversation.messages.length <= 1 && <EmptyHero />}
          {conversation.messages.map((m) => <MessageItem key={m.id} message={m} />)}
          {isTyping && <TypingIndicator />}
          <div ref={endRef} />
        </div>
      </div>
      <div className="mx-auto w-full max-w-[720px] px-4 pb-5 pt-2 sm:px-6">
        <ChatInput onSend={onSend} disabled={isTyping} />
        <QuickActions onPick={onSend} />
      </div>
    </section>
  );
}
