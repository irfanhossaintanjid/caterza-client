import type { Metadata } from "next";
import ManagerPackageCreate from "@/components/dashboard/manager-package-create";
import DashboardAuthGuard from "@/components/dashboard/dashboard-auth-guard";

export const metadata: Metadata = {
  title: "Create New Package | Caterza",
  description: "Create a new catering package for your Caterza business.",
};

export default function Page() {
  return <DashboardAuthGuard role="manager"><ManagerPackageCreate /></DashboardAuthGuard>;
}
