import type { Metadata } from "next";
import CustomerProfile from "@/components/dashboard/customer-profile";
import DashboardAuthGuard from "@/components/dashboard/dashboard-auth-guard";

export const metadata: Metadata = {
  title: "My Profile | Caterza",
  description: "Update your Caterza personal information and profile photo.",
};

export default function Page() {
  return <DashboardAuthGuard role="customer"><CustomerProfile /></DashboardAuthGuard>;
}
