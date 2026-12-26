import type { Metadata } from "next";
import AdminPackages from "@/components/dashboard/admin-packages";

export const metadata: Metadata = {
  title: "Manage Packages | Caterza",
  description: "Review and manage Caterza catering packages across the platform.",
};

export default function Page() {
  return <AdminPackages />;
}
