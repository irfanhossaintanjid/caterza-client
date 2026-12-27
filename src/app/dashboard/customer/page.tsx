import type { Metadata } from "next";
import CustomerDashboard from "@/components/dashboard/customer-dashboard";
import DashboardAuthGuard from "@/components/dashboard/dashboard-auth-guard";

export const metadata: Metadata = { title: "Customer Dashboard | Caterza" };
export default function Page() { return <DashboardAuthGuard role="customer"><CustomerDashboard /></DashboardAuthGuard>; }
