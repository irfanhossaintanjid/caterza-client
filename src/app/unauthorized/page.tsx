import type { Metadata } from "next";
import UnauthorizedPage from "@/components/shared/unauthorized-page";

export const metadata: Metadata = {
  title: "Unauthorized Access | Caterza",
  description: "You do not have permission to access this page.",
};

export default function Page() {
  return <UnauthorizedPage />;
}
