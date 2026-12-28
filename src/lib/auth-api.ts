export const API_BASE_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000").replace(/\/$/, "");

export async function readApiError(response: Response, fallbackMessage: string) {
  const payload = await response.json().catch(() => null) as { message?: unknown; error?: unknown } | null;
  const message = payload?.message || payload?.error;

  return typeof message === "string" && message.trim() ? message : fallbackMessage;
}

export function getGoogleOAuthErrorMessage(
  params: URLSearchParams,
  action: "sign-in" | "sign-up",
) {
  const errors = params.getAll("error");
  const isGoogleError = params.get("googleError") === "1" || errors.includes("google");

  if (!isGoogleError) return null;

  const providerError = errors
    .filter((error) => error !== "google")
    .pop()
    ?.trim()
    .toLowerCase()
    .replace(/[+\s]+/g, "_");

  switch (providerError) {
    case "access_denied":
      return `Google ${action} was cancelled. Please try again if you want to continue.`;
    case "state_mismatch":
    case "state_not_found":
    case "state_invalid":
    case "invalid_callback_request":
      return "The Google sign-in session expired or was interrupted. Please start again.";
    case "invalid_code":
      return "Google could not verify the authorization code. Please start a new sign-in attempt.";
    case "account_not_linked":
      return "This Google account is already registered with another sign-in method. Use that method first or try another Google account.";
    case "email_not_found":
      return "Google did not provide an email address for this account.";
    case "unable_to_get_user_info":
      return "Google profile information could not be retrieved. Please try again.";
    case "signup_disabled":
      return "Google account registration is currently unavailable.";
    default:
      return providerError
        ? `Google ${action} failed (${providerError}). Please try again.`
        : `Google ${action} failed. Please try again.`;
  }
}
