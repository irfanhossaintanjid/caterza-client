import type { Metadata } from "next";
import CustomerExplorePackages from "@/components/dashboard/customer-explore-packages";
import DashboardAuthGuard from "@/components/dashboard/dashboard-auth-guard";

export const metadata: Metadata = { title: "Explore Packages | Caterza" };
export default function Page() { return <DashboardAuthGuard role="customer"><CustomerExplorePackages /></DashboardAuthGuard>; }
