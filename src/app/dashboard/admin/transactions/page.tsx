import type { Metadata } from "next";
import AdminTransactions from "@/components/dashboard/admin-transactions";
import DashboardAuthGuard from "@/components/dashboard/dashboard-auth-guard";

export const metadata: Metadata = {
  title: "Manage Transactions | Caterza",
  description: "Monitor Caterza payment activities and transaction records.",
};

export default function Page() {
  return <DashboardAuthGuard role="admin"><AdminTransactions /></DashboardAuthGuard>;
}
