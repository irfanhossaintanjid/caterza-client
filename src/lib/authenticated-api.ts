"use client";

import { authClient } from "@/lib/auth-client";
import { API_BASE_URL, readApiError } from "@/lib/auth-api";

type JwtTokenResponse = {
  token?: string;
};

export class AuthApiError extends Error {
  readonly status: number;

  constructor(message: string, status = 401) {
    super(message);
    this.name = "AuthApiError";
    this.status = status;
  }
}

let cachedToken: string | null = null;
let cachedTokenExpiresAt = 0;
let tokenRequest: Promise<string> | null = null;

function readTokenExpiry(token: string) {
  try {
    const [, encodedPayload] = token.split(".");
    if (!encodedPayload) return 0;

    const normalized = encodedPayload.replace(/-/g, "+").replace(/_/g, "/");
    const payload = JSON.parse(window.atob(normalized.padEnd(Math.ceil(normalized.length / 4) * 4, "="))) as { exp?: unknown };
    return typeof payload.exp === "number" ? payload.exp * 1000 : 0;
  } catch {
    return 0;
  }
}

export function clearAuthenticatedToken() {
  cachedToken = null;
  cachedTokenExpiresAt = 0;
}

async function requestJwtToken(forceRefresh = false) {
  if (!forceRefresh && cachedToken && cachedTokenExpiresAt > Date.now() + 30_000) {
    return cachedToken;
  }

  if (tokenRequest) return tokenRequest;

  tokenRequest = (async () => {
    const result = await authClient.$fetch<JwtTokenResponse>("/token", {
      method: "GET",
      credentials: "include",
      cache: "no-store",
    });

    if (result.error || !result.data?.token) {
      clearAuthenticatedToken();
      throw new AuthApiError(result.error?.message || "Your session has expired. Please sign in again.");
    }

    cachedToken = result.data.token;
    cachedTokenExpiresAt = readTokenExpiry(result.data.token) || Date.now() + 60_000;
    return result.data.token;
  })().finally(() => {
    tokenRequest = null;
  });

  return tokenRequest;
}

function mergeHeaders(init?: RequestInit, token?: string) {
  const headers = new Headers(init?.headers);
  if (token) headers.set("Authorization", `Bearer ${token}`);
  return headers;
}

/**
 * Fetch wrapper for Express APIs protected by the Better Auth JWT middleware.
 * The token is held in memory only and is never persisted to localStorage or
 * returned to the application API.
 */
export async function authenticatedFetch(input: RequestInfo | URL, init: RequestInit = {}) {
  let token: string;
  try {
    token = await requestJwtToken();
  } catch (error) {
    if (typeof window !== "undefined") window.dispatchEvent(new Event("caterza:auth-expired"));
    throw error;
  }
  let response = await fetch(input, {
    ...init,
    credentials: "include",
    headers: mergeHeaders(init, token),
    cache: init.cache || "no-store",
  });

  if (response.status === 401) {
    clearAuthenticatedToken();
    try {
      token = await requestJwtToken(true);
    } catch (error) {
      if (typeof window !== "undefined") window.dispatchEvent(new Event("caterza:auth-expired"));
      throw error;
    }
    response = await fetch(input, {
      ...init,
      credentials: "include",
      headers: mergeHeaders(init, token),
      cache: init.cache || "no-store",
    });
  }

  if (response.status === 401 && typeof window !== "undefined") {
    window.dispatchEvent(new Event("caterza:auth-expired"));
  }

  return response;
}

export { API_BASE_URL, readApiError };
