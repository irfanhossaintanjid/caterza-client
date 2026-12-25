import type { Metadata } from "next";
import CustomerPayments from "@/components/dashboard/customer-payments";

export const metadata: Metadata = {
  title: "Payment History | Caterza",
  description: "View your Caterza catering payment records and transaction history.",
};

export default function Page() {
  return <CustomerPayments />;
}
