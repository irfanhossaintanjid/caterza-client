import type { Metadata } from "next";
import AdminDashboard from "@/components/dashboard/admin-dashboard";

export const metadata: Metadata = {
  title: "Admin Dashboard | Caterza",
  description: "Monitor Caterza platform customers, managers, packages, bookings, and revenue.",
};

export default function Page() {
  return <AdminDashboard />;
}
