"use client";

import { ChefHat, MessageCircle, RotateCcw, Sparkles, X } from "lucide-react/dist/cjs/lucide-react.js";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ChatInput } from "@/components/chatbot/chat-input";
import { ChatMessage } from "@/components/chatbot/chat-message";
import { PackageRecommendation } from "@/components/chatbot/package-recommendation";
import { SuggestedQuestions } from "@/components/chatbot/suggested-questions";
import { authenticatedFetch } from "@/lib/authenticated-api";
import { getUserFacingError } from "@/lib/notifications/toast";
import type { ChatApiResponse, ChatMessage as ChatMessageType, ChatRecommendation } from "@/types/chatbot";

const welcomeMessage: ChatMessageType = {
  role: "assistant",
  content: "Hello! I’m Caterza AI Assistant. I can help you understand Caterza, choose an active catering package, and explain booking or payment policies.",
};

function createMessage(role: ChatMessageType["role"], content: string): ChatMessageType {
  return { role, content };
}

export default function CaterzaAIAssistant() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessageType[]>([welcomeMessage]);
  const [input, setInput] = useState("");
  const [recommendations, setRecommendations] = useState<ChatRecommendation[]>([]);
  const [packageDataWarning, setPackageDataWarning] = useState<string | undefined>();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [needsSignIn, setNeedsSignIn] = useState(false);
  const [lastFailedMessage, setLastFailedMessage] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);
  const inFlightRef = useRef(false);
  const messagesRef = useRef<ChatMessageType[]>([welcomeMessage]);
  const lastRequestMessagesRef = useRef<ChatMessageType[]>([welcomeMessage]);

  useEffect(() => {
    const openAssistant = () => setIsOpen(true);
    window.addEventListener("caterza:open-ai-assistant", openAssistant);
    return () => window.removeEventListener("caterza:open-ai-assistant", openAssistant);
  }, []);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, isLoading, recommendations]);

  function replaceMessages(nextMessages: ChatMessageType[]) {
    messagesRef.current = nextMessages;
    setMessages(nextMessages);
  }

  async function sendMessage(content: string, isRetry = false) {
    const trimmedContent = content.trim();
    if (!trimmedContent || inFlightRef.current) return;

    inFlightRef.current = true;
    let nextMessages: ChatMessageType[];
    if (isRetry) {
      nextMessages = lastRequestMessagesRef.current;
    } else {
      nextMessages = [...messagesRef.current, createMessage("user", trimmedContent)];
      replaceMessages(nextMessages);
    }
    lastRequestMessagesRef.current = nextMessages;
    setInput("");
    setError(null);
    setNeedsSignIn(false);
    setLastFailedMessage("");
    setIsLoading(true);

    try {
      let response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: nextMessages }),
      });

      // When CHATBOT_REQUIRE_AUTH=true across separate frontend/backend origins,
      // retry once with a Better Auth JWT Bearer token.
      if (response.status === 401) {
        try {
          response = await authenticatedFetch("/api/chat", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ messages: nextMessages }),
          });
        } catch {
          // Keep the original 401 response so guests see the sign-in prompt.
        }
      }

      const payload = (await response.json().catch(() => null)) as ChatApiResponse | { message?: string } | null;

      if (!response.ok) {
        if (response.status === 401) setNeedsSignIn(true);
        throw new Error(payload && "message" in payload && payload.message ? payload.message : "Unable to reach Caterza AI Assistant.");
      }

      const result = payload as ChatApiResponse;
      replaceMessages([...messagesRef.current, createMessage("assistant", result.message)]);
      setRecommendations(result.recommendations || []);
      setPackageDataWarning(result.packageDataWarning);
    } catch (requestError) {
      setLastFailedMessage(trimmedContent);
      const message = getUserFacingError(requestError, "Unable to reach Caterza AI Assistant.");
      setError(message);
    } finally {
      inFlightRef.current = false;
      setIsLoading(false);
    }
  }

  function clearConversation() {
    if (inFlightRef.current) return;
    replaceMessages([welcomeMessage]);
    lastRequestMessagesRef.current = [welcomeMessage];
    setRecommendations([]);
    setPackageDataWarning(undefined);
    setInput("");
    setError(null);
    setNeedsSignIn(false);
    setLastFailedMessage("");
  }

  return (
    <>
      {isOpen ? (
        <section
          aria-label="Caterza AI Assistant"
          className="fixed bottom-4 right-4 z-[70] flex w-[min(430px,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl border border-[#dce8e3] bg-[#f2f8f7] shadow-[0_20px_70px_rgba(20,91,89,.22)] dark:border-[#31544b] dark:bg-[#102625]"
        >
          <header className="flex items-center justify-between bg-[#145b59] px-4 py-3.5 text-white">
            <div className="flex min-w-0 items-center gap-2.5">
              <span className="grid size-8 shrink-0 place-items-center rounded-full bg-[#62c6a5] text-[#102625]">
                <ChefHat size={17} aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <h2 className="truncate text-[13px] font-bold">Caterza AI Assistant</h2>
                <p className="text-[10px] text-[#d8f8eb]">Verified Caterza guidance and live packages</p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button type="button" onClick={clearConversation} disabled={isLoading} aria-label="Clear conversation" title="Clear conversation" className="rounded-lg p-2 text-[#d8f8eb] transition hover:bg-white/10 hover:text-white disabled:cursor-not-allowed disabled:opacity-50">
                <RotateCcw size={15} aria-hidden="true" />
              </button>
              <button type="button" onClick={() => setIsOpen(false)} aria-label="Minimize Caterza AI Assistant" title="Minimize" className="rounded-lg p-2 text-[#d8f8eb] transition hover:bg-white/10 hover:text-white">
                <X size={17} aria-hidden="true" />
              </button>
            </div>
          </header>

          <div ref={scrollRef} className="max-h-[min(560px,62vh)] space-y-3 overflow-y-auto px-3.5 py-3.5">
            {messages.map((message, index) => <ChatMessage key={`${message.role}-${index}-${message.content.slice(0, 12)}`} message={message} />)}
            {isLoading && (
              <div className="flex items-center gap-2 text-[11px] text-[#526d67] dark:text-[#b8d0c7]">
                <Sparkles size={15} className="animate-pulse text-[#145b59] dark:text-[#62c6a5]" aria-hidden="true" />
                Caterza AI Assistant is checking the latest information...
              </div>
            )}
            {recommendations.length > 0 && (
              <div className="space-y-2.5">
                <p className="text-[10px] font-bold uppercase tracking-[.13em] text-[#0d766a] dark:text-[#62c6a5]">Live package matches</p>
                {recommendations.map((packageItem) => <PackageRecommendation key={packageItem.id} packageItem={packageItem} />)}
              </div>
            )}
            {packageDataWarning && <p className="rounded-lg border border-[#f0d7a7] bg-[#fff9eb] px-3 py-2 text-[10px] leading-4 text-[#8a5a17]">{packageDataWarning} I will not guess package prices or availability.</p>}
            {error && (
              <div role="alert" className="rounded-xl border border-[#efc7c7] bg-[#fff3f3] px-3 py-2.5 text-[11px] text-[#a44747] dark:border-[#754646] dark:bg-[#3d2424] dark:text-[#f2a9a9]">
                <p>{error}</p>
                {needsSignIn ? <Link href="/login" className="mt-2 inline-block font-bold underline">Sign in to continue</Link> : lastFailedMessage && <button type="button" onClick={() => void sendMessage(lastFailedMessage, true)} disabled={isLoading} className="mt-2 font-bold underline disabled:cursor-not-allowed disabled:opacity-50">Try again</button>}
              </div>
            )}
          </div>

          <div className="space-y-2 border-t border-[#dce8e3] bg-white/70 px-3.5 py-3 dark:border-[#31544b] dark:bg-[#193936]/70">
            <SuggestedQuestions onSelect={(question) => void sendMessage(question)} />
            <ChatInput value={input} onChange={setInput} onSubmit={() => void sendMessage(input)} disabled={isLoading} />
          </div>
        </section>
      ) : (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          aria-label="Open Caterza AI Assistant"
          className="fixed bottom-5 right-5 z-[60] inline-flex items-center gap-2 rounded-xl bg-[#145b59] px-4 py-3 text-[12px] font-bold text-white shadow-[0_10px_30px_rgba(20,91,89,.24)] transition hover:bg-[#0d4945] dark:bg-[#62c6a5] dark:text-[#102625]"
        >
          <MessageCircle size={17} aria-hidden="true" />
          <span className="hidden sm:inline">Caterza AI Assistant</span>
        </button>
      )}
    </>
  );
}
