"use client";

import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  ChefHat,
  ChevronDown,
  ChevronRight,
  Filter,
  Menu,
  Moon,
  Search,
  ShieldCheck,
  Sparkles,
  Sun,
  UsersRound,
  WalletCards,
  X,
} from "lucide-react/dist/cjs/lucide-react.js";
import Link from "next/link";
import { type FormEvent, useEffect, useMemo, useState } from "react";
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

function Logo({ inverse = false }: { inverse?: boolean }) {
  return (
    <Link href="/" className={`inline-flex items-center gap-2 text-sm font-bold tracking-tight ${inverse ? "text-white" : "text-[#0d4945]"}`}>
      <span className={`grid size-7 place-items-center rounded-lg ${inverse ? "bg-[#81dfc2] text-[#073b38]" : "bg-[#d4f4e9] text-[#0d665b]"}`}>
        <ChefHat size={16} strokeWidth={2.5} />
      </span>
      Caterza
    </Link>
  );
}

function ImageFrame({ src, alt, className = "" }: { src: string; alt: string; className?: string }) {
  return <div role="img" aria-label={alt} className={`bg-cover bg-center ${className}`} style={{ backgroundImage: `url(${src})` }} />;
}

function Header({ dark, setDark }: { dark: boolean; setDark: (value: boolean) => void }) {
  const [open, setOpen] = useState(false);

  return (
    <header className="border-b border-[#d7ebe5] bg-[#f5fbf9]/90 backdrop-blur dark:border-[#1b4c48] dark:bg-[#092f2c]/90">
      <div className="mx-auto flex h-[68px] max-w-7xl items-center justify-between px-5 lg:px-10">
        <Logo inverse={dark} />
        <nav className="hidden items-center gap-7 text-[11px] font-medium text-[#315f5a] lg:flex dark:text-[#b3d7cd]">
          <Link className="text-[#0b7165] dark:text-[#8ee1c4]" href="/">Home</Link>
          <a className="transition hover:text-[#0b7165]" href="#packages">Catering services</a>
          <a className="transition hover:text-[#0b7165]" href="#how-it-works">How it works</a>
          <a className="transition hover:text-[#0b7165]" href="#about">About us</a>
          <Link className="transition hover:text-[#0b7165]" href="/contact">Contact</Link>
        </nav>
        <div className="hidden items-center gap-2 lg:flex">
          <button onClick={() => setDark(!dark)} aria-label="Toggle color theme" className="grid size-8 place-items-center rounded-full border border-[#cfe5de] text-[#31615b] hover:bg-[#e3f5ef] dark:border-[#2d625b] dark:text-[#b9e5d6] dark:hover:bg-[#124741]">
            {dark ? <Sun size={14} /> : <Moon size={14} />}
          </button>
          <a href="#signin" className="rounded-full px-4 py-2 text-[11px] font-semibold text-[#0d4c47] dark:text-[#d1f1e7]">Sign in</a>
          <a href="#get-started" className="rounded-full bg-[#0e766a] px-4 py-2 text-[11px] font-semibold text-white hover:bg-[#095d54]">Get started</a>
        </div>
        <button className="grid size-9 place-items-center rounded-lg text-[#0b544f] lg:hidden dark:text-white" aria-label="Open menu" onClick={() => setOpen(!open)}>
          {open ? <X size={19} /> : <Menu size={19} />}
        </button>
      </div>
      {open && <div className="border-t border-[#d7ebe5] px-5 py-4 lg:hidden dark:border-[#1b4c48]"><div className="flex flex-col gap-3 text-sm text-[#315f5a] dark:text-[#b3d7cd]"><Link href="/" onClick={() => setOpen(false)}>Home</Link><a href="#packages" onClick={() => setOpen(false)}>Catering services</a><a href="#how-it-works" onClick={() => setOpen(false)}>How it works</a><a href="#about" onClick={() => setOpen(false)}>About us</a><Link href="/contact" onClick={() => setOpen(false)}>Contact</Link><a href="#get-started" className="mt-1 w-fit rounded-full bg-[#0e766a] px-4 py-2 text-white" onClick={() => setOpen(false)}>Get started</a></div></div>}
    </header>
  );
}

export default function HomePage() {
  const [dark, setDark] = useState(false);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All categories");
  const [guestCount, setGuestCount] = useState("Any guest count");
  const [priceRange, setPriceRange] = useState("Any price");
  const [packages, setPackages] = useState<CatalogPackage[]>([]);
  const [categories, setCategories] = useState<CatalogCategory[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [catalogError, setCatalogError] = useState("");

  useEffect(() => {
    let active = true;

    fetchCatalog()
      .then(({ packages: loadedPackages, categories: loadedCategories }) => {
        if (!active) return;
        setPackages(loadedPackages);
        setCategories(loadedCategories);
        setCatalogError("");
      })
      .catch((error: unknown) => {
        if (!active) return;
        setCatalogError(error instanceof Error ? error.message : "Unable to load the catalog.");
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const visiblePackages = useMemo(() => packages.filter((item) => {
    const query = search.trim().toLowerCase();
    const matchesSearch = !query || `${item.name} ${item.category} ${item.description}`.toLowerCase().includes(query);
    const matchesCategory = category === "All categories" || item.category === category;
    const matchesGuests = guestCount === "Any guest count"
      || (guestCount === "Up to 25 guests" && item.minGuests !== null && item.minGuests <= 25)
      || (guestCount === "25–75 guests" && item.minGuests !== null && item.minGuests > 25 && item.minGuests <= 75)
      || (guestCount === "75+ guests" && item.minGuests !== null && item.minGuests > 75);
    const matchesPrice = priceRange === "Any price"
      || (priceRange === "Under ৳1,500" ? item.pricePerPerson < 1500 : item.pricePerPerson >= 1500);
    return matchesSearch && matchesCategory && matchesGuests && matchesPrice;
  }), [category, guestCount, packages, priceRange, search]);

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    document.getElementById("packages-grid")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  const packageCountLabel = isLoading ? "Loading packages..." : catalogError ? "Unable to load packages" : `${visiblePackages.length} packages found`;

  return <main className={dark ? "dark min-h-screen bg-[#092f2c] text-[#effff9]" : "min-h-screen bg-[#f5fbf9] text-[#0b3f3b]"}>
    <Header dark={dark} setDark={setDark} />
    <section className="mx-auto grid max-w-7xl items-center gap-10 px-5 pb-16 pt-14 lg:grid-cols-[.9fr_1.1fr] lg:px-10 lg:pb-20 lg:pt-16">
      <div><p className="mb-5 inline-flex items-center gap-2 rounded-full bg-[#def7ed] px-3 py-1.5 text-[10px] font-bold uppercase tracking-[.15em] text-[#0b7767] dark:bg-[#124d46] dark:text-[#9fe9d2]"><Sparkles size={12} /> Catering for every occasion</p><h1 className="max-w-xl text-4xl font-bold leading-[1.05] tracking-[-.045em] text-[#0b4440] sm:text-6xl dark:text-white">Find the perfect <span className="text-[#0d8b76] dark:text-[#89dfc3]">catering for every occasion.</span></h1><p className="mt-6 max-w-md text-sm leading-6 text-[#53736e] dark:text-[#acd0c6]">From intimate dinners to unforgettable celebrations, discover trusted caterers and menus made for your kind of moment.</p><div className="mt-8 flex flex-wrap gap-3"><a href="#packages" className="inline-flex items-center gap-2 rounded-full bg-[#0e766a] px-5 py-3 text-xs font-semibold text-white hover:bg-[#095d54]">Explore packages <ArrowRight size={14} /></a><Link href="/contact" className="inline-flex items-center gap-2 rounded-full border border-[#b9ddd3] px-5 py-3 text-xs font-semibold text-[#0d5c54] dark:border-[#34736b] dark:text-[#d1f1e7]"><span className="grid size-5 place-items-center rounded-full bg-[#d9f5eb] text-[#0d766a] dark:bg-[#1e645a]"><ChevronRight size={13} /></span> Talk to a caterer</Link></div></div>
      <div className="relative"><ImageFrame src={packages[0]?.image || images.hero} alt="A beautifully prepared buffet for a special occasion" className="h-[280px] rounded-[24px] shadow-[0_20px_60px_rgba(19,87,77,.16)] sm:h-[360px] lg:h-[400px]" /><div className="absolute -bottom-5 left-4 flex items-center gap-3 rounded-2xl border border-white/70 bg-white/95 px-4 py-3 shadow-lg backdrop-blur dark:border-[#2f6b62] dark:bg-[#124a44]/95"><div className="grid size-9 place-items-center rounded-xl bg-[#d8f7eb] text-[#0d766a] dark:bg-[#1f695e] dark:text-[#b4f1dc]"><CheckCircle2 size={18} /></div><div><p className="text-[10px] font-bold text-[#194b46] dark:text-white">Trusted by 2,000+ hosts</p><p className="mt-1 text-[10px] text-[#708f88] dark:text-[#b8ddd2]">Quality menus, clear pricing</p></div></div></div>
    </section>

    <section id="packages" className="bg-white py-16 dark:bg-[#0b3935]"><div className="mx-auto max-w-7xl px-5 lg:px-10"><div className="flex items-end justify-between gap-4"><div><p className="text-[10px] font-bold uppercase tracking-[.17em] text-[#0b8a77]">Curated for you</p><h2 className="mt-2 text-2xl font-bold tracking-[-.03em] sm:text-3xl">Explore catering packages</h2><p className="mt-2 text-xs text-[#708c87] dark:text-[#a6c5bc]">Find the right menu, service style, and price for your next occasion.</p></div><span className="hidden text-[11px] text-[#78918c] sm:block">{packageCountLabel}</span></div>
      <form onSubmit={handleSearch} className="mt-7 grid gap-2 rounded-2xl border border-[#dfeeea] bg-[#f7fcfa] p-2 sm:grid-cols-[1.5fr_1fr_1fr_1fr_auto] dark:border-[#24564f] dark:bg-[#103f3b]"><label className="flex items-center gap-2 rounded-xl bg-white px-3 py-2.5 dark:bg-[#0d3935]"><Search size={14} className="shrink-0 text-[#0b8a77]" /><span className="sr-only">Search packages</span><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search packages" className="min-w-0 flex-1 bg-transparent text-[11px] outline-none placeholder:text-[#8ca59f]" /></label><label className="relative"><span className="sr-only">Category</span><select value={category} onChange={(event) => setCategory(event.target.value)} className="h-full w-full appearance-none rounded-xl bg-white px-3 py-2.5 pr-8 text-[11px] outline-none dark:bg-[#0d3935]"><option>All categories</option>{categories.map((item) => <option key={item._id} value={item.name}>{item.name}</option>)}</select><ChevronDown size={13} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#0b766a]" /></label><label className="relative"><span className="sr-only">Guest count</span><select value={guestCount} onChange={(event) => setGuestCount(event.target.value)} className="h-full w-full appearance-none rounded-xl bg-white px-3 py-2.5 pr-8 text-[11px] outline-none dark:bg-[#0d3935]"><option>Any guest count</option><option>Up to 25 guests</option><option>25–75 guests</option><option>75+ guests</option></select><ChevronDown size={13} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#0b766a]" /></label><label className="relative"><span className="sr-only">Price range</span><select value={priceRange} onChange={(event) => setPriceRange(event.target.value)} className="h-full w-full appearance-none rounded-xl bg-white px-3 py-2.5 pr-8 text-[11px] outline-none dark:bg-[#0d3935]"><option>Any price</option><option>Under ৳1,500</option><option>৳1,500 and above</option></select><ChevronDown size={13} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#0b766a]" /></label><button type="submit" className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0e766a] px-4 py-2.5 text-[11px] font-semibold text-white hover:bg-[#095d54]"><Filter size={13} /> Search</button></form>
      <p className="mt-4 text-[10px] text-[#8aa39d] dark:text-[#a9c9c0]">Showing active menus from the Caterza database. Prices are shown per person.</p>
      <div id="packages-grid" className="mt-5 grid scroll-mt-24 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {isLoading && <div className="col-span-full rounded-2xl border border-[#e0efeb] px-6 py-12 text-center"><p className="text-sm font-semibold">Loading packages from MongoDB...</p></div>}
        {catalogError && !isLoading && <div className="col-span-full rounded-2xl border border-dashed border-[#e4b8b8] px-6 py-12 text-center"><p className="text-sm font-bold text-[#a44747]">{catalogError}</p><button type="button" onClick={() => window.location.reload()} className="mt-3 text-xs font-semibold text-[#0b766a]">Try again</button></div>}
        {!isLoading && !catalogError && visiblePackages.map((item) => <article key={item._id} className="overflow-hidden rounded-2xl border border-[#e0efeb] bg-[#fbfefd] transition hover:-translate-y-1 hover:shadow-lg dark:border-[#23544e] dark:bg-[#103f3b]"><ImageFrame src={item.image || images.hero} alt={item.name} className="h-44" /><div className="p-4"><span className="rounded-full bg-[#e5f7f0] px-2 py-1 text-[9px] font-semibold text-[#178371] dark:bg-[#19584f] dark:text-[#b6efdc]">{item.category}</span><h3 className="mt-4 text-sm font-bold">{item.name}</h3><p className="mt-2 min-h-10 text-[11px] leading-5 text-[#78918c] dark:text-[#a9c9c0]">{item.description}</p><div className="mt-3 flex flex-wrap gap-1.5">{item.menuItems.slice(0, 2).map((menuItem) => <span key={menuItem._id ?? menuItem.name} className="rounded-full border border-[#d9ece6] px-2 py-1 text-[9px] text-[#6e8a83] dark:border-[#2b6159] dark:text-[#b0d0c6]">{menuItem.name}</span>)}</div><div className="mt-4 flex items-end justify-between border-t border-[#edf4f2] pt-3 dark:border-[#28564f]"><p className="text-xs font-bold text-[#0d766a] dark:text-[#9de5cc]">৳{item.pricePerPerson.toLocaleString()}<span className="font-normal text-[#8da39f]"> / person</span></p><Link href="/contact" className="inline-flex items-center gap-1 text-[10px] font-bold text-[#0b766a] dark:text-[#9de5cc]">View package <ArrowRight size={12} /></Link></div></div></article>)}
        {!isLoading && !catalogError && visiblePackages.length === 0 && <div className="col-span-full rounded-2xl border border-dashed border-[#b9ddd3] px-6 py-12 text-center dark:border-[#34736b]"><Search size={22} className="mx-auto text-[#0b8a77]" /><p className="mt-3 text-sm font-bold">No packages match your filters.</p><button type="button" onClick={() => { setSearch(""); setCategory("All categories"); setGuestCount("Any guest count"); setPriceRange("Any price"); }} className="mt-3 text-xs font-semibold text-[#0b766a]">Clear filters</button></div>}
      </div>
    </div></section>

    <section id="occasions" className="py-16"><div className="mx-auto max-w-7xl px-5 lg:px-10"><p className="text-[10px] font-bold uppercase tracking-[.17em] text-[#0b8a77]">One table, many stories</p><h2 className="mt-2 text-2xl font-bold tracking-[-.03em] sm:text-3xl">Find catering for your occasion</h2><div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-5">{categories.length > 0 ? categories.map((item) => <a href="#packages" key={item._id} className="group overflow-hidden rounded-2xl bg-white shadow-sm dark:bg-[#103f3b]"><ImageFrame src={item.image || images.garden} alt={item.name} className="h-32 transition duration-500 group-hover:scale-105 sm:h-40" /><div className="p-3"><p className="text-[11px] font-bold">{item.name}</p><p className="mt-1 flex items-center gap-1 text-[10px] text-[#0b8a77]">Explore <ChevronRight size={11} /></p></div></a>) : <p className="col-span-full text-xs text-[#78918c]">No categories available.</p>}</div></div></section>
    <section id="about" className="bg-[#eaf8f3] py-16 dark:bg-[#0e433e]"><div className="mx-auto max-w-7xl px-5 lg:px-10"><p className="text-[10px] font-bold uppercase tracking-[.17em] text-[#0b8a77]">The Caterza difference</p><h2 className="mt-2 text-2xl font-bold tracking-[-.03em] sm:text-3xl">Why book through Caterza?</h2><div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{benefits.map(([Icon, title, text]) => <div key={title} className="rounded-2xl border border-[#d5eee6] bg-white p-5 dark:border-[#286059] dark:bg-[#124943]"><Icon size={19} className="text-[#0d8876] dark:text-[#91e1c7]" /><h3 className="mt-4 text-sm font-bold">{title}</h3><p className="mt-2 text-[11px] leading-5 text-[#78918c] dark:text-[#aed0c6]">{text}</p></div>)}</div></div></section>
    <section id="how-it-works" className="py-16"><div className="mx-auto max-w-7xl px-5 lg:px-10"><p className="text-[10px] font-bold uppercase tracking-[.17em] text-[#0b8a77]">Planning made simple</p><h2 className="mt-2 text-2xl font-bold tracking-[-.03em] sm:text-3xl">Book your catering in four simple steps</h2><div className="mt-8 grid gap-3 sm:grid-cols-4">{steps.map(([Icon, title, text], index) => <div key={title} className="rounded-2xl border border-[#e1efec] bg-white p-5 dark:border-[#21554f] dark:bg-[#103f3b]"><span className="text-[10px] font-bold text-[#56af9c]">0{index + 1}</span><div className="mt-4 grid size-10 place-items-center rounded-xl bg-[#dff7ed] text-[#0b766a] dark:bg-[#1d665c] dark:text-[#b3eed9]"><Icon size={18} /></div><h3 className="mt-4 text-sm font-bold">{title}</h3><p className="mt-2 text-[11px] leading-5 text-[#78918c] dark:text-[#aed0c6]">{text}</p></div>)}</div></div></section>
    <section id="get-started" className="bg-[#0d514b] py-16 text-white dark:bg-[#0b4541]"><div className="mx-auto grid max-w-7xl items-center gap-8 px-5 lg:grid-cols-[1fr_1fr] lg:px-10"><div><p className="text-[10px] font-bold uppercase tracking-[.17em] text-[#82ddc0]">For catering partners</p><h2 className="mt-3 max-w-md text-3xl font-bold tracking-[-.04em]">Are you a catering business?</h2><p className="mt-4 max-w-md text-xs leading-5 text-[#b5d8cf]">Join Caterza and connect with hosts who are looking for the kind of care, craft, and hospitality you bring to the table.</p><Link href="/contact" className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#79d9bd] px-5 py-3 text-xs font-bold text-[#073b38] hover:bg-[#a1ebd3]">Become a partner <ArrowRight size={14} /></Link></div><ImageFrame src={images.table} alt="A catering team preparing a shared table" className="h-60 rounded-3xl lg:h-64" /></div></section>
    <footer className="border-t border-[#dceee9] bg-white py-12 dark:border-[#1b4c48] dark:bg-[#0b3935]"><div className="mx-auto grid max-w-7xl gap-9 px-5 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr] lg:px-10"><div><Logo inverse={dark} /><p className="mt-4 max-w-xs text-[11px] leading-5 text-[#77938d] dark:text-[#a8c9bf]">Thoughtful catering for every special moment. Find a team that makes your table feel like home.</p></div><div><p className="text-[10px] font-bold uppercase tracking-widest text-[#0b766a]">Explore</p><div className="mt-4 flex flex-col gap-3 text-[11px] text-[#6f8a84] dark:text-[#b1d2c8]"><a href="#packages">Catering services</a><a href="#how-it-works">How it works</a><a href="#about">About us</a></div></div><div><p className="text-[10px] font-bold uppercase tracking-widest text-[#0b766a]">Company</p><div className="mt-4 flex flex-col gap-3 text-[11px] text-[#6f8a84] dark:text-[#b1d2c8]"><Link href="/contact">Contact</Link><Link href="/contact">Become a partner</Link><Link href="/contact#faq">FAQs</Link></div></div><div><p className="text-[10px] font-bold uppercase tracking-widest text-[#0b766a]">Stay in the loop</p><p className="mt-4 text-[11px] leading-5 text-[#6f8a84] dark:text-[#b1d2c8]">Get ideas for your next gathering in your inbox.</p><div className="mt-3 flex rounded-full border border-[#cfe5de] bg-[#f8fdfb] p-1 dark:border-[#2a6058] dark:bg-[#12433e]"><input aria-label="Email address" placeholder="Your email address" className="min-w-0 flex-1 bg-transparent px-3 text-[10px] outline-none" /><button className="rounded-full bg-[#0e766a] px-3 py-2 text-[10px] font-semibold text-white">Join</button></div></div></div><div className="mx-auto mt-10 flex max-w-7xl flex-col justify-between gap-3 border-t border-[#e5f0ed] px-5 pt-5 text-[10px] text-[#88a19b] sm:flex-row lg:px-10 dark:border-[#22524c]"><p>© 2026 Caterza. Made for meaningful moments.</p><p>Privacy policy &nbsp;·&nbsp; Terms of service</p></div></footer>
  </main>;
}
