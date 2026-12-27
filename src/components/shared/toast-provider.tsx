"use client";

import { Toaster } from "sonner";

export default function ToastProvider() {
  return (
    <Toaster
      position="top-right"
      closeButton
      richColors
      theme="system"
      toastOptions={{
        duration: 4_000,
        classNames: {
          toast: "border-[#dce8e3] shadow-[0_10px_30px_rgba(20,91,89,.14)]",
          title: "text-[12px] font-semibold",
          description: "text-[11px]",
        },
      }}
    />
  );
}
