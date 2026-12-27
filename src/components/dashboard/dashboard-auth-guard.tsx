"use client";

import { ReactNode, useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuthSession } from "@/lib/auth-session";

export type DashboardRole = "admin" | "manager" | "customer";

function normalizeRole(role: string | null | undefined): DashboardRole | null {
  const normalized = role?.trim().toLowerCase();
  if (normalized === "admin" || normalized === "manager" || normalized === "customer") return normalized;
  return null;
}

function dashboardHome(role: DashboardRole | null) {
  if (role === "admin") return "/dashboard/admin";
  if (role === "manager") return "/dashboard/manager";
  if (role === "customer") return "/dashboard/customer";
  return "/";
}

export default function DashboardAuthGuard({
  role,
  children,
}: {
  role: DashboardRole;
  children: ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, isLoading } = useAuthSession();
  const callbackUrl = pathname || "/";
  const currentRole = normalizeRole(user?.role);

  useEffect(() => {
    const handleExpiredSession = () => {
      router.replace(`/login?callbackUrl=${encodeURIComponent(callbackUrl)}`);
    };

    window.addEventListener("caterza:auth-expired", handleExpiredSession);
    return () => window.removeEventListener("caterza:auth-expired", handleExpiredSession);
  }, [callbackUrl, router]);

  useEffect(() => {
    if (isLoading) return;

    if (!user) {
      router.replace(`/login?callbackUrl=${encodeURIComponent(callbackUrl)}`);
      return;
    }

    if (currentRole !== role) {
      router.replace(dashboardHome(currentRole));
    }
  }, [callbackUrl, currentRole, isLoading, role, router, user]);

  if (isLoading || !user || currentRole !== role) {
    return (
      <main className="grid min-h-screen place-items-center bg-[#f2f8f7] px-6 text-center text-[#193936] dark:bg-[#102625] dark:text-[#eaf5f0]">
        <div>
          <div className="mx-auto size-8 animate-spin rounded-full border-2 border-[#c8e6dc] border-t-[#145b59] dark:border-[#31544b] dark:border-t-[#62c6a5]" />
          <p className="mt-4 text-sm font-semibold">Checking your Caterza session…</p>
        </div>
      </main>
    );
  }

  return <>{children}</>;
}
