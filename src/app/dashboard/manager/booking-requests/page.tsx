import type { Metadata } from "next";
import ManagerBookingRequests from "@/components/dashboard/manager-booking-requests";
import DashboardAuthGuard from "@/components/dashboard/dashboard-auth-guard";

export const metadata: Metadata = {
  title: "Booking Requests | Caterza",
  description: "Review and manage customer catering booking requests.",
};

export default function Page() {
  return <DashboardAuthGuard role="manager"><ManagerBookingRequests /></DashboardAuthGuard>;
}
