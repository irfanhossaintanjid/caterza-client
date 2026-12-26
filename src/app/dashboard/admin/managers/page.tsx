import type { Metadata } from "next";
import AdminManagers from "@/components/dashboard/admin-managers";

export const metadata: Metadata = {
  title: "Manage Managers | Caterza",
  description: "Review and manage Caterza catering manager accounts.",
};

export default function Page() {
  return <AdminManagers />;
}
