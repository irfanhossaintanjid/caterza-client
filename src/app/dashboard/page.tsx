import type { Metadata } from "next";
import CustomerDashboard from "@/components/dashboard/customer-dashboard";

export const metadata: Metadata = {
  title: "Customer Dashboard | Caterza",
  description: "Track your Caterza bookings, payments, and event progress.",
};

export default function Page() {
  return <CustomerDashboard />;
}
