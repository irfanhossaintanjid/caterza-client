import { GoogleGenAI } from "@google/genai";
import { NextResponse } from "next/server";
import { buildPackageContext } from "@/lib/ai/package-context";
import { MAX_REQUEST_BYTES, validateChatRequest } from "@/lib/ai/chat-validation";
import { buildSystemInstruction } from "@/lib/ai/system-instruction";
import { verifyBearerJwtWithJwks } from "@/lib/ai/verify-jwt";
import type { ChatApiResponse } from "@/types/chatbot";

const apiBaseUrl = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000").replace(/\/$/, "");
const defaultModel = "gemini-2.5-flash";
const rateLimitWindowMs = 10 * 60 * 1000;
const rateLimitMaxRequests = 20;

type RateLimitBucket = {
  count: number;
  resetAt: number;
};

const rateLimitBuckets = new Map<string, RateLimitBucket>();

function cleanupRateLimitBuckets(now: number) {
  if (rateLimitBuckets.size < 100) return;
  for (const [clientKey, bucket] of rateLimitBuckets) {
    if (bucket.resetAt <= now) rateLimitBuckets.delete(clientKey);
  }
}

function getClientKey(request: Request) {
  const forwardedFor = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwardedFor || request.headers.get("x-real-ip") || "anonymous";
}

function consumeRateLimit(request: Request) {
  const now = Date.now();
  cleanupRateLimitBuckets(now);
  const clientKey = getClientKey(request);
  const existing = rateLimitBuckets.get(clientKey);

  if (!existing || existing.resetAt <= now) {
    rateLimitBuckets.set(clientKey, { count: 1, resetAt: now + rateLimitWindowMs });
    return { allowed: true, retryAfterSeconds: 0 };
  }

  if (existing.count >= rateLimitMaxRequests) {
    return {
      allowed: false,
      retryAfterSeconds: Math.max(1, Math.ceil((existing.resetAt - now) / 1000)),
    };
  }

  existing.count += 1;
  return { allowed: true, retryAfterSeconds: 0 };
}

function jsonError(message: string, status: number, retryAfterSeconds?: number) {
  const headers = retryAfterSeconds ? { "Retry-After": String(retryAfterSeconds) } : undefined;
  return NextResponse.json({ message, recommendations: [], packageDataAvailable: true }, { status, headers });
}

async function hasAuthenticatedSession(request: Request) {
  const authorization = request.headers.get("authorization");
  if (typeof authorization === "string" && /^Bearer\s+\S+$/i.test(authorization.trim())) {
    const token = authorization.trim().replace(/^Bearer\s+/i, "");
    try {
      const payload = await verifyBearerJwtWithJwks(token, apiBaseUrl);
      if (payload?.sub) return true;
    } catch {
      // Fall through to cookie check if JWKS verification fails unexpectedly.
    }
  }

  const cookie = request.headers.get("cookie");
  if (!cookie) return false;

  try {
    const response = await fetch(`${apiBaseUrl}/api/auth/get-session`, {
      headers: { cookie },
      cache: "no-store",
    });
    if (!response.ok) return false;

    const payload = (await response.json()) as { user?: { id?: string } | null };
    return Boolean(payload.user?.id);
  } catch {
    return false;
  }
}

function isRateLimitError(error: unknown) {
  if (!error || typeof error !== "object") return false;
  const candidate = error as { status?: number; message?: string };
  const message = candidate.message?.toLowerCase() || "";
  return candidate.status === 429 || message.includes("quota") || message.includes("rate limit");
}

function isPermissionError(error: unknown) {
  if (!error || typeof error !== "object") return false;
  const candidate = error as { status?: number; message?: string };
  const message = candidate.message?.toLowerCase() || "";
  return candidate.status === 403 || message.includes("permission_denied") || message.includes("free tier");
}

function logSafeError(error: unknown) {
  if (error instanceof Error) {
    console.error("Caterza AI request failed:", error.name);
    return;
  }
  console.error("Caterza AI request failed: unknown error");
}

export async function POST(request: Request) {
  const rateLimit = consumeRateLimit(request);
  if (!rateLimit.allowed) {
    return jsonError(
      "Too many assistant requests. Please wait a few minutes and try again.",
      429,
      rateLimit.retryAfterSeconds,
    );
  }

  const contentLength = Number(request.headers.get("content-length"));
  if (Number.isFinite(contentLength) && contentLength > MAX_REQUEST_BYTES) {
    return jsonError("The chat request is too large. Please shorten the conversation.", 413);
  }

  const requireAuth = process.env.CHATBOT_REQUIRE_AUTH === "true";
  if (requireAuth && !(await hasAuthenticatedSession(request))) {
    return jsonError("Please sign in to use Caterza AI Assistant.", 401);
  }

  if (!process.env.GEMINI_API_KEY) {
    return jsonError("Caterza AI Assistant is not configured yet. Please try again later.", 503);
  }

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return jsonError("Please send valid JSON for the chat request.", 400);
  }

  const validation = validateChatRequest(payload);
  if (!validation.ok) return jsonError(validation.error, 400);

  const latestUserMessage = validation.messages.at(-1)?.content || "";
  const packageContext = await buildPackageContext(latestUserMessage);
  const systemInstruction = buildSystemInstruction(packageContext.context);
  const model = process.env.GEMINI_MODEL || defaultModel;
  const contents = validation.messages.map((message) => ({
    role: message.role === "assistant" ? "model" : "user",
    parts: [{ text: message.content }],
  }));

  try {
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    const response = await ai.models.generateContent({
      model,
      contents,
      config: {
        systemInstruction,
        temperature: 0.25,
        maxOutputTokens: 700,
      },
    });

    const message = response.text?.trim();
    if (!message) {
      return jsonError("Caterza AI Assistant returned an empty response. Please try again.", 502);
    }

    const result: ChatApiResponse = {
      message,
      recommendations: packageContext.recommendations,
      packageDataAvailable: packageContext.available,
      ...(packageContext.warning ? { packageDataWarning: packageContext.warning } : {}),
    };

    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    logSafeError(error);

    if (isRateLimitError(error)) {
      return jsonError("The AI service is temporarily busy. Please try again shortly.", 429, 30);
    }

    if (isPermissionError(error)) {
      return jsonError("Caterza AI Assistant is unavailable because the AI API key does not have active access or billing enabled.", 503);
    }

    return jsonError("Caterza AI Assistant is temporarily unavailable. Please try again later.", 502);
  }
}
