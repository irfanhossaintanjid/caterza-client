import type { Metadata } from "next";
import AdminManagers from "@/components/dashboard/admin-managers";
import DashboardAuthGuard from "@/components/dashboard/dashboard-auth-guard";

export const metadata: Metadata = {
  title: "Manage Managers | Caterza",
  description: "Review and manage Caterza catering manager accounts.",
};

export default function Page() {
  return <DashboardAuthGuard role="admin"><AdminManagers /></DashboardAuthGuard>;
}
