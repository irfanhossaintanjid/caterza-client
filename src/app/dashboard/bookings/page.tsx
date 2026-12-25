import type { Metadata } from "next";
import CustomerBookings from "@/components/dashboard/customer-bookings";

export const metadata: Metadata = {
  title: "My Bookings | Caterza",
  description: "Manage your Caterza catering reservations and upcoming events.",
};

export default function Page() {
  return <CustomerBookings />;
}
