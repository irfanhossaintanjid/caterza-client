import { toast as sonnerToast, type ExternalToast } from "sonner";

export type ToastId = string | number;

const durations = {
  success: 4_000,
  error: 6_000,
  warning: 5_000,
  info: 4_000,
  loading: Number.POSITIVE_INFINITY,
} as const;

type ToastOptions = Omit<ExternalToast, "duration"> & { duration?: number };

export function showSuccess(message: string, options: ToastOptions = {}): ToastId {
  return sonnerToast.success(message, { duration: durations.success, ...options });
}

export function showError(message: string, options: ToastOptions = {}): ToastId {
  return sonnerToast.error(message, { duration: durations.error, ...options });
}

export function showWarning(message: string, options: ToastOptions = {}): ToastId {
  return sonnerToast.warning(message, { duration: durations.warning, ...options });
}

export function showInfo(message: string, options: ToastOptions = {}): ToastId {
  return sonnerToast.info(message, { duration: durations.info, ...options });
}

export function showLoading(message: string, options: ToastOptions = {}): ToastId {
  return sonnerToast.loading(message, { duration: durations.loading, ...options });
}

export function dismissToast(id?: ToastId) {
  sonnerToast.dismiss(id);
}

export function getUserFacingError(error: unknown, fallback: string) {
  const candidate = error instanceof Error ? error.message.trim() : "";
  if (!candidate) return fallback;

  if (/stack|mongodb|mongoerror|database|secret|token|jwt|authorization|internal server error|sqlstate|query failed|econn|connection refused|failed to fetch|fetch failed|networkerror|at\s+\w+\s*\(/i.test(candidate)) {
    return fallback;
  }

  return candidate.length > 180 ? fallback : candidate;
}
