import type { Metadata } from "next";
import { Suspense } from "react";
import CustomerPaymentResult from "@/components/dashboard/customer-payment-result";
import DashboardAuthGuard from "@/components/dashboard/dashboard-auth-guard";

export const metadata: Metadata = { title: "Payment Verification | Caterza" };

export default function Page() {
  return (
    <DashboardAuthGuard role="customer">
      <Suspense
        fallback={
          <main className="grid min-h-screen place-items-center bg-[#f2f8f7] px-6 text-center text-[#193936] dark:bg-[#102625] dark:text-[#eaf5f0]">
            <div>
              <div className="mx-auto size-8 animate-spin rounded-full border-2 border-[#c8e6dc] border-t-[#145b59]" />
              <p className="mt-4 text-sm font-semibold">Loading payment status…</p>
            </div>
          </main>
        }
      >
        <CustomerPaymentResult />
      </Suspense>
    </DashboardAuthGuard>
  );
}
