import type { Metadata } from "next";
import ManagerPackages from "@/components/dashboard/manager-packages";

export const metadata: Metadata = {
  title: "My Catering Packages | Caterza",
  description: "Manage your Caterza catering packages and included menus.",
};

export default function Page() {
  return <ManagerPackages />;
}
