import type { Metadata } from "next";
import CustomerProfile from "@/components/dashboard/customer-profile";
import DashboardAuthGuard from "@/components/dashboard/dashboard-auth-guard";

export const metadata: Metadata = { title: "My Profile | Caterza" };
export default function Page() { return <DashboardAuthGuard role="customer"><CustomerProfile /></DashboardAuthGuard>; }
