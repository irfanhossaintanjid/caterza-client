import type { Metadata } from "next";
import AdminCustomers from "@/components/dashboard/admin-customers";
import DashboardAuthGuard from "@/components/dashboard/dashboard-auth-guard";

export const metadata: Metadata = {
  title: "Manage Users | Caterza",
  description: "View and manage registered Caterza user accounts.",
};

export default function Page() {
  return <DashboardAuthGuard role="admin"><AdminCustomers /></DashboardAuthGuard>;
}
