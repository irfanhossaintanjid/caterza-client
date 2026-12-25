import type { Metadata } from "next";
import CustomerDashboard from "@/components/dashboard/customer-dashboard";

export const metadata: Metadata = { title: "Customer Dashboard | Caterza" };
export default function Page() { return <CustomerDashboard />; }
