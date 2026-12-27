import type { Metadata } from "next";
import AdminPackages from "@/components/dashboard/admin-packages";
import DashboardAuthGuard from "@/components/dashboard/dashboard-auth-guard";

export const metadata: Metadata = {
  title: "Manage Packages | Caterza",
  description: "Review and manage Caterza catering packages across the platform.",
};

export default function Page() {
  return <DashboardAuthGuard role="admin"><AdminPackages /></DashboardAuthGuard>;
}
