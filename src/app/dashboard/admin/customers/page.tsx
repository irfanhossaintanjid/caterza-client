import type { Metadata } from "next";
import AdminCustomers from "@/components/dashboard/admin-customers";

export const metadata: Metadata = {
  title: "Manage Customers | Caterza",
  description: "View and manage registered Caterza customer accounts.",
};

export default function Page() {
  return <AdminCustomers />;
}
