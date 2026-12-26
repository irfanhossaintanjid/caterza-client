import type { Metadata } from "next";
import AdminBookings from "@/components/dashboard/admin-bookings";

export const metadata: Metadata = {
  title: "Manage Bookings | Caterza",
  description: "Monitor all Caterza customer bookings and catering events.",
};

export default function Page() {
  return <AdminBookings />;
}
