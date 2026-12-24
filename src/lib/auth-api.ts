export const API_BASE_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000").replace(/\/$/, "");

export async function readApiError(response: Response, fallbackMessage: string) {
  const payload = await response.json().catch(() => null) as { message?: unknown; error?: unknown } | null;
  const message = payload?.message || payload?.error;

  return typeof message === "string" && message.trim() ? message : fallbackMessage;
}
