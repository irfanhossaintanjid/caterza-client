import type { Metadata } from "next";
import CustomerProfile from "@/components/dashboard/customer-profile";

export const metadata: Metadata = { title: "My Profile | Caterza" };
export default function Page() { return <CustomerProfile />; }
