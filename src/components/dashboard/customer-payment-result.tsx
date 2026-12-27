"use client";

import { CalendarDays, CheckCircle2, ChevronRight, CreditCard, ShieldCheck, Star, WalletCards, X } from "lucide-react/dist/cjs/lucide-react.js";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import BrandLogo from "@/components/shared/brand-logo";
import { initializeCustomerPayment, verifyCustomerPayment, type VerifyPaymentResponse } from "@/lib/customer-payments-api";
import { dismissToast, getUserFacingError, showError, showInfo, showLoading, showSuccess } from "@/lib/notifications/toast";

function formatMoney(amount: number) {
  return `৳${amount.toLocaleString("en-BD", { maximumFractionDigits: 0 })}`;
}

function formatDateTime(value: string | null) {
  if (!value) return "—";
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime())
    ? value
    : parsed.toLocaleString("en-US", { month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit" });
}

type ViewState =
  | { kind: "verifying" }
  | { kind: "paid"; result: VerifyPaymentResponse }
  | { kind: "pending"; result: VerifyPaymentResponse }
  | { kind: "failed"; message: string; result?: VerifyPaymentResponse }
  | { kind: "error"; message: string };

export default function CustomerPaymentResult() {
  const searchParams = useSearchParams();
  const statusParam = searchParams.get("status") || "";
  const sessionId = searchParams.get("session_id") || "";
  const bookingIdParam = searchParams.get("bookingId") || "";
  const [state, setState] = useState<ViewState>(() =>
    sessionId
      ? { kind: "verifying" }
      : {
        kind: "error",
        message: "Payment session ID is missing. Check your booking details or payment history for the latest status.",
      },
  );
  const [isRetrying, setIsRetrying] = useState(false);
  const [checkNonce, setCheckNonce] = useState(0);
  const lastRunKeyRef = useRef<string | null>(null);

  useEffect(() => {
    const runKey = `${sessionId}|${statusParam}|${bookingIdParam}|${checkNonce}`;
    if (lastRunKeyRef.current === runKey) return;
    lastRunKeyRef.current = runKey;

    if (!sessionId) {
      showError("Payment session ID is missing. Check your booking details or payment history for the latest status.");
      return;
    }

    let active = true;

    verifyCustomerPayment({
      sessionId,
      ...(bookingIdParam ? { bookingId: bookingIdParam } : {}),
      cancelled: statusParam === "cancelled",
    })
      .then((result) => {
        if (!active) return;
        if (result.verified && result.status === "paid") {
          setState({ kind: "paid", result });
          showSuccess("Payment verified successfully!");
          return;
        }
        if (result.status === "pending") {
          setState({ kind: "pending", result });
          showInfo(result.message);
          return;
        }
        setState({ kind: "failed", message: result.message, result });
        showError(result.message);
      })
      .catch((requestError: unknown) => {
        if (!active) return;
        const message = getUserFacingError(requestError, "Unable to verify your payment right now.");
        setState({ kind: "error", message });
        showError(message);
      });

    return () => {
      active = false;
    };
  }, [bookingIdParam, checkNonce, sessionId, statusParam]);

  const resolvedBookingId =
    (state.kind === "paid" || state.kind === "pending" ? state.result.data?.bookingId : undefined)
    || (state.kind === "failed" ? state.result?.data?.bookingId : undefined)
    || bookingIdParam;

  async function handleRetryPayment() {
    if (!resolvedBookingId || isRetrying) return;
    setIsRetrying(true);
    const loadingToast = showLoading("Preparing secure Stripe checkout...");
    try {
      const response = await initializeCustomerPayment(resolvedBookingId);
      dismissToast(loadingToast);
      if (!response.data?.checkoutUrl) {
        throw new Error("Stripe checkout URL was not returned. Please try again.");
      }
      showInfo("Redirecting to secure Stripe checkout...");
      window.location.assign(response.data.checkoutUrl);
    } catch (requestError: unknown) {
      dismissToast(loadingToast);
      const message = getUserFacingError(requestError, "Unable to restart payment.");
      showError(message);
    } finally {
      setIsRetrying(false);
    }
  }

  return (
    <main className="grid min-h-screen place-items-center bg-[#f2f8f7] px-5 py-12 text-[#193936] dark:bg-[#102625] dark:text-[#eaf5f0]">
      <div className="w-full max-w-xl rounded-2xl border border-[#dce8e3] bg-white p-6 shadow-[0_18px_55px_rgba(20,91,89,.09)] dark:border-[#285951] dark:bg-[#103b37] sm:p-8">
        <div className="flex items-center justify-between border-b border-[#edf3f1] pb-4 dark:border-[#285951]">
          <BrandLogo priority />
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#e8f7f1] px-3 py-1 text-[9px] font-bold uppercase tracking-[.08em] text-[#0d766a] dark:bg-[#1d665c] dark:text-[#9de5cc]">
            <ShieldCheck size={12} /> Server Verified
          </span>
        </div>

        {state.kind === "verifying" && (
          <div className="py-12 text-center">
            <div className="mx-auto size-10 animate-spin rounded-full border-2 border-[#c8e6dc] border-t-[#145b59]" />
            <h1 className="mt-5 text-xl font-bold tracking-[-.03em]">Verifying your payment…</h1>
            <p className="mt-2 text-xs leading-5 text-[#78918c] dark:text-[#afd0c6]">
              We are confirming your Stripe transaction directly with our server. Please do not close this page.
            </p>
          </div>
        )}

        {state.kind === "paid" && (
          <div className="py-6">
            <div className="mx-auto grid size-14 place-items-center rounded-full bg-[#e9faf3] text-[#145b59] dark:bg-[#164c46] dark:text-[#9de5cc]">
              <CheckCircle2 size={28} />
            </div>
            <h1 className="mt-4 text-center text-2xl font-bold tracking-[-.03em]">Payment Confirmed!</h1>
            <p className="mt-2 text-center text-xs leading-5 text-[#78918c] dark:text-[#afd0c6]">
              Thank you! Your booking payment has been verified by Stripe and recorded securely.
            </p>

            {state.result.data && (
              <dl className="mt-6 grid gap-3 rounded-xl border border-[#dce8e3] bg-[#f7fcfa] p-4 text-[11px] dark:border-[#285951] dark:bg-[#0d3935] sm:grid-cols-2">
                <div>
                  <dt className="text-[9px] font-bold uppercase tracking-[.08em] text-[#78918c]">Transaction ID</dt>
                  <dd className="mt-1 font-semibold break-all">#{state.result.data.transactionId || "Recorded"}</dd>
                </div>
                <div>
                  <dt className="text-[9px] font-bold uppercase tracking-[.08em] text-[#78918c]">Booking Number</dt>
                  <dd className="mt-1 font-semibold">#{state.result.data.bookingNumber}</dd>
                </div>
                <div>
                  <dt className="text-[9px] font-bold uppercase tracking-[.08em] text-[#78918c]">Amount Paid</dt>
                  <dd className="mt-1 text-base font-bold text-[#0d766a] dark:text-[#9de5cc]">{formatMoney(state.result.data.amount)}</dd>
                </div>
                <div>
                  <dt className="text-[9px] font-bold uppercase tracking-[.08em] text-[#78918c]">Paid At</dt>
                  <dd className="mt-1 font-semibold">{formatDateTime(state.result.data.paidAt)}</dd>
                </div>
              </dl>
            )}

            <div className="mt-6 flex flex-wrap justify-center gap-2.5">
              {resolvedBookingId && (
                <Link href={`/dashboard/customer/bookings/${encodeURIComponent(resolvedBookingId)}`} className="inline-flex items-center gap-2 rounded-lg bg-[#145b59] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[#0c4947]">
                  <CalendarDays size={14} /> View Booking
                </Link>
              )}
              <Link href="/dashboard/customer/payments" className="inline-flex items-center gap-2 rounded-lg border border-[#cfe5de] px-4 py-2.5 text-xs font-bold text-[#0d766a] transition hover:bg-[#eaf8f3] dark:border-[#2d625b] dark:text-[#9de5cc]">
                <WalletCards size={14} /> Payment History
              </Link>
              <Link href="/dashboard/customer/reviews" className="inline-flex items-center gap-2 rounded-lg border border-[#cfe5de] px-4 py-2.5 text-xs font-bold text-[#0d766a] transition hover:bg-[#eaf8f3] dark:border-[#2d625b] dark:text-[#9de5cc]">
                <Star size={14} /> Leave a Review
              </Link>
            </div>
          </div>
        )}

        {state.kind === "pending" && (
          <div className="py-6 text-center">
            <div className="mx-auto grid size-14 place-items-center rounded-full bg-[#fff8e9] text-[#a4772b] dark:bg-[#493c20] dark:text-[#f2ce7d]">
              <CreditCard size={26} />
            </div>
            <h1 className="mt-4 text-2xl font-bold tracking-[-.03em]">Payment Pending</h1>
            <p className="mt-2 text-xs leading-5 text-[#78918c] dark:text-[#afd0c6]">{state.result.message}</p>
            <div className="mt-6 flex flex-wrap justify-center gap-2.5">
              <button type="button" onClick={() => { setState({ kind: "verifying" }); setCheckNonce((n) => n + 1); }} className="inline-flex items-center gap-2 rounded-lg bg-[#145b59] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[#0c4947]">
                Check status again
              </button>
              <Link href="/dashboard/customer/payments" className="inline-flex items-center gap-2 rounded-lg border border-[#cfe5de] px-4 py-2.5 text-xs font-bold text-[#0d766a] transition hover:bg-[#eaf8f3]">
                Payment History
              </Link>
            </div>
          </div>
        )}

        {(state.kind === "failed" || state.kind === "error") && (
          <div className="py-6 text-center">
            <div className="mx-auto grid size-14 place-items-center rounded-full bg-[#fff3f3] text-[#a44747] dark:bg-[#3d2424] dark:text-[#f2a9a9]">
              <X size={26} />
            </div>
            <h1 className="mt-4 text-2xl font-bold tracking-[-.03em]">
              {state.kind === "failed" ? "Payment Not Completed" : "Verification Issue"}
            </h1>
            <p className="mt-2 text-xs leading-5 text-[#78918c] dark:text-[#afd0c6]">{state.message}</p>
            <div className="mt-6 flex flex-wrap justify-center gap-2.5">
              {resolvedBookingId && (
                <button type="button" onClick={() => void handleRetryPayment()} disabled={isRetrying} className="inline-flex items-center gap-2 rounded-lg bg-[#145b59] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[#0c4947] disabled:opacity-60">
                  <CreditCard size={14} /> {isRetrying ? "Starting checkout..." : "Try payment again"}
                </button>
              )}
              <Link href="/dashboard/customer/bookings" className="inline-flex items-center gap-2 rounded-lg border border-[#cfe5de] px-4 py-2.5 text-xs font-bold text-[#0d766a] transition hover:bg-[#eaf8f3] dark:border-[#2d625b] dark:text-[#9de5cc]">
                <ChevronRight className="rotate-180" size={14} /> Back to My Bookings
              </Link>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
