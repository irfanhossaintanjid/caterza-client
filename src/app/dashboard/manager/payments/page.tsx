import type { Metadata } from "next";
import ManagerPayments from "@/components/dashboard/manager-payments";
import DashboardAuthGuard from "@/components/dashboard/dashboard-auth-guard";

export const metadata: Metadata = {
  title: "Payments & Revenue | Caterza",
  description: "Monitor manager-owned payment transactions and completed events awaiting customer payment.",
};

export default function Page() {
  return <DashboardAuthGuard role="manager"><ManagerPayments /></DashboardAuthGuard>;
}
