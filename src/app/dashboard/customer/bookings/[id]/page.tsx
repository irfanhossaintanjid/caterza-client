import type { Metadata } from "next";
import CustomerBookingDetails from "@/components/dashboard/customer-booking-details";

export const metadata: Metadata = { title: "Booking Details | Caterza" };
export const instant = false;
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <CustomerBookingDetails id={id} />;
}
