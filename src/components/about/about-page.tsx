"use client";

import { CalendarDays, ChefHat, ShieldCheck, UsersRound } from "lucide-react/dist/cjs/lucide-react.js";
import { useState } from "react";
import SiteFooter from "@/components/shared/site-footer";
import SiteHeader from "@/components/shared/site-header";

const values = [
  [ShieldCheck, "Trusted quality", "We help hosts discover active catering partners and menus they can feel confident sharing."],
  [ChefHat, "Thoughtful menus", "Every package is presented with clear pricing and the details guests need to choose well."],
  [CalendarDays, "Simple planning", "Caterza keeps the journey from first idea to event day clear, practical, and welcoming."],
  [UsersRound, "Made for people", "From intimate family gatherings to large celebrations, every table deserves care."],
] as const;

export default function AboutPage() {
  const [dark, setDark] = useState(false);

  return <main className="min-h-screen bg-[#f5fbf9] text-[#0b3f3b] dark:bg-[#092f2c] dark:text-[#effff9]
  "><SiteHeader dark={dark} setDark={setDark} /><section className="bg-[#0d514b] py-20 text-white dark:bg-[#0b4541]"><div className="mx-auto max-w-4xl px-5 text-center lg:px-10"><p className="text-[10px] font-bold uppercase tracking-[.17em] text-[#82ddc0]">About Caterza</p><h1 className="mt-4 text-4xl font-bold tracking-[-.04em] sm:text-6xl">Made for meaningful moments.</h1><p className="mx-auto mt-5 max-w-2xl text-sm leading-7 text-[#c2e4db]">Caterza brings hosts and catering partners together around thoughtfully planned food, clear choices, and memorable celebrations.</p></div></section><section className="py-16"><div className="mx-auto max-w-7xl px-5 lg:px-10"><div className="max-w-2xl"><p className="text-[10px] font-bold uppercase tracking-[.17em] text-[#0b8a77]">Why we’re here</p><h2 className="mt-2 text-3xl font-bold tracking-[-.03em]">Good food makes room for good memories.</h2><p className="mt-5 text-sm leading-7 text-[#708c87] dark:text-[#a9c9c0]">Planning an event should feel exciting, not overwhelming. Caterza makes it easier to discover packages that fit your occasion, compare what’s included, and connect with a catering team that cares about the table they create.</p></div><div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{values.map(([Icon, title, description]) => <div key={title} className="rounded-2xl border border-[#d5eee6] bg-white p-5 dark:border-[#286059] dark:bg-[#124943]"><Icon size={19} className="text-[#0d8876] dark:text-[#91e1c7]" /><h3 className="mt-4 text-sm font-bold">{title}</h3><p className="mt-2 text-[11px] leading-5 text-[#78918c] dark:text-[#aed0c6]">{description}</p></div>)}</div></div></section><SiteFooter dark={dark} /></main>;
}
