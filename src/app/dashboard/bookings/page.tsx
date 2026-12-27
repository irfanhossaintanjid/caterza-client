import type { Metadata } from "next";
import CustomerBookings from "@/components/dashboard/customer-bookings";
import DashboardAuthGuard from "@/components/dashboard/dashboard-auth-guard";

export const metadata: Metadata = {
  title: "My Bookings | Caterza",
  description: "Manage your Caterza catering reservations and upcoming events.",
};

export default function Page() {
  return <DashboardAuthGuard role="customer"><CustomerBookings /></DashboardAuthGuard>;
}
