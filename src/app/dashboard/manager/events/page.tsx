import type { Metadata } from "next";
import ManagerEvents from "@/components/dashboard/manager-events";
import DashboardAuthGuard from "@/components/dashboard/dashboard-auth-guard";

export const metadata: Metadata = {
  title: "Events | Caterza",
  description: "Manage confirmed catering events and update their progress.",
};

export default function Page() {
  return <DashboardAuthGuard role="manager"><ManagerEvents /></DashboardAuthGuard>;
}
