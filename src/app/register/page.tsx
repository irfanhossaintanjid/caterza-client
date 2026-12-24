import type { Metadata } from "next";
import RegisterPage from "@/components/auth/register-page";

export const metadata: Metadata = {
  title: "Create Your Account | Caterza",
  description: "Create a Caterza customer account and start planning memorable events.",
};

export default function Page() {
  return <RegisterPage />;
}
