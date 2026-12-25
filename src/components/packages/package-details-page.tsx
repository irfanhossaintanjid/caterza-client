"use client";

import { CalendarDays, CheckCircle2, ChevronRight, UsersRound } from "lucide-react/dist/cjs/lucide-react.js";
import Link from "next/link";
import { useEffect, useState } from "react";
import SiteFooter from "@/components/shared/site-footer";
import SiteHeader from "@/components/shared/site-header";
import { type CatalogPackage, fetchPackageById } from "@/lib/catalog-api";

const fallbackImage = "https://images.unsplash.com/photo-1555244162-803834f70033?auto=format&fit=crop&w=1200&q=85";

export default function PackageDetailsPage({ id }: { id: string }) {
  const [dark, setDark] = useState(false);
  const [packageItem, setPackageItem] = useState<CatalogPackage | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    fetchPackageById(id)
      .then((loadedPackage) => {
        if (!active) return;
        setPackageItem(loadedPackage);
      })
      .catch((requestError: unknown) => {
        if (!active) return;
        setError(requestError instanceof Error ? requestError.message : "Unable to load this package.");
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id]);

  return <main className={`caterza-package-details ${dark ? "dark min-h-screen bg-[#102625] text-[#eaf5f0]" : "min-h-screen bg-[#f2f8f7] text-[#193936]"}`}>
    <SiteHeader dark={dark} setDark={setDark} />
    <section className="py-14"><div className="mx-auto max-w-5xl px-5 lg:px-10"><Link href="/packages" className="inline-flex items-center gap-2 text-xs font-semibold text-[#0b766a]"><ChevronRight className="rotate-180" size={14} /> Back to catering services</Link>{isLoading && <div className="mt-8 rounded-3xl border border-[#e0efeb] bg-white px-6 py-20 text-center dark:border-[#23544e] dark:bg-[#103f3b]"><p className="text-sm font-semibold">Loading package details...</p></div>}{error && !isLoading && <div className="mt-8 rounded-3xl border border-dashed border-[#e4b8b8] bg-white px-6 py-20 text-center dark:bg-[#103f3b]"><p className="text-sm font-bold text-[#a44747]">{error}</p><Link href="/packages" className="mt-4 inline-flex text-xs font-semibold text-[#0b766a]">Browse all packages</Link></div>}{packageItem && !isLoading && <div className="mt-8 overflow-hidden rounded-3xl border border-[#e0efeb] bg-white shadow-[0_15px_50px_rgba(26,90,80,.07)] dark:border-[#23544e] dark:bg-[#103f3b]"><div className="grid lg:grid-cols-[1.05fr_.95fr]"><div role="img" aria-label={packageItem.name} className="min-h-[300px] bg-cover bg-center lg:min-h-full" style={{ backgroundImage: `url(${packageItem.image || fallbackImage})` }} /><div className="p-6 sm:p-10"><span className="rounded-full bg-[#e5f7f0] px-2 py-1 text-[9px] font-semibold text-[#178371] dark:bg-[#19584f] dark:text-[#b6efdc]">{packageItem.category}</span><h1 className="mt-5 text-3xl font-bold tracking-[-.04em] sm:text-5xl">{packageItem.name}</h1><p className="mt-5 text-sm leading-7 text-[#708c87] dark:text-[#a9c9c0]">{packageItem.description}</p><div className="mt-7 grid gap-3 sm:grid-cols-2"><div className="rounded-2xl bg-[#eaf8f3] p-4 dark:bg-[#124943]"><CalendarDays size={18} className="text-[#0b766a]" /><p className="mt-3 text-[10px] text-[#78918c] dark:text-[#b0d0c6]">Price per person</p><p className="mt-1 text-lg font-bold text-[#0d766a] dark:text-[#9de5cc]">৳{packageItem.pricePerPerson.toLocaleString()}</p></div><div className="rounded-2xl bg-[#eaf8f3] p-4 dark:bg-[#124943]"><UsersRound size={18} className="text-[#0b766a]" /><p className="mt-3 text-[10px] text-[#78918c] dark:text-[#b0d0c6]">Minimum guests</p><p className="mt-1 text-lg font-bold text-[#0d766a] dark:text-[#9de5cc]">{packageItem.minGuests ?? "Contact us"}</p></div></div><h2 className="mt-8 text-lg font-bold">What’s included</h2><div className="mt-4 grid gap-2 sm:grid-cols-2">{packageItem.menuItems.map((menuItem) => <div key={menuItem._id ?? menuItem.name} className="flex items-start gap-2 text-xs text-[#64847c] dark:text-[#b0d0c6]"><CheckCircle2 size={14} className="mt-0.5 shrink-0 text-[#0b8a77]" /><span><strong className="text-[#244f49] dark:text-white">{menuItem.name}</strong>{menuItem.description ? ` — ${menuItem.description}` : ""}</span></div>)}</div><Link href={`/dashboard/customer/bookings/new?packageId=${encodeURIComponent(packageItem._id)}`} className="mt-8 inline-flex items-center justify-center rounded-full bg-[#0e766a] px-5 py-3 text-xs font-semibold text-white hover:bg-[#095d54]">Book this package</Link></div></div></div>}</div></section>
      <SiteFooter dark={dark} />
  </main>;
}
