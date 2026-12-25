import type { Metadata } from "next";
import CustomerExplorePackages from "@/components/dashboard/customer-explore-packages";

export const metadata: Metadata = {
  title: "Explore Packages | Caterza",
  description: "Browse active Caterza catering packages and plan your next event.",
};

export default function Page() {
  return <CustomerExplorePackages />;
}
