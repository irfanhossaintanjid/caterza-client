import type { Metadata } from "next";
import CustomerProfile from "@/components/dashboard/customer-profile";

export const metadata: Metadata = {
  title: "My Profile | Caterza",
  description: "Update your Caterza personal information and profile photo.",
};

export default function Page() {
  return <CustomerProfile />;
}
