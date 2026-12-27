import type { Metadata } from "next";
import ManagerDashboard from "@/components/dashboard/manager-dashboard";
import DashboardAuthGuard from "@/components/dashboard/dashboard-auth-guard";

export const metadata: Metadata = {
  title: "Manager Dashboard | Caterza",
  description: "Manage Caterza catering packages, booking requests, events, and revenue.",
};

export default function Page() {
  return <DashboardAuthGuard role="manager"><ManagerDashboard /></DashboardAuthGuard>;
}
