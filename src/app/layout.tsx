import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import CaterzaAIAssistant from "@/components/chatbot/caterza-ai-assistant";
import ToastProvider from "@/components/shared/toast-provider";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Caterza — Catering for every special moment",
  description: "Discover trusted catering partners and plan your next unforgettable event with Caterza.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        {children}
        <CaterzaAIAssistant />
        <ToastProvider />
      </body>
    </html>
  );
}
