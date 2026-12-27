"use client";

import { AlertTriangle, RefreshCw } from "lucide-react/dist/cjs/lucide-react.js";
import Link from "next/link";
import { useEffect } from "react";
import BrandLogo from "@/components/shared/brand-logo";

function readErrorDigest(error: unknown) {
  if (typeof error === "object" && error !== null && "digest" in error) {
    const digest = (error as { digest?: unknown }).digest;
    if (typeof digest === "string" && digest.trim()) return digest;
  }

  return null;
}

export default function ErrorPage({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    console.error("Caterza application error:", error);
  }, [error]);

  const digest = readErrorDigest(error);

  return (
    <main className="relative grid min-h-screen place-items-center overflow-hidden bg-[#f2f8f7] px-5 py-12 text-[#193936] dark:bg-[#102625] dark:text-[#eaf5f0]">
      <div aria-hidden="true" className="pointer-events-none absolute -right-24 -top-24 size-72 rounded-full border border-[#145b59]/10" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-32 -left-24 size-80 rounded-full border border-[#145b59]/10" />

      <div className="relative w-full max-w-xl text-center">
        <BrandLogo priority />

        <div className="mt-8 rounded-2xl border border-[#dce8e3] bg-white p-7 shadow-[0_16px_45px_rgba(20,91,89,.08)] sm:p-10">
          <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-[#fff1f1] text-[#b14f4f]">
            <AlertTriangle size={26} />
          </span>
          <p className="mt-5 text-[10px] font-bold uppercase tracking-[.18em] text-[#b14f4f]">Something went wrong</p>
          <h1 className="mt-2 text-2xl font-bold tracking-[-.035em] sm:text-3xl">We couldn’t finish loading this page</h1>
          <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-[#526d67]">An unexpected error interrupted your visit. Your data is safe — try again, or head back to the home page.</p>

          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <button type="button" onClick={() => retry()} className="caterza-button-primary">
              <RefreshCw size={14} /> Try Again
            </button>
            <Link href="/" className="caterza-button-secondary">Back to Home</Link>
          </div>

          {digest && <p className="mt-5 text-[10px] text-[#78918c]">Reference: {digest}</p>}
        </div>

        <p className="mt-5 text-[10px] text-[#78918c]">If the problem continues, please contact Caterza support.</p>
      </div>
    </main>
  );
}
