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
      .then((loadedPackage) => { if (active) setPackageItem(loadedPackage); })
      .catch((requestError: unknown) => { if (active) setError(requestError instanceof Error ? requestError.message : "Unable to load this package."); })
      .finally(() => { if (active) setIsLoading(false); });
    return () => { active = false; };
  }, [id]);

  return (
    <main className={`caterza-package-details ${dark ? "dark min-h-screen bg-[#102625] text-[#eaf5f0]" : "min-h-screen bg-[#f2f8f7] text-[#193936]"}`}>
      <SiteHeader dark={dark} setDark={setDark} />
      <section className="py-12 lg:py-16"><div className="mx-auto max-w-6xl px-5 lg:px-10"><Link href="/packages" className="inline-flex items-center gap-2 text-xs font-bold text-[#145b59] dark:text-[#62c6a5]"><ChevronRight className="rotate-180" size={14} /> Back to catering services</Link>
        {isLoading && <div className="mt-8 border border-[#dce8e3] bg-white px-6 py-20 text-center dark:border-[#31544b] dark:bg-[#1a3c3a]"><p className="text-sm font-semibold">Loading package details...</p></div>}
        {error && !isLoading && <div className="mt-8 border border-dashed border-[#e4b8b8] bg-white px-6 py-20 text-center dark:bg-[#1a3c3a]"><p className="text-sm font-bold text-[#a44747]">{error}</p><Link href="/packages" className="mt-4 inline-flex text-xs font-semibold text-[#145b59]">Browse all packages</Link></div>}
        {packageItem && !isLoading && <div className="mt-8 grid gap-10 lg:grid-cols-[1.05fr_.95fr] lg:items-start"><div><div role="img" aria-label={packageItem.name} className="caterza-image aspect-[4/3] bg-cover bg-center" style={{ backgroundImage: `url(${packageItem.image || fallbackImage})` }} /><p className="mt-3 text-[10px] uppercase tracking-[.14em] text-[#78918c] dark:text-[#b8d0c7]">A Caterza package for memorable gatherings</p></div><div><p className="caterza-eyebrow">{packageItem.category}</p><h1 className="mt-3 text-[clamp(2.4rem,5vw,4.4rem)] font-semibold leading-[.98] tracking-[-.06em]">{packageItem.name}</h1><p className="mt-6 max-w-xl text-sm leading-7 text-[#526d67] dark:text-[#b8d0c7]">{packageItem.description}</p><div className="mt-8 grid border-y border-[#dce8e3] py-4 dark:border-[#31544b] sm:grid-cols-2"><div className="flex items-center gap-3 border-b border-[#dce8e3] py-3 sm:border-b-0 sm:border-r sm:pr-5 dark:border-[#31544b]"><CalendarDays size={18} className="text-[#145b59] dark:text-[#62c6a5]" /><div><p className="text-[10px] text-[#78918c] dark:text-[#b8d0c7]">Price per person</p><p className="mt-1 text-lg font-semibold text-[#145b59] dark:text-[#62c6a5]">৳{packageItem.pricePerPerson.toLocaleString()}</p></div></div><div className="flex items-center gap-3 py-3 sm:pl-5"><UsersRound size={18} className="text-[#145b59] dark:text-[#62c6a5]" /><div><p className="text-[10px] text-[#78918c] dark:text-[#b8d0c7]">Minimum guests</p><p className="mt-1 text-lg font-semibold text-[#145b59] dark:text-[#62c6a5]">{packageItem.minGuests ?? "Contact us"}</p></div></div></div><h2 className="mt-9 text-lg font-semibold">What’s included</h2><div className="mt-4 divide-y divide-[#dce8e3] border-y border-[#dce8e3] dark:divide-[#31544b] dark:border-[#31544b]">{packageItem.menuItems.map((menuItem) => <div key={menuItem._id ?? menuItem.name} className="flex items-start gap-3 py-3 text-xs text-[#526d67] dark:text-[#b8d0c7]"><CheckCircle2 size={15} className="mt-0.5 shrink-0 text-[#145b59] dark:text-[#62c6a5]" /><span><strong className="text-[#193936] dark:text-[#eaf5f0]">{menuItem.name}</strong>{menuItem.description ? ` — ${menuItem.description}` : ""}</span></div>)}</div><Link href={`/dashboard/customer/bookings/new?packageId=${encodeURIComponent(packageItem._id)}`} className="caterza-button-primary mt-8">Book this package <ChevronRight size={15} /></Link></div></div>}
      </div></section>
      <SiteFooter dark={dark} />
    </main>
  );
}
