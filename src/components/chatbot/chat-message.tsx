import { ChefHat, UsersRound } from "lucide-react/dist/cjs/lucide-react.js";
import type { ChatMessage as ChatMessageType } from "@/types/chatbot";

export function ChatMessage({ message }: { message: ChatMessageType }) {
  const isUser = message.role === "user";

  return (
    <div className={`flex items-start gap-2.5 ${isUser ? "justify-end" : "justify-start"}`}>
      {!isUser && (
        <span className="grid size-7 shrink-0 place-items-center rounded-full bg-[#dff5ed] text-[#145b59] dark:bg-[#1d665c] dark:text-[#a9ead5]">
          <ChefHat size={15} aria-hidden="true" />
        </span>
      )}
      <div
        className={`max-w-[84%] whitespace-pre-wrap rounded-2xl px-3.5 py-2.5 text-[12px] leading-5 ${
          isUser
            ? "rounded-br-md bg-[#145b59] text-white"
            : "rounded-bl-md border border-[#dce8e3] bg-white text-[#193936] dark:border-[#31544b] dark:bg-[#1a3c3a] dark:text-[#eaf5f0]"
        }`}
      >
        {message.content}
      </div>
      {isUser && (
        <span className="grid size-7 shrink-0 place-items-center rounded-full bg-[#e8f2ee] text-[#145b59] dark:bg-[#193936] dark:text-[#a9ead5]">
          <UsersRound size={15} aria-hidden="true" />
        </span>
      )}
    </div>
  );
}
