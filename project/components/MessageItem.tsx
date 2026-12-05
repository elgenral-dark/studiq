"use client";
import { motion } from "framer-motion";
import { Message } from "@/lib/types";

export default function MessageItem({ message }: { message: Message }) {
  const isAi = message.role === "ai";
  const meta = (
    <span className={`block text-xs ${isAi ? "mt-2 text-white/55" : "mb-1 text-mist"} opacity-60 transition [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:opacity-100`}>
      {isAi ? "StudyMate" : "أنت"} • {message.time}
    </span>
  );
  return (
    <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }} className="group">
      {isAi ? (
        <div className="rounded-[28px] bg-brand px-[22px] py-5 text-white">
          <p className="text-[17px] leading-[1.9]">{message.text}</p>{meta}
        </div>
      ) : (
        <div>{meta}<p className="text-[22px] font-semibold leading-relaxed">{message.text}</p></div>
      )}
    </motion.div>
  );
}
