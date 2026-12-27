import { NextResponse } from "next/server";
import { MAX_REQUEST_BYTES, validateChatRequest } from "@/lib/ai/chat-validation";
import { verifyBearerJwtWithJwks } from "@/lib/ai/verify-jwt";
import type { ChatApiResponse } from "@/types/chatbot";

export const maxDuration = 60;

const apiBaseUrl = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000").replace(/\/$/, "");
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
  return NextResponse.json(
    { message, recommendations: [], packageDataAvailable: true } satisfies ChatApiResponse,
    { status, headers },
  );
}

async function getAuthenticatedToken(request: Request) {
  const authorization = request.headers.get("authorization");
  if (typeof authorization === "string" && /^Bearer\s+\S+$/i.test(authorization.trim())) {
    const token = authorization.trim().replace(/^Bearer\s+/i, "");
    try {
      const payload = await verifyBearerJwtWithJwks(token, apiBaseUrl);
      if (payload?.sub) return token;
    } catch {
      // A valid session cookie may still be able to issue a fresh bearer token.
    }
  }

  const cookie = request.headers.get("cookie");
  if (!cookie) return null;

  try {
    const sessionResponse = await fetch(`${apiBaseUrl}/api/auth/get-session`, {
      headers: { cookie },
      cache: "no-store",
    });
    if (!sessionResponse.ok) return null;
    const session = (await sessionResponse.json()) as { user?: { id?: string } | null };
    if (!session.user?.id) return null;

    const tokenResponse = await fetch(`${apiBaseUrl}/api/auth/token`, {
      headers: { cookie },
      cache: "no-store",
    });
    if (!tokenResponse.ok) return null;
    const tokenPayload = (await tokenResponse.json()) as { token?: unknown };
    if (typeof tokenPayload.token !== "string" || !tokenPayload.token) return null;

    const verifiedPayload = await verifyBearerJwtWithJwks(tokenPayload.token, apiBaseUrl);
    return verifiedPayload?.sub ? tokenPayload.token : null;
  } catch {
    return null;
  }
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

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return jsonError("Please send valid JSON for the chat request.", 400);
  }
  const validation = validateChatRequest(payload);
  if (!validation.ok) return jsonError(validation.error, 400);

  const requireAuth = process.env.CHATBOT_REQUIRE_AUTH === "true";
  const token = await getAuthenticatedToken(request);
  if (requireAuth && !token) {
    return jsonError("Please sign in to use Caterza AI Assistant.", 401);
  }

  try {
    const headers = new Headers({ "Content-Type": "application/json" });
    if (token) headers.set("Authorization", `Bearer ${token}`);

    const response = await fetch(`${apiBaseUrl}/api/chat`, {
      method: "POST",
      headers,
      body: JSON.stringify({ messages: validation.messages }),
      cache: "no-store",
    });

    let result: unknown;
    try {
      result = await response.json();
    } catch {
      console.error("Caterza chat backend returned a non-JSON response.");
      return jsonError("Caterza AI Assistant is temporarily unavailable. Please try again later.", 502);
    }

    if (!response.ok) {
      const message = result && typeof result === "object" && "message" in result
        && typeof result.message === "string"
        ? result.message
        : "Caterza AI Assistant is temporarily unavailable. Please try again later.";
      const retryAfter = response.headers.get("retry-after");
      const headers = retryAfter ? { "Retry-After": retryAfter } : undefined;
      return NextResponse.json(
        { message, recommendations: [], packageDataAvailable: true } satisfies ChatApiResponse,
        { status: response.status, headers },
      );
    }

    if (
      !result
      || typeof result !== "object"
      || !("message" in result)
      || typeof result.message !== "string"
      || !("recommendations" in result)
      || !Array.isArray(result.recommendations)
      || !("packageDataAvailable" in result)
      || typeof result.packageDataAvailable !== "boolean"
    ) {
      console.error("Caterza chat backend returned an invalid response.");
      return jsonError("Caterza AI Assistant is temporarily unavailable. Please try again later.", 502);
    }

    return NextResponse.json(result, { status: response.status });
  } catch (error) {
    console.error(
      "Caterza chat backend request failed:",
      error instanceof Error ? error.name : "unknown error",
    );
    return jsonError("Caterza AI Assistant is temporarily unavailable. Please try again later.", 502);
  }
}
