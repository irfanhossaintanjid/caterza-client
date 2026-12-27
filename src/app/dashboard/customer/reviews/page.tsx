import type { Metadata } from "next";
import CustomerReviews from "@/components/dashboard/customer-reviews";
import DashboardAuthGuard from "@/components/dashboard/dashboard-auth-guard";

export const metadata: Metadata = { title: "My Reviews | Caterza" };
export default function Page() { return <DashboardAuthGuard role="customer"><CustomerReviews /></DashboardAuthGuard>; }
