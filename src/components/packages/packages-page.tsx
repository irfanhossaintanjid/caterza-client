"use client";

import { ChevronDown, ChevronRight, Filter, Search } from "lucide-react/dist/cjs/lucide-react.js";
import Link from "next/link";
import { type FormEvent, useEffect, useState } from "react";
import PackageCard from "@/components/catalog/package-card";
import SiteFooter from "@/components/shared/site-footer";
import SiteHeader from "@/components/shared/site-header";
import { type CatalogCategory, type CatalogPackage, type CatalogPagination, fetchCategories, fetchPackages } from "@/lib/catalog-api";

const pageSize = 12;
const heroImage = "https://images.unsplash.com/photo-1552566626-52f8b828add9?auto=format&fit=crop&w=1400&q=85";

const initialPagination: CatalogPagination = { totalPackages: 0, currentPage: 1, totalPages: 0, limit: pageSize };

type PackagesPageProps = { initialCategory?: string };

function SelectField({ label, value, onChange, options }: { label: string; value: string; onChange: (value: string) => void; options: { value: string; label: string }[] }) {
  return <label className="relative block"><span className="mb-1.5 block text-[9px] font-bold uppercase tracking-[.1em] text-[#78918c] dark:text-[#b8d0c7]">{label}</span><select value={value} onChange={(event) => onChange(event.target.value)} className="caterza-field h-10 w-full appearance-none pr-8 text-[11px]">{options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}</select><ChevronDown size={13} className="pointer-events-none absolute right-3 bottom-3 text-[#145b59] dark:text-[#62c6a5]" /></label>;
}

export default function PackagesPage({ initialCategory }: PackagesPageProps) {
  const [dark, setDark] = useState(false);
  const [packages, setPackages] = useState<CatalogPackage[]>([]);
  const [categories, setCategories] = useState<CatalogCategory[]>([]);
  const [pagination, setPagination] = useState(initialPagination);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState(initialCategory?.trim() || "All categories");
  const [guestRange, setGuestRange] = useState("");
  const [priceRange, setPriceRange] = useState("");
  const [sort, setSort] = useState("featured");
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;
    fetchCategories().then((loadedCategories) => { if (active) setCategories(loadedCategories); }).catch(() => { if (active) setCategories([]); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    let active = true;
    fetchPackages({ page, limit: pageSize, search, category, guestRange, priceRange, sort })
      .then(({ packages: loadedPackages, pagination: loadedPagination }) => { if (!active) return; setError(""); setPackages(loadedPackages); setPagination(loadedPagination); })
      .catch((requestError: unknown) => { if (!active) return; setPackages([]); setError(requestError instanceof Error ? requestError.message : "Unable to load catering services."); })
      .finally(() => { if (active) setIsLoading(false); });
    return () => { active = false; };
  }, [category, guestRange, page, priceRange, reloadKey, search, sort]);

  function handleSearch(event: FormEvent<HTMLFormElement>) { event.preventDefault(); setIsLoading(true); setPage(1); setSearch(searchInput.trim()); }

  function clearFilters() { setIsLoading(true); setSearchInput(""); setSearch(""); setCategory("All categories"); setGuestRange(""); setPriceRange(""); setSort("featured"); setPage(1); }

  const pageNumbers = Array.from({ length: pagination.totalPages }, (_, index) => index + 1).slice(0, 5);

  return (
    <main className={`caterza-catalog ${dark ? "dark min-h-screen bg-[#102625] text-[#eaf5f0]" : "min-h-screen bg-[#f2f8f7] text-[#193936]"}`}>
      <SiteHeader dark={dark} setDark={setDark} />
      <section className="border-b border-[#dce8e3] bg-[#eaf4f1] dark:border-[#31544b] dark:bg-[#163a37]"><div className="mx-auto grid max-w-7xl items-center gap-10 px-5 py-14 lg:grid-cols-[.86fr_1.14fr] lg:px-10 lg:py-20"><div><p className="caterza-eyebrow">One table, many stories</p><h1 className="mt-4 max-w-2xl text-[clamp(2.5rem,5vw,4.6rem)] font-semibold leading-[.98] tracking-[-.06em]">Find the right catering for your next occasion.</h1><p className="mt-6 max-w-xl text-sm leading-7 text-[#526d67] dark:text-[#b8d0c7]">Browse active packages from our catering partners, compare menus and per-person pricing, and choose a service that fits your event.</p></div><div role="img" aria-label="A well-presented catering buffet" className="caterza-image aspect-[16/9] bg-cover bg-center" style={{ backgroundImage: `url(${heroImage})` }} /></div></section>
      <section className="py-14"><div className="mx-auto max-w-7xl px-5 lg:px-10"><div className="flex flex-col justify-between gap-4 border-b border-[#dce8e3] pb-6 dark:border-[#31544b] sm:flex-row sm:items-end"><div><p className="caterza-eyebrow">Explore the catalog</p><h2 className="caterza-section-title mt-2">All catering packages</h2><p className="caterza-section-copy mt-3">{isLoading ? "Loading available packages..." : `${pagination.totalPackages} matching packages available`}</p></div><Link href="/#packages" className="text-xs font-bold text-[#145b59] dark:text-[#62c6a5]">See featured services <ChevronRight className="ml-1 inline" size={13} /></Link></div>
        <form onSubmit={handleSearch} className="mt-8 border border-[#dce8e3] bg-white p-4 dark:border-[#31544b] dark:bg-[#1a3c3a]"><div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center"><div><h3 className="text-sm font-bold">Search and filter packages</h3><p className="mt-1 text-[10px] text-[#526d67] dark:text-[#b8d0c7]">Filters are applied through the catalog API.</p></div><button type="button" onClick={clearFilters} className="text-[10px] font-bold text-[#145b59] dark:text-[#62c6a5]">Clear filters</button></div><div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr_1fr_auto]"><label className="block"><span className="mb-1.5 block text-[9px] font-bold uppercase tracking-[.1em] text-[#78918c] dark:text-[#b8d0c7]">Search</span><span className="flex h-10 items-center gap-2 border border-[#dce8e3] bg-[#f7fcfa] px-3 focus-within:border-[#62c6a5] dark:border-[#31544b] dark:bg-[#102625]"><Search size={14} className="shrink-0 text-[#145b59] dark:text-[#62c6a5]" /><input value={searchInput} onChange={(event) => setSearchInput(event.target.value)} placeholder="Package or menu item" className="min-w-0 flex-1 bg-transparent text-[11px] outline-none placeholder:text-[#8ca59f]" /></span></label><SelectField label="Category" value={category} onChange={(value) => { setCategory(value); setPage(1); }} options={[{ value: "All categories", label: "All categories" }, ...categories.map((item) => ({ value: item.name, label: item.name }))]} /><SelectField label="Guest count" value={guestRange} onChange={(value) => { setGuestRange(value); setPage(1); }} options={[{ value: "", label: "Any guest count" }, { value: "under25", label: "Up to 25 guests" }, { value: "25to75", label: "25–75 guests" }, { value: "above75", label: "75+ guests" }]} /><SelectField label="Price range" value={priceRange} onChange={(value) => { setPriceRange(value); setPage(1); }} options={[{ value: "", label: "Any price" }, { value: "under1500", label: "Under ৳1,500" }, { value: "above1500", label: "৳1,500 and above" }]} /><SelectField label="Sort by" value={sort} onChange={(value) => { setSort(value); setPage(1); }} options={[{ value: "featured", label: "Featured first" }, { value: "newest", label: "Newest first" }, { value: "priceAsc", label: "Price: low to high" }, { value: "priceDesc", label: "Price: high to low" }, { value: "nameAsc", label: "Name: A to Z" }]} /><button type="submit" className="caterza-button-primary self-end"><Filter size={13} /> Search</button></div></form>
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3"><p className="text-[10px] text-[#78918c] dark:text-[#b8d0c7]">Showing page {pagination.currentPage} of {pagination.totalPages || 1}</p><p className="text-[10px] text-[#78918c] dark:text-[#b8d0c7]">{search || category !== "All categories" ? "Filtered results" : "Active packages"}</p></div>
        {isLoading && <div className="mt-6 border border-[#dce8e3] bg-white px-6 py-16 text-center dark:border-[#31544b] dark:bg-[#1a3c3a]"><p className="text-sm font-semibold">Loading packages from MongoDB...</p></div>}
        {error && !isLoading && <div className="mt-6 border border-dashed border-[#e4b8b8] bg-white px-6 py-16 text-center dark:bg-[#1a3c3a]"><p className="text-sm font-bold text-[#a44747]">{error}</p><button type="button" onClick={() => { setIsLoading(true); setReloadKey((value) => value + 1); }} className="mt-3 text-xs font-semibold text-[#145b59]">Try again</button></div>}
        {!isLoading && !error && packages.length === 0 && <div className="mt-6 border border-dashed border-[#b9ddd3] bg-white px-6 py-16 text-center dark:border-[#31544b] dark:bg-[#1a3c3a]"><Search size={22} className="mx-auto text-[#145b59]" /><p className="mt-3 text-sm font-bold">No packages match these filters.</p><button type="button" onClick={clearFilters} className="mt-3 text-xs font-semibold text-[#145b59]">Clear filters</button></div>}
        {!isLoading && !error && packages.length > 0 && <><div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{packages.map((item) => <PackageCard key={item._id} packageItem={item} />)}</div><div className="mt-10 flex items-center justify-center gap-2"><button type="button" aria-label="Previous page" disabled={pagination.currentPage <= 1} onClick={() => setPage(pagination.currentPage - 1)} className="grid size-8 place-items-center border border-[#dce8e3] text-[#78918c] disabled:cursor-not-allowed disabled:opacity-40 dark:border-[#31544b]"><ChevronRight className="rotate-180" size={14} /></button>{pageNumbers.map((pageNumber) => <button type="button" key={pageNumber} onClick={() => setPage(pageNumber)} className={`grid size-8 place-items-center text-[11px] font-bold ${pageNumber === pagination.currentPage ? "bg-[#145b59] text-white" : "text-[#78918c] hover:bg-[#eaf4f1] dark:text-[#b8d0c7]"}`}>{pageNumber}</button>)}<button type="button" aria-label="Next page" disabled={pagination.currentPage >= pagination.totalPages} onClick={() => setPage(pagination.currentPage + 1)} className="grid size-8 place-items-center border border-[#dce8e3] text-[#78918c] disabled:cursor-not-allowed disabled:opacity-40 dark:border-[#31544b]"><ChevronRight size={14} /></button></div></>}
      </div></section>
      <SiteFooter dark={dark} />
    </main>
  );
}
