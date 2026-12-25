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

const initialPagination: CatalogPagination = {
  totalPackages: 0,
  currentPage: 1,
  totalPages: 0,
  limit: pageSize,
};

type PackagesPageProps = {
  initialCategory?: string;
};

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

    fetchPackages({ page, limit: pageSize, search, category, guestRange, priceRange, sort })
      .then(({ packages: loadedPackages, pagination: loadedPagination }) => {
        if (!active) return;
        setError("");
        setPackages(loadedPackages);
        setPagination(loadedPagination);
      })
      .catch((requestError: unknown) => {
        if (!active) return;
        setPackages([]);
        setError(requestError instanceof Error ? requestError.message : "Unable to load catering services.");
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [category, guestRange, page, priceRange, reloadKey, search, sort]);

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsLoading(true);
    setPage(1);
    setSearch(searchInput.trim());
  }

  function clearFilters() {
    setIsLoading(true);
    setSearchInput("");
    setSearch("");
    setCategory("All categories");
    setGuestRange("");
    setPriceRange("");
    setSort("featured");
    setPage(1);
  }

  const pageNumbers = Array.from({ length: pagination.totalPages }, (_, index) => index + 1).slice(0, 5);

  return <main className={`caterza-catalog ${dark ? "dark min-h-screen bg-[#102625] text-[#eaf5f0]" : "min-h-screen bg-[#f2f8f7] text-[#193936]"}`}>
    <SiteHeader dark={dark} setDark={setDark} />
    <section className="relative overflow-hidden bg-[#0d514b] py-16 text-white dark:bg-[#0b4541]"><div className="absolute inset-0 bg-cover bg-center opacity-20" style={{ backgroundImage: `url(${heroImage})` }} /><div className="relative mx-auto max-w-7xl px-5 lg:px-10"><p className="text-[10px] font-bold uppercase tracking-[.17em] text-[#82ddc0]">Caterza catering services</p><h1 className="mt-3 max-w-2xl text-4xl font-bold leading-tight tracking-[-.04em] sm:text-6xl">Find the perfect catering for every occasion.</h1><p className="mt-5 max-w-xl text-sm leading-6 text-[#c2e4db]">Browse active packages from our catering partners, compare menus and pricing, and choose a service that fits your event.</p></div></section>
    <section className="py-14"><div className="mx-auto max-w-7xl px-5 lg:px-10"><div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><p className="text-[10px] font-bold uppercase tracking-[.17em] text-[#0b8a77]">Explore the catalog</p><h2 className="mt-2 text-2xl font-bold tracking-[-.03em] sm:text-3xl">All catering packages</h2><p className="mt-2 text-xs text-[#708c87] dark:text-[#a6c5bc]">{isLoading ? "Loading available packages..." : `${pagination.totalPackages} matching packages available`}</p></div><Link href="/#packages" className="text-xs font-semibold text-[#0b766a]">See featured services <ChevronRight className="ml-1 inline" size={13} /></Link></div>
      <form onSubmit={handleSearch} className="mt-7 grid gap-2 rounded-2xl border border-[#dfeeea] bg-white p-2 shadow-sm sm:grid-cols-[1.5fr_1fr_1fr_1fr_1fr_auto] dark:border-[#24564f] dark:bg-[#103f3b]"><label className="flex items-center gap-2 rounded-xl bg-[#f7fcfa] px-3 py-2.5 dark:bg-[#0d3935]"><Search size={14} className="shrink-0 text-[#0b8a77]" /><span className="sr-only">Search packages</span><input value={searchInput} onChange={(event) => setSearchInput(event.target.value)} placeholder="Search packages or menu items" className="min-w-0 flex-1 bg-transparent text-[11px] outline-none placeholder:text-[#8ca59f]" /></label><label className="relative"><span className="sr-only">Category</span><select value={category} onChange={(event) => { setCategory(event.target.value); setPage(1); }} className="h-full w-full appearance-none rounded-xl bg-[#f7fcfa] px-3 py-2.5 pr-8 text-[11px] outline-none dark:bg-[#0d3935]"><option>All categories</option>{categories.map((item) => <option key={item._id} value={item.name}>{item.name}</option>)}</select><ChevronDown size={13} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#0b766a]" /></label><label className="relative"><span className="sr-only">Guest count</span><select value={guestRange} onChange={(event) => { setGuestRange(event.target.value); setPage(1); }} className="h-full w-full appearance-none rounded-xl bg-[#f7fcfa] px-3 py-2.5 pr-8 text-[11px] outline-none dark:bg-[#0d3935]"><option value="">Any guest count</option><option value="under25">Up to 25 guests</option><option value="25to75">25–75 guests</option><option value="above75">75+ guests</option></select><ChevronDown size={13} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#0b766a]" /></label><label className="relative"><span className="sr-only">Price range</span><select value={priceRange} onChange={(event) => { setPriceRange(event.target.value); setPage(1); }} className="h-full w-full appearance-none rounded-xl bg-[#f7fcfa] px-3 py-2.5 pr-8 text-[11px] outline-none dark:bg-[#0d3935]"><option value="">Any price</option><option value="under1500">Under ৳1,500</option><option value="above1500">৳1,500 and above</option></select><ChevronDown size={13} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#0b766a]" /></label><label className="relative"><span className="sr-only">Sort packages</span><select value={sort} onChange={(event) => { setSort(event.target.value); setPage(1); }} className="h-full w-full appearance-none rounded-xl bg-[#f7fcfa] px-3 py-2.5 pr-8 text-[11px] outline-none dark:bg-[#0d3935]"><option value="featured">Featured first</option><option value="newest">Newest first</option><option value="priceAsc">Price: low to high</option><option value="priceDesc">Price: high to low</option><option value="nameAsc">Name: A to Z</option></select><ChevronDown size={13} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#0b766a]" /></label><button type="submit" className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0e766a] px-4 py-2.5 text-[11px] font-semibold text-white hover:bg-[#095d54]"><Filter size={13} /> Search</button></form>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3"><p className="text-[10px] text-[#8aa39d] dark:text-[#a9c9c0]">Showing page {pagination.currentPage} of {pagination.totalPages || 1}</p><button type="button" onClick={clearFilters} className="text-[10px] font-semibold text-[#0b766a]">Clear filters</button></div>
      {isLoading && <div className="mt-6 rounded-2xl border border-[#e0efeb] bg-white px-6 py-16 text-center dark:border-[#23544e] dark:bg-[#103f3b]"><p className="text-sm font-semibold">Loading packages from MongoDB...</p></div>}
      {error && !isLoading && <div className="mt-6 rounded-2xl border border-dashed border-[#e4b8b8] bg-white px-6 py-16 text-center dark:bg-[#103f3b]"><p className="text-sm font-bold text-[#a44747]">{error}</p><button type="button" onClick={() => { setIsLoading(true); setReloadKey((value) => value + 1); }} className="mt-3 text-xs font-semibold text-[#0b766a]">Try again</button></div>}
      {!isLoading && !error && packages.length === 0 && <div className="mt-6 rounded-2xl border border-dashed border-[#b9ddd3] bg-white px-6 py-16 text-center dark:border-[#34736b] dark:bg-[#103f3b]"><Search size={22} className="mx-auto text-[#0b8a77]" /><p className="mt-3 text-sm font-bold">No packages match these filters.</p><button type="button" onClick={clearFilters} className="mt-3 text-xs font-semibold text-[#0b766a]">Clear filters</button></div>}
      {!isLoading && !error && packages.length > 0 && <><div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{packages.map((item) => <PackageCard key={item._id} packageItem={item} />)}</div><div className="mt-10 flex items-center justify-center gap-2"><button type="button" aria-label="Previous page" disabled={pagination.currentPage <= 1} onClick={() => setPage(pagination.currentPage - 1)} className="grid size-8 place-items-center rounded-full border border-[#d8ebe5] text-[#78918c] disabled:cursor-not-allowed disabled:opacity-40 dark:border-[#2b6159]"><ChevronRight className="rotate-180" size={14} /></button>{pageNumbers.map((pageNumber) => <button type="button" key={pageNumber} onClick={() => setPage(pageNumber)} className={`grid size-8 place-items-center rounded-full text-[11px] font-bold ${pageNumber === pagination.currentPage ? "bg-[#0e766a] text-white" : "text-[#78918c] hover:bg-[#e7f7f1] dark:text-[#b4d6cb]"}`}>{pageNumber}</button>)}<button type="button" aria-label="Next page" disabled={pagination.currentPage >= pagination.totalPages} onClick={() => setPage(pagination.currentPage + 1)} className="grid size-8 place-items-center rounded-full border border-[#d8ebe5] text-[#78918c] disabled:cursor-not-allowed disabled:opacity-40 dark:border-[#2b6159]"><ChevronRight size={14} /></button></div></>}
    </div></section>
    <SiteFooter dark={dark} />
  </main>;
}
