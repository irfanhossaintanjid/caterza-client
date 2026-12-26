import type { Metadata } from "next";
import AdminCategories from "@/components/dashboard/admin-categories";

export const metadata: Metadata = {
  title: "Manage Categories | Caterza",
  description: "Organize Caterza catering service categories across the platform.",
};

export default function Page() {
  return <AdminCategories />;
}
