import type { Metadata } from "next";
import CustomerExplorePackages from "@/components/dashboard/customer-explore-packages";

export const metadata: Metadata = { title: "Explore Packages | Caterza" };
export default function Page() { return <CustomerExplorePackages />; }
