import type { Metadata } from "next";
import CustomerBookingCreate from "@/components/dashboard/customer-booking-create";
import DashboardAuthGuard from "@/components/dashboard/dashboard-auth-guard";

export const metadata: Metadata = { title: "Create Booking | Caterza" };
export default function Page() { return <DashboardAuthGuard role="customer"><CustomerBookingCreate /></DashboardAuthGuard>; }
