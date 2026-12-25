"use client";

import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  ChefHat,
  ChevronRight,
  Search,
  ShieldCheck,
  Sparkles,
  UsersRound,
  WalletCards,
} from "lucide-react/dist/cjs/lucide-react.js";
import Link from "next/link";
import { useEffect, useState } from "react";
import PackageCard from "@/components/catalog/package-card";
import SiteFooter from "@/components/shared/site-footer";
import SiteHeader from "@/components/shared/site-header";
import { type CatalogCategory, type CatalogPackage, fetchCatalog } from "@/lib/catalog-api";

const images = {
  hero: "https://images.unsplash.com/photo-1555244162-803834f70033?auto=format&fit=crop&w=1200&q=85",
  garden: "https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?auto=format&fit=crop&w=900&q=85",
  table: "https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=1000&q=85",
};

type IconComponent = typeof ShieldCheck;

const benefits: [IconComponent, string, string][] = [
  [ShieldCheck, "Verified catering partners", "Every partner is reviewed for quality, care, and consistency."],
  [WalletCards, "Transparent pricing", "See clear per-person pricing before you make a decision."],
  [CalendarDays, "Flexible packages", "Find menus that fit your date, guest count, and occasion."],
  [UsersRound, "Made for your guests", "Thoughtful options for intimate tables and large celebrations."],
];

const steps: [IconComponent, string, string][] = [
  [Search, "Discover", "Browse packages made for your occasion."],
  [UsersRound, "Compare", "Check menus, service styles, and clear pricing."],
  [CalendarDays, "Book", "Share your details and request your favorite menu."],
  [ChefHat, "Celebrate", "Relax while your caterer takes care of the table."],
];

export default function HomePage() {
  const [dark, setDark] = useState(false);
  const [packages, setPackages] = useState<CatalogPackage[]>([]);
  const [categories, setCategories] = useState<CatalogCategory[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [catalogError, setCatalogError] = useState("");

  useEffect(() => {
    let active = true;

    fetchCatalog({ limit: 6 })
      .then(({ packages: loadedPackages, categories: loadedCategories }) => {
        if (!active) return;
        setPackages(loadedPackages);
        setCategories(loadedCategories);
        setCatalogError("");
      })
      .catch((error: unknown) => {
        if (!active) return;
        setCatalogError(error instanceof Error ? error.message : "Unable to load featured catering services.");
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return <main className={`caterza-home ${dark ? "dark min-h-screen bg-[#102625] text-[#eaf5f0]" : "min-h-screen bg-[#f2f8f7] text-[#193936]"}`}>
    <SiteHeader dark={dark} setDark={setDark} />
    <section className="mx-auto grid max-w-7xl items-center gap-10 px-5 pb-16 pt-14 lg:grid-cols-[.9fr_1.1fr] lg:px-10 lg:pb-20 lg:pt-16"><div><p className="mb-5 inline-flex items-center gap-2 rounded-full bg-[#def7ed] px-3 py-1.5 text-[10px] font-bold uppercase tracking-[.15em] text-[#0b7767] dark:bg-[#124d46] dark:text-[#9fe9d2]"><Sparkles size={12} /> Catering for every occasion</p><h1 className="max-w-xl text-4xl font-bold leading-[1.05] tracking-[-.045em] text-[#0b4440] sm:text-6xl dark:text-white">Find the perfect <span className="text-[#0d8b76] dark:text-[#89dfc3]">catering for every occasion.</span></h1><p className="mt-6 max-w-md text-sm leading-6 text-[#53736e] dark:text-[#acd0c6]">From intimate dinners to unforgettable celebrations, discover trusted caterers and menus made for your kind of moment.</p><div className="mt-8 flex flex-wrap gap-3"><a href="#packages" className="inline-flex items-center gap-2 rounded-full bg-[#0e766a] px-5 py-3 text-xs font-semibold text-white hover:bg-[#095d54]">Explore packages <ArrowRight size={14} /></a><Link href="/contact" className="inline-flex items-center gap-2 rounded-full border border-[#b9ddd3] px-5 py-3 text-xs font-semibold text-[#0d5c54] dark:border-[#34736b] dark:text-[#d1f1e7]"><span className="grid size-5 place-items-center rounded-full bg-[#d9f5eb] text-[#0d766a] dark:bg-[#1e645a]"><ChevronRight size={13} /></span> Talk to a caterer</Link></div></div><div className="relative"><div role="img" aria-label="A beautifully prepared buffet for a special occasion" className="h-[280px] rounded-[24px] bg-cover bg-center shadow-[0_20px_60px_rgba(19,87,77,.16)] sm:h-[360px] lg:h-[400px]" style={{ backgroundImage: `url(${images.hero})` }} /><div className="absolute -bottom-5 left-4 flex items-center gap-3 rounded-2xl border border-white/70 bg-white/95 px-4 py-3 shadow-lg backdrop-blur dark:border-[#2f6b62] dark:bg-[#124a44]/95"><div className="grid size-9 place-items-center rounded-xl bg-[#d8f7eb] text-[#0d766a] dark:bg-[#1f695e] dark:text-[#b4f1dc]"><CheckCircle2 size={18} /></div><div><p className="text-[10px] font-bold text-[#194b46] dark:text-white">Trusted by 2,000+ hosts</p><p className="mt-1 text-[10px] text-[#708f88] dark:text-[#b8ddd2]">Quality menus, clear pricing</p></div></div></div></section>

    <section id="packages" className="bg-white py-16 dark:bg-[#0b3935]"><div className="mx-auto max-w-7xl px-5 lg:px-10"><div className="flex items-end justify-between gap-4"><div><p className="text-[10px] font-bold uppercase tracking-[.17em] text-[#0b8a77]">Curated for you</p><h2 className="mt-2 text-2xl font-bold tracking-[-.03em] sm:text-3xl">Featured catering services</h2><p className="mt-2 text-xs text-[#708c87] dark:text-[#a6c5bc]">Six handpicked packages from our active catering catalog.</p></div><span className="hidden text-[11px] text-[#78918c] sm:block">{isLoading ? "Loading..." : `${packages.length} featured packages`}</span></div><div id="packages-grid" className="mt-7 grid scroll-mt-24 gap-4 sm:grid-cols-2 lg:grid-cols-3">{isLoading && <div className="col-span-full rounded-2xl border border-[#e0efeb] px-6 py-12 text-center"><p className="text-sm font-semibold">Loading featured services from MongoDB...</p></div>}{catalogError && !isLoading && <div className="col-span-full rounded-2xl border border-dashed border-[#e4b8b8] px-6 py-12 text-center"><p className="text-sm font-bold text-[#a44747]">{catalogError}</p><button type="button" onClick={() => window.location.reload()} className="mt-3 text-xs font-semibold text-[#0b766a]">Try again</button></div>}{!isLoading && !catalogError && packages.map((item) => <PackageCard key={item._id} packageItem={item} />)}{!isLoading && !catalogError && packages.length === 0 && <div className="col-span-full rounded-2xl border border-dashed border-[#b9ddd3] px-6 py-12 text-center dark:border-[#34736b]"><p className="text-sm font-bold">No featured catering services are available right now.</p><Link href="/packages" className="mt-3 inline-flex text-xs font-semibold text-[#0b766a]">Browse all services</Link></div>}</div>{!isLoading && !catalogError && packages.length > 0 && <div className="mt-8 text-center"><Link href="/packages" className="inline-flex items-center gap-2 rounded-full bg-[#0e766a] px-5 py-3 text-xs font-semibold text-white hover:bg-[#095d54]">View all catering services <ArrowRight size={14} /></Link></div>}</div></section>

    <section id="occasions" className="py-16"><div className="mx-auto max-w-7xl px-5 lg:px-10"><p className="text-[10px] font-bold uppercase tracking-[.17em] text-[#0b8a77]">One table, many stories</p><h2 className="mt-2 text-2xl font-bold tracking-[-.03em] sm:text-3xl">Find catering for your occasion</h2><div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-5">{categories.length > 0 ? categories.map((item) => <Link href={`/packages?category=${encodeURIComponent(item.name)}`} key={item._id} className="group overflow-hidden rounded-2xl bg-white shadow-sm dark:bg-[#103f3b]"><div role="img" aria-label={item.name} className="h-32 bg-cover bg-center transition duration-500 group-hover:scale-105 sm:h-40" style={{ backgroundImage: `url(${item.image || images.garden})` }} /><div className="p-3"><p className="text-[11px] font-bold">{item.name}</p><p className="mt-1 flex items-center gap-1 text-[10px] text-[#0b8a77]">Explore <ChevronRight size={11} /></p></div></Link>) : <p className="col-span-full text-xs text-[#78918c]">No categories available.</p>}</div></div></section>
    <section id="about" className="bg-[#eaf8f3] py-16 dark:bg-[#0e433e]"><div className="mx-auto max-w-7xl px-5 lg:px-10"><p className="text-[10px] font-bold uppercase tracking-[.17em] text-[#0b8a77]">The Caterza difference</p><h2 className="mt-2 text-2xl font-bold tracking-[-.03em] sm:text-3xl">Why book through Caterza?</h2><div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{benefits.map(([Icon, title, text]) => <div key={title} className="rounded-2xl border border-[#d5eee6] bg-white p-5 dark:border-[#286059] dark:bg-[#124943]"><Icon size={19} className="text-[#0d8876] dark:text-[#91e1c7]" /><h3 className="mt-4 text-sm font-bold">{title}</h3><p className="mt-2 text-[11px] leading-5 text-[#78918c] dark:text-[#aed0c6]">{text}</p></div>)}</div></div></section>
    <section id="how-it-works" className="py-16"><div className="mx-auto max-w-7xl px-5 lg:px-10"><p className="text-[10px] font-bold uppercase tracking-[.17em] text-[#0b8a77]">Planning made simple</p><h2 className="mt-2 text-2xl font-bold tracking-[-.03em] sm:text-3xl">Book your catering in four simple steps</h2><div className="mt-8 grid gap-3 sm:grid-cols-4">{steps.map(([Icon, title, text], index) => <div key={title} className="rounded-2xl border border-[#e1efec] bg-white p-5 dark:border-[#21554f] dark:bg-[#103f3b]"><span className="text-[10px] font-bold text-[#56af9c]">0{index + 1}</span><div className="mt-4 grid size-10 place-items-center rounded-xl bg-[#dff7ed] text-[#0b766a] dark:bg-[#1d665c] dark:text-[#b3eed9]"><Icon size={18} /></div><h3 className="mt-4 text-sm font-bold">{title}</h3><p className="mt-2 text-[11px] leading-5 text-[#78918c] dark:text-[#aed0c6]">{text}</p></div>)}</div></div></section>
    <section id="get-started" className="bg-[#0d514b] py-16 text-white dark:bg-[#0b4541]"><div className="mx-auto grid max-w-7xl items-center gap-8 px-5 lg:grid-cols-[1fr_1fr] lg:px-10"><div><p className="text-[10px] font-bold uppercase tracking-[.17em] text-[#82ddc0]">For catering partners</p><h2 className="mt-3 max-w-md text-3xl font-bold tracking-[-.04em]">Are you a catering business?</h2><p className="mt-4 max-w-md text-xs leading-5 text-[#b5d8cf]">Join Caterza and connect with hosts who are looking for the kind of care, craft, and hospitality you bring to the table.</p><Link href="/contact" className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#79d9bd] px-5 py-3 text-xs font-bold text-[#073b38] hover:bg-[#a1ebd3]">Become a partner <ArrowRight size={14} /></Link></div><div role="img" aria-label="A catering team preparing a shared table" className="h-60 rounded-3xl bg-cover bg-center lg:h-64" style={{ backgroundImage: `url(${images.table})` }} /></div></section>
    <SiteFooter dark={dark} />
  </main>;
}
