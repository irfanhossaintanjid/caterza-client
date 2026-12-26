import type { Metadata } from "next";
import ManagerEvents from "@/components/dashboard/manager-events";

export const metadata: Metadata = {
  title: "Events | Caterza",
  description: "Manage confirmed catering events and update their progress.",
};

export default function Page() {
  return <ManagerEvents />;
}
