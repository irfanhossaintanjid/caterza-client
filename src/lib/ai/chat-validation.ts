import type { ChatMessage } from "@/types/chatbot";

export const MAX_MESSAGE_LENGTH = 4_000;
export const MAX_HISTORY_MESSAGES = 12;
export const MAX_TOTAL_HISTORY_LENGTH = 18_000;
export const MAX_REQUEST_BYTES = 120_000;

type ValidationResult =
  | { ok: true; messages: ChatMessage[] }
  | { ok: false; error: string };

export function validateChatRequest(payload: unknown): ValidationResult {
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    return { ok: false, error: "Please send a valid chat request." };
  }

  const messages = (payload as { messages?: unknown }).messages;
  if (!Array.isArray(messages) || messages.length === 0) {
    return { ok: false, error: "At least one chat message is required." };
  }

  if (messages.length > MAX_HISTORY_MESSAGES) {
    return { ok: false, error: "The conversation is too long. Please start a new chat." };
  }

  const normalized: ChatMessage[] = [];
  let totalLength = 0;

  for (const message of messages) {
    if (!message || typeof message !== "object" || Array.isArray(message)) {
      return { ok: false, error: "Each chat message must be an object." };
    }

    const role = (message as { role?: unknown }).role;
    const content = (message as { content?: unknown }).content;

    if (role !== "user" && role !== "assistant") {
      return { ok: false, error: "Only user and assistant messages are accepted." };
    }

    if (typeof content !== "string") {
      return { ok: false, error: "Chat message content must be text." };
    }

    const trimmedContent = content.trim();
    if (!trimmedContent) {
      return { ok: false, error: "Chat messages cannot be empty." };
    }

    if (trimmedContent.length > MAX_MESSAGE_LENGTH) {
      return { ok: false, error: `Each message must be ${MAX_MESSAGE_LENGTH} characters or fewer.` };
    }

    totalLength += trimmedContent.length;
    normalized.push({ role, content: trimmedContent });
  }

  if (totalLength > MAX_TOTAL_HISTORY_LENGTH) {
    return { ok: false, error: "The conversation is too large. Please start a new chat." };
  }

  if (normalized.at(-1)?.role !== "user") {
    return { ok: false, error: "The latest chat message must be from the user." };
  }

  return { ok: true, messages: normalized };
}
