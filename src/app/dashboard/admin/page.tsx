import type { Metadata } from "next";
import AdminDashboard from "@/components/dashboard/admin-dashboard";
import DashboardAuthGuard from "@/components/dashboard/dashboard-auth-guard";

export const metadata: Metadata = {
  title: "Admin Dashboard | Caterza",
  description: "Monitor Caterza platform customers, managers, packages, bookings, and revenue.",
};

export default function Page() {
  return <DashboardAuthGuard role="admin"><AdminDashboard /></DashboardAuthGuard>;
}
