"use client";

import { ChevronDown, ChevronRight, Filter, Menu, Moon, Search, Sparkles, Sun, UsersRound, WalletCards, X } from "lucide-react/dist/cjs/lucide-react.js";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { type FormEvent, type ReactNode, useEffect, useState } from "react";
import PackageCard from "@/components/catalog/package-card";
import BrandLogo from "@/components/shared/brand-logo";
import { useAuthSession } from "@/lib/auth-session";
import { type CatalogCategory, type CatalogPackage, type CatalogPagination, fetchCategories, fetchPackages } from "@/lib/catalog-api";

const pageSize = 6;
const heroImage = "https://images.unsplash.com/photo-1552566626-52f8b828add9?auto=format&fit=crop&w=1400&q=85";

const initialPagination: CatalogPagination = {
  totalPackages: 0,
  currentPage: 1,
  totalPages: 0,
  limit: pageSize,
};

function getDisplayName(name?: string | null, email?: string | null) {
  const trimmedName = name?.trim();
  if (trimmedName) return trimmedName;
  return email?.split("@")[0]?.trim() || "Customer";
}

function AccountAvatar({ image, name }: { image?: string | null; name: string }) {
  return <span className="grid size-9 shrink-0 place-items-center overflow-hidden rounded-full border border-[#b9ddd3] bg-[#dff5ed] text-[#0d7165] dark:border-[#39766c] dark:bg-[#1b574f] dark:text-[#9de5cc]">
    {image ? (
      // Authenticated profile image URLs are served by the backend upload flow.
      // eslint-disable-next-line @next/next/no-img-element
      <img src={image} alt={`${name} profile`} className="size-full object-cover" />
    ) : <UsersRound size={16} />}
  </span>;
}

function SelectField({ label, value, onChange, children }: { label: string; value: string; onChange: (value: string) => void; children: ReactNode }) {
  return <label className="relative block">
    <span className="mb-1.5 block text-[9px] font-bold uppercase tracking-[.06em] text-[#78918c] dark:text-[#a9c9c0]">{label}</span>
    <select value={value} onChange={(event) => onChange(event.target.value)} className="h-10 w-full appearance-none rounded-lg border border-[#e2efeb] bg-[#f8fcfb] px-3 pr-8 text-[10px] outline-none transition focus:border-[#72cbb0] dark:border-[#285951] dark:bg-[#0d3935] dark:text-[#e4fff7]">
      {children}
    </select>
    <ChevronDown size={13} className="pointer-events-none absolute right-3 bottom-3 text-[#0b766a]" />
  </label>;
}

export default function CustomerExplorePackages() {
  const router = useRouter();
  const { user, signOut } = useAuthSession();
  const [dark, setDark] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [packages, setPackages] = useState<CatalogPackage[]>([]);
  const [categories, setCategories] = useState<CatalogCategory[]>([]);
  const [pagination, setPagination] = useState(initialPagination);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All categories");
  const [minPriceInput, setMinPriceInput] = useState("");
  const [maxPriceInput, setMaxPriceInput] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [sort, setSort] = useState("featured");
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  const displayName = getDisplayName(user?.name, user?.email);

  useEffect(() => {
    let active = true;

    fetchCategories()
      .then((loadedCategories) => {
        if (active) setCategories(loadedCategories);
      })
      .catch(() => {
        if (active) setCategories([]);
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;

    fetchPackages({ page, limit: pageSize, search, category, minPrice, maxPrice, sort })
      .then(({ packages: loadedPackages, pagination: loadedPagination }) => {
        if (!active) return;
        setError("");
        setPackages(loadedPackages);
        setPagination(loadedPagination);
      })
      .catch((requestError: unknown) => {
        if (!active) return;
        setPackages([]);
        setError(requestError instanceof Error ? requestError.message : "Unable to load catering packages.");
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [category, maxPrice, minPrice, page, reloadKey, search, sort]);

  async function handleSignOut() {
    await signOut();
    router.push("/");
    router.refresh();
  }

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsLoading(true);
    setPage(1);
    setSearch(searchInput.trim());
    setMinPrice(minPriceInput.trim());
    setMaxPrice(maxPriceInput.trim());
  }

  function clearFilters() {
    setIsLoading(true);
    setSearchInput("");
    setSearch("");
    setCategory("All categories");
    setMinPriceInput("");
    setMaxPriceInput("");
    setMinPrice("");
    setMaxPrice("");
    setSort("featured");
    setPage(1);
  }

  const pageNumbers = Array.from({ length: pagination.totalPages }, (_, index) => index + 1).slice(0, 5);

  return <main className={`caterza-dashboard ${dark ? "dark min-h-screen bg-[#102625] text-[#eaf5f0]" : "min-h-screen bg-[#f2f8f7] text-[#193936]"}`}>
    <div className="flex min-h-screen">
      {mobileOpen && <button type="button" aria-label="Close dashboard menu" onClick={() => setMobileOpen(false)} className="fixed inset-0 z-30 bg-[#062f2b]/40 lg:hidden" />}
      <aside className={`fixed inset-y-0 left-0 z-40 flex w-64 shrink-0 flex-col border-r border-[#dce8e3] bg-white px-4 py-5 transition-transform dark:border-[#285951] dark:bg-[#103b37] lg:static lg:translate-x-0 ${mobileOpen ? "translate-x-0" : "-translate-x-full"}`}>
        <div className="flex items-center justify-between px-2"><BrandLogo dark={dark} priority /><button type="button" onClick={() => setMobileOpen(false)} aria-label="Close dashboard menu" className="rounded-lg p-1.5 text-[#6f9189] lg:hidden"><X size={18} /></button></div>
        <nav className="mt-8 space-y-1 text-[11px] font-semibold" aria-label="Dashboard navigation">
          <Link href="/dashboard" onClick={() => setMobileOpen(false)} className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-[#526d67] transition hover:bg-[#eaf8f3] hover:text-[#0d766a] dark:text-[#afd0c6] dark:hover:bg-[#164c46] dark:hover:text-[#a9ead5]"><Sparkles size={14} /> Dashboard <ChevronRight className="ml-auto" size={13} /></Link>
          <span className="flex items-center gap-3 rounded-lg bg-[#145b59] px-3 py-2.5 text-white"><Sparkles size={14} /> Explore Packages</span>
          <Link href="/dashboard/bookings" onClick={() => setMobileOpen(false)} className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-[#526d67] transition hover:bg-[#eaf8f3] hover:text-[#0d766a] dark:text-[#afd0c6] dark:hover:bg-[#164c46] dark:hover:text-[#a9ead5]"><WalletCards size={14} /> My Bookings <ChevronRight className="ml-auto" size={13} /></Link>
          <Link href="/dashboard/payments" onClick={() => setMobileOpen(false)} className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-[#526d67] transition hover:bg-[#eaf8f3] hover:text-[#0d766a] dark:text-[#afd0c6] dark:hover:bg-[#164c46] dark:hover:text-[#a9ead5]"><WalletCards size={14} /> Payment History <ChevronRight className="ml-auto" size={13} /></Link>
          <Link href="/dashboard/profile" onClick={() => setMobileOpen(false)} className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-[#526d67] transition hover:bg-[#eaf8f3] hover:text-[#0d766a] dark:text-[#afd0c6] dark:hover:bg-[#164c46] dark:hover:text-[#a9ead5]"><UsersRound size={14} /> My Profile <ChevronRight className="ml-auto" size={13} /></Link>
        </nav>
        <button type="button" onClick={handleSignOut} className="mt-auto flex items-center gap-3 px-3 py-2.5 text-[11px] font-semibold text-[#b14f4f] transition hover:text-[#8e3030]"><ChevronRight className="rotate-180" size={14} /> Logout</button>
      </aside>

      <div className="min-w-0 flex-1">
        <header className="relative z-20 border-b border-[#dce8e3] bg-white/90 px-5 py-3 backdrop-blur dark:border-[#285951] dark:bg-[#092f2c]/90 lg:px-8">
          <div className="flex items-center justify-between gap-4"><button type="button" onClick={() => setMobileOpen(true)} aria-label="Open dashboard menu" className="rounded-lg p-2 text-[#0d766a] lg:hidden"><Menu size={20} /></button><div className="min-w-0"><h1 className="truncate text-base font-bold tracking-[-.02em] sm:text-lg">Explore Catering Packages</h1><p className="truncate text-[10px] text-[#78918c] dark:text-[#afd0c6]">Welcome back, {displayName}!</p></div><div className="ml-auto flex items-center gap-2"><label className="hidden items-center gap-2 rounded-lg bg-[#f0f6f4] px-3 py-2 text-[10px] text-[#8aa39d] sm:flex dark:bg-[#16443f]"><Search size={13} /><span className="sr-only">Search packages</span><input value={searchInput} onChange={(event) => setSearchInput(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") { setIsLoading(true); setPage(1); setSearch(searchInput.trim()); } }} placeholder="Search packages..." className="w-32 bg-transparent outline-none placeholder:text-[#8aa39d]" /></label><button type="button" onClick={() => setDark(!dark)} aria-label="Toggle color theme" className="grid size-8 place-items-center rounded-lg border border-[#d7ebe5] text-[#0d766a] dark:border-[#2d625b] dark:text-[#a9ead5]">{dark ? <Sun size={14} /> : <Moon size={14} />}</button><button type="button" aria-label="Notifications" className="grid size-8 place-items-center rounded-lg border border-[#d7ebe5] text-[#0d766a] dark:border-[#2d625b] dark:text-[#a9ead5]"><Sparkles size={14} /></button><AccountAvatar image={user?.image} name={displayName} /></div></div>
        </header>

        <section className="px-5 py-6 lg:px-8 lg:py-8">
          <div className="relative overflow-hidden rounded-2xl bg-[#0d514b] px-5 py-8 text-white shadow-sm dark:bg-[#0b4541] sm:px-8"><div className="absolute inset-0 bg-cover bg-center opacity-20" style={{ backgroundImage: `url(${heroImage})` }} /><div className="relative flex flex-col justify-between gap-6 sm:flex-row sm:items-center"><div><p className="text-[9px] font-bold uppercase tracking-[.15em] text-[#82ddc0]">Curated marketplace</p><h2 className="mt-2 max-w-xl text-2xl font-bold tracking-[-.04em] sm:text-3xl">Explore Catering Packages</h2><p className="mt-2 max-w-lg text-[11px] leading-5 text-[#c2e4db]">Discover the perfect catering package for your next event.</p></div><div className="hidden h-20 w-32 shrink-0 rounded-xl bg-cover bg-center sm:block" style={{ backgroundImage: `url(${heroImage})` }} aria-hidden="true" /></div></div>

          <form onSubmit={handleSearch} className="mt-5 rounded-2xl border border-[#dce8e3] bg-white p-4 shadow-sm dark:border-[#285951] dark:bg-[#103b37]"><div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center"><div><h2 className="text-sm font-bold">Search &amp; Filter Packages</h2><p className="mt-1 text-[10px] text-[#78918c] dark:text-[#afd0c6]">Find a menu that fits your event and budget.</p></div><button type="button" onClick={clearFilters} className="self-start rounded-full border border-[#cfe5de] px-3 py-1.5 text-[9px] font-bold text-[#0d766a] transition hover:bg-[#eaf8f3] sm:self-auto dark:border-[#2d625b] dark:text-[#9de5cc]">Clear filters</button></div><div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5"><label className="block lg:col-span-2"><span className="mb-1.5 block text-[9px] font-bold uppercase tracking-[.06em] text-[#78918c] dark:text-[#a9c9c0]">Package name</span><span className="flex h-10 items-center gap-2 rounded-lg border border-[#e2efeb] bg-[#f8fcfb] px-3 focus-within:border-[#72cbb0] dark:border-[#285951] dark:bg-[#0d3935]"><Search size={13} className="shrink-0 text-[#0b8a77]" /><span className="sr-only">Search package name</span><input value={searchInput} onChange={(event) => setSearchInput(event.target.value)} placeholder="Search by package name..." className="min-w-0 flex-1 bg-transparent text-[10px] outline-none placeholder:text-[#8ca59f]" /></span></label><SelectField label="Category" value={category} onChange={(value) => { setIsLoading(true); setCategory(value); setPage(1); }}><option>All categories</option>{categories.map((item) => <option key={item._id} value={item.name}>{item.name}</option>)}</SelectField><label className="block"><span className="mb-1.5 block text-[9px] font-bold uppercase tracking-[.06em] text-[#78918c] dark:text-[#a9c9c0]">Min price (BDT)</span><input type="number" min="0" value={minPriceInput} onChange={(event) => setMinPriceInput(event.target.value)} placeholder="Min BDT" className="h-10 w-full rounded-lg border border-[#e2efeb] bg-[#f8fcfb] px-3 text-[10px] outline-none focus:border-[#72cbb0] dark:border-[#285951] dark:bg-[#0d3935]" /></label><label className="block"><span className="mb-1.5 block text-[9px] font-bold uppercase tracking-[.06em] text-[#78918c] dark:text-[#a9c9c0]">Max price (BDT)</span><input type="number" min="0" value={maxPriceInput} onChange={(event) => setMaxPriceInput(event.target.value)} placeholder="Max BDT" className="h-10 w-full rounded-lg border border-[#e2efeb] bg-[#f8fcfb] px-3 text-[10px] outline-none focus:border-[#72cbb0] dark:border-[#285951] dark:bg-[#0d3935]" /></label></div><div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-end"><div className="w-full sm:max-w-[220px]"><SelectField label="Sort by" value={sort} onChange={(value) => { setIsLoading(true); setSort(value); setPage(1); }}><option value="featured">Featured first</option><option value="newest">Newest first</option><option value="priceAsc">Price: Low to High</option><option value="priceDesc">Price: High to Low</option><option value="nameAsc">Name: A to Z</option></SelectField></div><button type="submit" className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-[#0e766a] px-5 text-[10px] font-bold text-white transition hover:bg-[#095d54]"><Filter size={13} /> Search</button></div></form>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-2"><p className="text-[10px] text-[#78918c] dark:text-[#afd0c6]">{isLoading ? "Loading packages..." : `Showing ${pagination.totalPackages} available packages`}</p><span className="text-[10px] text-[#8aa39d] dark:text-[#a9c9c0]">Page {pagination.currentPage} of {pagination.totalPages || 1}</span></div>
          {isLoading && <div className="mt-4 rounded-2xl border border-[#dce8e3] bg-white px-6 py-16 text-center dark:border-[#285951] dark:bg-[#103b37]"><p className="text-sm font-semibold">Loading packages from MongoDB...</p></div>}
          {error && !isLoading && <div className="mt-4 rounded-2xl border border-dashed border-[#e4b8b8] bg-white px-6 py-16 text-center dark:bg-[#103b37]"><p className="text-sm font-bold text-[#a44747]">{error}</p><button type="button" onClick={() => setReloadKey((value) => value + 1)} className="mt-3 text-xs font-semibold text-[#0b766a]">Try again</button></div>}
          {!isLoading && !error && packages.length === 0 && <div className="mt-4 rounded-2xl border border-dashed border-[#b9ddd3] bg-white px-6 py-16 text-center dark:border-[#34736b] dark:bg-[#103f3b]"><Search size={22} className="mx-auto text-[#0b8a77]" /><p className="mt-3 text-sm font-bold">No packages match these filters.</p><button type="button" onClick={clearFilters} className="mt-3 text-xs font-semibold text-[#0b766a]">Clear filters</button></div>}
          {!isLoading && !error && packages.length > 0 && <><div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{packages.map((item) => <PackageCard key={item._id} packageItem={item} customerMode />)}</div><div className="mt-8 flex items-center justify-center gap-2"><button type="button" aria-label="Previous page" disabled={pagination.currentPage <= 1} onClick={() => { setIsLoading(true); setPage(pagination.currentPage - 1); }} className="grid size-8 place-items-center rounded-full border border-[#d8ebe5] text-[#78918c] disabled:cursor-not-allowed disabled:opacity-40 dark:border-[#2b6159]"><ChevronRight className="rotate-180" size={14} /></button>{pageNumbers.map((pageNumber) => <button type="button" key={pageNumber} onClick={() => { setIsLoading(true); setPage(pageNumber); }} className={`grid size-8 place-items-center rounded-full text-[11px] font-bold ${pageNumber === pagination.currentPage ? "bg-[#0e766a] text-white" : "text-[#78918c] hover:bg-[#e7f7f1] dark:text-[#b4d6cb]"}`}>{pageNumber}</button>)}<button type="button" aria-label="Next page" disabled={pagination.currentPage >= pagination.totalPages} onClick={() => { setIsLoading(true); setPage(pagination.currentPage + 1); }} className="grid size-8 place-items-center rounded-full border border-[#d8ebe5] text-[#78918c] disabled:cursor-not-allowed disabled:opacity-40 dark:border-[#2b6159]"><ChevronRight size={14} /></button></div></>}
        </section>
      </div>
    </div>
  </main>;
}
