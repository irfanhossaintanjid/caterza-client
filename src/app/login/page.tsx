import type { Metadata } from "next";
import LoginPage from "@/components/auth/login-page";

export const metadata: Metadata = {
  title: "Login | Caterza",
  description: "Sign in to manage your Caterza catering experience.",
};

export default function Page() {
  return <LoginPage />;
}
