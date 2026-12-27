import type { Metadata } from "next";
import ManagerBusinessProfile from "@/components/dashboard/manager-business-profile";
import DashboardAuthGuard from "@/components/dashboard/dashboard-auth-guard";

export const metadata: Metadata = {
  title: "Business Profile | Caterza",
  description: "Manage your Caterza business profile and manager information.",
};

export default function Page() {
  return <DashboardAuthGuard role="manager"><ManagerBusinessProfile /></DashboardAuthGuard>;
}
