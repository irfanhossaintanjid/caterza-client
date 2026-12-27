import type { Metadata } from "next";
import CustomerBookings from "@/components/dashboard/customer-bookings";
import DashboardAuthGuard from "@/components/dashboard/dashboard-auth-guard";

export const metadata: Metadata = { title: "My Bookings | Caterza" };
export default function Page() { return <DashboardAuthGuard role="customer"><CustomerBookings /></DashboardAuthGuard>; }
