import type { Metadata } from "next";
import ManagerPackages from "@/components/dashboard/manager-packages";
import DashboardAuthGuard from "@/components/dashboard/dashboard-auth-guard";

export const metadata: Metadata = {
  title: "My Catering Packages | Caterza",
  description: "Manage your Caterza catering packages and included menus.",
};

export default function Page() {
  return <DashboardAuthGuard role="manager"><ManagerPackages /></DashboardAuthGuard>;
}
