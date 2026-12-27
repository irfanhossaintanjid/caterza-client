"use client";

import { LockKeyhole } from "lucide-react/dist/cjs/lucide-react.js";
import Link from "next/link";
import PublicPageShell from "@/components/shared/public-page-shell";
import { useAuthSession } from "@/lib/auth-session";

function dashboardPath(role: string | null | undefined) {
  const normalizedRole = role?.trim().toLowerCase();
  if (normalizedRole === "admin") return "/dashboard/admin";
  if (normalizedRole === "manager") return "/dashboard/manager";
  return "/dashboard/customer";
}

function roleLabel(role: string | null | undefined) {
  const normalizedRole = role?.trim().toLowerCase();
  if (normalizedRole === "admin") return "Admin";
  if (normalizedRole === "manager") return "Manager";
  return "Customer";
}

export default function UnauthorizedPage() {
  const { user, isLoading } = useAuthSession();
  const dashboardHref = user ? dashboardPath(user.role) : "/dashboard";

  return (
    <PublicPageShell className="caterza-unauthorized">
      <section className="relative overflow-hidden">
        <div aria-hidden="true" className="pointer-events-none absolute -right-24 -top-24 size-72 rounded-full border border-[#145b59]/10 dark:border-[#62c6a5]/10" />
        <div aria-hidden="true" className="pointer-events-none absolute -bottom-32 -left-24 size-80 rounded-full border border-[#145b59]/10 dark:border-[#62c6a5]/10" />

        <div className="relative mx-auto flex max-w-3xl flex-col items-center px-5 py-20 text-center sm:py-24">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#e6d6c8] bg-[#fff8f0] px-3 py-1.5 text-[10px] font-bold uppercase tracking-[.16em] text-[#9a5b24] dark:border-[#5b4a35] dark:bg-[#3a2f22] dark:text-[#f0c48f]">
            <LockKeyhole size={13} /> Access restricted
          </span>
          <p className="mt-7 text-[clamp(4.5rem,14vw,8rem)] font-bold leading-none tracking-[-.08em] text-[#145b59] dark:text-[#62c6a5]">401</p>
          <h1 className="mt-3 text-3xl font-bold tracking-[-.04em] sm:text-4xl">Unauthorized Access</h1>
          <p className="mt-4 max-w-xl text-sm leading-7 text-[#526d67] dark:text-[#b8d0c7]">You don’t have permission to open this page. Sign in with the right Caterza account, or return to a page you can access.</p>

          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/" className="caterza-button-primary">Back to Home</Link>
            <Link href={dashboardHref} className="caterza-button-secondary">Go to Dashboard</Link>
          </div>

          {!isLoading && user && (
            <p className="mt-5 text-[11px] text-[#78918c] dark:text-[#a9c9c0]">Signed in as {user.email || "Caterza user"} · {roleLabel(user.role)}</p>
          )}
          {!isLoading && !user && (
            <p className="mt-5 text-[11px] text-[#78918c] dark:text-[#a9c9c0]">Already have an account? <Link href="/login?callbackUrl=%2Fdashboard" className="font-bold text-[#145b59] hover:underline dark:text-[#83dfc2]">Sign In</Link> or <Link href="/register" className="font-bold text-[#145b59] hover:underline dark:text-[#83dfc2]">Create an account</Link></p>
          )}
        </div>
      </section>
    </PublicPageShell>
  );
}
