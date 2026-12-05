"use client";
import { useState } from "react";
import { SendHorizonal } from "lucide-react";
export default function ChatInput({ onSend, disabled }: { onSend: (text: string) => void; disabled: boolean }) {
  const [value, setValue] = useState("");
  const submit = () => { onSend(value); setValue(""); };
  return (
    <div className="flex items-end gap-2 rounded-[28px] bg-panel p-3 focus-within:ring-2 focus-within:ring-black/15">
      <textarea value={value} rows={1} onChange={(e) => setValue(e.target.value)}
        onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); submit(); } }}
        placeholder="اكتب ما تريد تغييره في خطتك…"
        className="max-h-32 flex-1 resize-none bg-transparent px-3.5 py-2.5 text-[15px] outline-none placeholder:text-mist" />
      <button onClick={submit} disabled={disabled || !value.trim()} aria-label="إرسال"
        className="grid h-11 w-11 place-items-center rounded-full bg-brand text-white transition disabled:opacity-30">
        <SendHorizonal size={18} className="rotate-180" />
      </button>
    </div>
  );
}
