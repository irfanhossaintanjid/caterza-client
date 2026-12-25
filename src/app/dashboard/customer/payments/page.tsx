import type { Metadata } from "next";
import CustomerPayments from "@/components/dashboard/customer-payments";

export const metadata: Metadata = { title: "Payment History | Caterza" };
export default function Page() { return <CustomerPayments />; }
