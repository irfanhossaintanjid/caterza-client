import type { Metadata } from "next";
import AdminCategories from "@/components/dashboard/admin-categories";
import DashboardAuthGuard from "@/components/dashboard/dashboard-auth-guard";

export const metadata: Metadata = {
  title: "Manage Categories | Caterza",
  description: "Organize Caterza catering service categories across the platform.",
};

export default function Page() {
  return <DashboardAuthGuard role="admin"><AdminCategories /></DashboardAuthGuard>;
}
