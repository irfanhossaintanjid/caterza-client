import type { Metadata } from "next";
import CustomerReviews from "@/components/dashboard/customer-reviews";

export const metadata: Metadata = { title: "My Reviews | Caterza" };
export default function Page() { return <CustomerReviews />; }
