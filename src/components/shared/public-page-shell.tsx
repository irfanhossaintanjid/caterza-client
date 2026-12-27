"use client";

import { useState, type ReactNode } from "react";
import SiteFooter from "./site-footer";
import SiteHeader from "./site-header";

export default function PublicPageShell({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  const [dark, setDark] = useState(false);
  const themeClass = dark ? "dark bg-[#102625] text-[#eaf5f0]" : "bg-[#f2f8f7] text-[#193936]";

  return (
    <main className={`${className} ${themeClass} flex min-h-screen flex-col`}>
      <SiteHeader dark={dark} setDark={setDark} />
      <div className="flex-1">{children}</div>
      <SiteFooter dark={dark} />
    </main>
  );
}
