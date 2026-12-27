import type { Metadata } from "next";
import CustomerPayments from "@/components/dashboard/customer-payments";
import DashboardAuthGuard from "@/components/dashboard/dashboard-auth-guard";

export const metadata: Metadata = { title: "Payment History | Caterza" };
export default function Page() { return <DashboardAuthGuard role="customer"><CustomerPayments /></DashboardAuthGuard>; }
