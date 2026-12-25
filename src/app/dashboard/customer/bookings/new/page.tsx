import type { Metadata } from "next";
import CustomerBookingCreate from "@/components/dashboard/customer-booking-create";

export const metadata: Metadata = { title: "Create Booking | Caterza" };
export default function Page() { return <CustomerBookingCreate />; }
