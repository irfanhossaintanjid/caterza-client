import type { Metadata } from "next";
import DashboardAuthGuard from "@/components/dashboard/dashboard-auth-guard";
import CustomerWishlist from "@/components/dashboard/customer-wishlist";

export const metadata: Metadata = {
  title: "My Wishlist | Caterza",
};

export default function Page() {
  return (
    <DashboardAuthGuard role="customer">
      <CustomerWishlist />
    </DashboardAuthGuard>
  );
}