"use client";

import { CheckCircle2, ChevronRight, Filter, Menu, Moon, Plus, Search, Sun, UsersRound, X } from "lucide-react/dist/cjs/lucide-react.js";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import BrandLogo from "@/components/shared/brand-logo";
import { DashboardAccount, DashboardBackToHome } from "@/components/dashboard/dashboard-account";
import {
  createManagerPackage,
  fetchManagerCategories,
  fetchManagerPackages,
  setManagerPackageActive,
  updateManagerPackage,
  type ManagerPackage,
  type ManagerPackageInput,
} from "@/lib/manager-packages-api";
import { useAuthSession } from "@/lib/auth-session";

const fallbackImage = "https://images.unsplash.com/photo-1555244162-803834f70033?auto=format&fit=crop&w=1200&q=85";

type PackageFormState = {
  name: string;
  description: string;
  image: string;
  categoryId: string;
  pricePerPerson: string;
  minGuests: string;
  menuItems: string;
};

const emptyForm: PackageFormState = {
  name: "",
  description: "",
  image: "",
  categoryId: "",
  pricePerPerson: "",
  minGuests: "",
  menuItems: "",
};

function formatMoney(amount: number) {
  return `৳${amount.toLocaleString("en-BD", { maximumFractionDigits: 0 })}`;
}

function formatStatus(isActive: boolean) {
  return isActive ? "Active" : "Inactive";
}

function formFromPackage(packageItem: ManagerPackage): PackageFormState {
  return {
    name: packageItem.name,
    description: packageItem.description,
    image: packageItem.image,
    categoryId: packageItem.categoryId,
    pricePerPerson: String(packageItem.pricePerPerson),
    minGuests: String(packageItem.minGuests ?? ""),
    menuItems: packageItem.menuItems.map((item) => item.name).join("\n"),
  };
}

function toPackageInput(form: PackageFormState): ManagerPackageInput {
  return {
    name: form.name.trim(),
    description: form.description.trim(),
    image: form.image.trim(),
    categoryId: form.categoryId,
    pricePerPerson: Number(form.pricePerPerson),
    minGuests: Number(form.minGuests),
    menuItems: form.menuItems.split("\n").map((name) => ({ name: name.trim() })).filter((item) => item.name),
  };
}

function SidebarLink({ href, label, active = false, onClick }: { href: string; label: string; active?: boolean; onClick: () => void }) {
  return <Link href={href} onClick={onClick} className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-[11px] font-semibold transition ${active ? "bg-[#145b59] text-white" : "text-[#526d67] hover:bg-[#eaf8f3] hover:text-[#0d766a] dark:text-[#afd0c6] dark:hover:bg-[#164c46] dark:hover:text-[#a9ead5]"}`}>
    <span className={`size-1.5 rounded-full ${active ? "bg-[#62c6a5]" : "bg-[#9bb8b0] dark:bg-[#4d877a]"}`} />
    <span>{label}</span>
    {!active && <ChevronRight className="ml-auto" size={13} />}
  </Link>;
}

function PackageCard({ packageItem, onEdit, onToggle, busy }: { packageItem: ManagerPackage; onEdit: () => void; onToggle: () => void; busy: boolean }) {
  return <article className="group flex h-full flex-col overflow-hidden rounded-xl border border-[#dce8e3] bg-white shadow-[0_8px_24px_rgba(20,91,89,.05)] dark:border-[#285951] dark:bg-[#16443f]">
    <div className="relative aspect-[4/2.15] bg-cover bg-center" style={{ backgroundImage: `url(${packageItem.image || fallbackImage})` }} role="img" aria-label={packageItem.name}>
      <span className="absolute left-3 top-3 rounded-full bg-white/95 px-2 py-1 text-[8px] font-bold uppercase tracking-[.08em] text-[#145b59]">{packageItem.category}</span>
      <span className={`absolute right-3 top-3 rounded-full px-2 py-1 text-[8px] font-bold ${packageItem.isActive ? "bg-[#e9faf3] text-[#267267]" : "bg-[#fff3f3] text-[#a44747]"}`}>{formatStatus(packageItem.isActive)}</span>
    </div>
    <div className="flex flex-1 flex-col p-4">
      <h2 className="text-sm font-bold leading-tight text-[#173f3a] dark:text-white">{packageItem.name}</h2>
      <div className="mt-3 grid grid-cols-3 gap-2 border-y border-[#edf3f1] py-3 text-[9px] dark:border-[#285951]">
        <div><p className="text-[#78918c] dark:text-[#afd0c6]">Per Person</p><p className="mt-1 font-bold text-[#145b59] dark:text-[#62c6a5]">{formatMoney(packageItem.pricePerPerson)}</p></div>
        <div><p className="text-[#78918c] dark:text-[#afd0c6]">Min Guests</p><p className="mt-1 font-bold">{packageItem.minGuests ?? "—"}</p></div>
        <div><p className="text-[#78918c] dark:text-[#afd0c6]">Menu Items</p><p className="mt-1 font-bold">{packageItem.menuItems.length} items</p></div>
      </div>
      <p className="mt-3 line-clamp-2 min-h-8 text-[10px] leading-4 text-[#718f89] dark:text-[#afd0c6]">{packageItem.description}</p>
      <div className="mt-auto flex flex-wrap gap-2 pt-4">
        {packageItem.isActive ? <Link href={`/packages/${packageItem._id}`} className="rounded-lg bg-[#145b59] px-3 py-2 text-[9px] font-bold text-white transition hover:bg-[#0d4d4a]">View details</Link> : <span className="rounded-lg bg-[#eef4f2] px-3 py-2 text-[9px] font-semibold text-[#8aa39d] dark:bg-[#1b574f] dark:text-[#afd0c6]">Inactive preview</span>}
        <button type="button" onClick={onEdit} className="rounded-lg border border-[#b9ddd3] px-3 py-2 text-[9px] font-bold text-[#145b59] transition hover:bg-[#eaf8f3] dark:border-[#39766c] dark:text-[#a9ead5] dark:hover:bg-[#1d665c]">Edit</button>
        <button type="button" onClick={onToggle} disabled={busy} className="rounded-lg border border-[#dce8e3] px-3 py-2 text-[9px] font-semibold text-[#526d67] transition hover:border-[#b9ddd3] hover:text-[#145b59] disabled:cursor-not-allowed disabled:opacity-50 dark:border-[#31544b] dark:text-[#afd0c6]">{busy ? "Saving..." : packageItem.isActive ? "Set inactive" : "Set active"}</button>
      </div>
    </div>
  </article>;
}

export default function ManagerPackages() {
  const [dark, setDark] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [packages, setPackages] = useState<ManagerPackage[]>([]);
  const [categories, setCategories] = useState<Awaited<ReturnType<typeof fetchManagerCategories>>>([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All categories");
  const [availability, setAvailability] = useState<"all" | "active" | "inactive">("all");
  const [sort, setSort] = useState<"default" | "priceAsc" | "priceDesc">("default");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ totalPackages: 0, currentPage: 1, totalPages: 0, limit: 12 });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [actionId, setActionId] = useState("");
  const [modalMode, setModalMode] = useState<"create" | "edit" | null>(null);
  const [editingPackage, setEditingPackage] = useState<ManagerPackage | null>(null);
  const [form, setForm] = useState<PackageFormState>(emptyForm);
  const [formError, setFormError] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const { user, signOut } = useAuthSession();

  async function loadPackages() {
    setIsLoading(true);
    setError("");
    try {
      const result = await fetchManagerPackages({ page, limit: 12, search, category, availability, sort });
      setPackages(result.packages);
      setPagination(result.pagination);
    } catch (requestError: unknown) {
      setError(requestError instanceof Error ? requestError.message : "Unable to load your packages.");
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    let active = true;
    fetchManagerCategories().then((loadedCategories) => { if (active) setCategories(loadedCategories); }).catch(() => { if (active) setCategories([]); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    let active = true;
    fetchManagerPackages({ page, limit: 12, search, category, availability, sort })
      .then((result) => { if (active) { setPackages(result.packages); setPagination(result.pagination); } })
      .catch((requestError: unknown) => { if (active) setError(requestError instanceof Error ? requestError.message : "Unable to load your packages."); })
      .finally(() => { if (active) setIsLoading(false); });
    return () => { active = false; };
  }, [availability, category, page, search, sort]);

  const activeCount = useMemo(() => packages.filter((packageItem) => packageItem.isActive).length, [packages]);

  function updateFilter<T extends keyof PackageFormState>(field: T, value: PackageFormState[T]) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function clearFilters() {
    setSearch("");
    setCategory("All categories");
    setAvailability("all");
    setSort("default");
    setPage(1);
  }

  function openCreate() {
    setEditingPackage(null);
    setForm({ ...emptyForm, categoryId: categories[0]?._id || "" });
    setFormError("");
    setModalMode("create");
  }

  function openEdit(packageItem: ManagerPackage) {
    setEditingPackage(packageItem);
    setForm(formFromPackage(packageItem));
    setFormError("");
    setModalMode("edit");
  }

  async function handleSave(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError("");
    const input = toPackageInput(form);
    if (!input.name || !input.description || !input.categoryId || !Number.isFinite(input.pricePerPerson) || !Number.isFinite(input.minGuests)) {
      setFormError("Complete the required package fields before saving.");
      return;
    }

    setIsSaving(true);
    try {
      if (modalMode === "edit" && editingPackage) await updateManagerPackage(editingPackage._id, input);
      else await createManagerPackage(input);
      setModalMode(null);
      setNotice(modalMode === "edit" ? "Package updated successfully." : "Package created successfully.");
      await loadPackages();
    } catch (saveError: unknown) {
      setFormError(saveError instanceof Error ? saveError.message : "Unable to save this package.");
    } finally {
      setIsSaving(false);
    }
  }

  async function handleToggle(packageItem: ManagerPackage) {
    setActionId(packageItem._id);
    setNotice("");
    try {
      await setManagerPackageActive(packageItem._id, !packageItem.isActive);
      setNotice(`Package ${packageItem.isActive ? "set inactive" : "activated"} successfully.`);
      await loadPackages();
    } catch (toggleError: unknown) {
      setError(toggleError instanceof Error ? toggleError.message : "Unable to update package availability.");
    } finally {
      setActionId("");
    }
  }

  async function handleSignOut() {
    await signOut();
    window.location.assign("/");
  }

  const displayName = user?.name || user?.email?.split("@")[0] || "Manager";

  return <main className={`caterza-dashboard ${dark ? "dark min-h-screen bg-[#102625] text-[#eaf5f0]" : "min-h-screen bg-[#f2f8f7] text-[#193936]"}`}>
    <div className="flex min-h-screen">
      {mobileOpen && <button type="button" aria-label="Close manager menu" onClick={() => setMobileOpen(false)} className="fixed inset-0 z-30 bg-[#062f2b]/40 lg:hidden" />}
      <aside className={`fixed inset-y-0 left-0 z-40 flex w-64 shrink-0 flex-col border-r border-[#dce8e3] bg-white px-4 py-5 transition-transform dark:border-[#285951] dark:bg-[#103b37] lg:static lg:translate-x-0 ${mobileOpen ? "translate-x-0" : "-translate-x-full"}`}>
        <div className="flex items-center justify-between px-2"><div><BrandLogo dark={dark} priority /><p className="ml-10 mt-0.5 text-[9px] font-bold uppercase tracking-[.14em] text-[#0d766a] dark:text-[#62c6a5]">Manager portal</p></div><button type="button" onClick={() => setMobileOpen(false)} aria-label="Close manager menu" className="rounded-lg p-1.5 text-[#6f9189] lg:hidden"><X size={18} /></button></div>
        <nav className="mt-8 space-y-1" aria-label="Manager dashboard navigation">
          <SidebarLink href="/dashboard/manager" label="Dashboard" onClick={() => setMobileOpen(false)} />
          <SidebarLink href="/dashboard/manager/packages" label="My Packages" active onClick={() => setMobileOpen(false)} />
          <SidebarLink href="/dashboard/manager#booking-requests" label="Booking Requests" onClick={() => setMobileOpen(false)} />
          <SidebarLink href="/dashboard/manager#upcoming-events" label="Events" onClick={() => setMobileOpen(false)} />
          <SidebarLink href="/dashboard/manager#payments" label="Payments" onClick={() => setMobileOpen(false)} />
          <SidebarLink href="/dashboard/manager#business-profile" label="Business Profile" onClick={() => setMobileOpen(false)} />
        </nav>
        <div className="mt-auto space-y-1"><DashboardBackToHome dark={dark} /><button type="button" onClick={handleSignOut} className="flex items-center gap-3 px-3 py-2.5 text-[11px] font-semibold text-[#b14f4f] transition hover:text-[#8e3030]"><ChevronRight className="rotate-180" size={14} /> Logout</button></div>
      </aside>

      <div className="min-w-0 flex-1">
        <header className="border-b border-[#dce8e3] bg-white/95 px-5 py-3 dark:border-[#285951] dark:bg-[#092f2c]/95 lg:px-8"><div className="flex items-center justify-between gap-4"><button type="button" onClick={() => setMobileOpen(true)} aria-label="Open manager menu" className="rounded-lg p-2 text-[#0d766a] lg:hidden"><Menu size={20} /></button><div className="min-w-0"><h1 className="truncate text-base font-bold tracking-[-.02em] sm:text-lg">My Catering Packages</h1><p className="truncate text-[10px] text-[#78918c] dark:text-[#afd0c6]">Welcome back, {displayName} · Manager Portal</p></div><div className="ml-auto flex items-center gap-2"><button type="button" onClick={() => setDark(!dark)} aria-label="Toggle color theme" className="grid size-8 place-items-center rounded-lg border border-[#d7ebe5] text-[#0d766a] dark:border-[#2d625b] dark:text-[#a9ead5]">{dark ? <Sun size={14} /> : <Moon size={14} />}</button>{user && <DashboardAccount name={user.name} email={user.email} image={user.image} role={user.role} dark={dark} />}</div></div></header>
        <section className="px-5 py-6 lg:px-8 lg:py-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><p className="text-[10px] font-bold uppercase tracking-[.16em] text-[#0d766a] dark:text-[#62c6a5]">Catalogue management</p><h2 className="mt-2 text-2xl font-bold tracking-[-.04em] sm:text-3xl">My Catering Packages</h2><p className="mt-2 text-xs text-[#78918c] dark:text-[#afd0c6]">Manage your packages and included menus.</p></div><button type="button" onClick={openCreate} className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#145b59] px-4 py-2.5 text-[10px] font-bold text-white transition hover:bg-[#0d4d4a]"><Plus size={14} /> Create New Package</button></div>

          <section className="mt-6 rounded-xl border border-[#dce8e3] bg-white p-4 shadow-[0_8px_24px_rgba(20,91,89,.05)] dark:border-[#285951] dark:bg-[#103b37]"><div className="flex items-center justify-between gap-3"><div><h3 className="text-xs font-bold">Search and filter packages</h3><p className="mt-1 text-[9px] text-[#78918c] dark:text-[#afd0c6]">Find a package by name, category, or availability.</p></div><button type="button" onClick={clearFilters} className="text-[10px] font-semibold text-[#0d766a] dark:text-[#62c6a5]">Clear filters</button></div><div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-4"><label className="flex items-center gap-2 rounded-lg border border-[#dce8e3] bg-[#f8fcfb] px-3 py-2 text-[10px] text-[#78918c] dark:border-[#285951] dark:bg-[#0d3935] dark:text-[#afd0c6] md:col-span-2 xl:col-span-1"><Search size={14} /><span className="sr-only">Search package</span><input value={search} onChange={(event) => { setSearch(event.target.value); setPage(1); }} placeholder="Search by package name..." className="min-w-0 flex-1 bg-transparent outline-none placeholder:text-[#9bb2ad]" /></label><label className="flex items-center gap-2 rounded-lg border border-[#dce8e3] bg-[#f8fcfb] px-3 py-2 text-[10px] dark:border-[#285951] dark:bg-[#0d3935]"><span className="text-[#78918c] dark:text-[#afd0c6]">Category</span><select value={category} onChange={(event) => { setCategory(event.target.value); setPage(1); }} className="min-w-0 flex-1 bg-transparent text-[#193936] outline-none dark:text-[#eaf5f0]"><option>All categories</option>{categories.map((item) => <option key={item._id}>{item.name}</option>)}</select></label><label className="flex items-center gap-2 rounded-lg border border-[#dce8e3] bg-[#f8fcfb] px-3 py-2 text-[10px] dark:border-[#285951] dark:bg-[#0d3935]"><span className="text-[#78918c] dark:text-[#afd0c6]">Availability</span><select value={availability} onChange={(event) => { setAvailability(event.target.value as typeof availability); setPage(1); }} className="min-w-0 flex-1 bg-transparent text-[#193936] outline-none dark:text-[#eaf5f0]"><option value="all">All status</option><option value="active">Active</option><option value="inactive">Inactive</option></select></label><label className="flex items-center gap-2 rounded-lg border border-[#dce8e3] bg-[#f8fcfb] px-3 py-2 text-[10px] dark:border-[#285951] dark:bg-[#0d3935]"><span className="text-[#78918c] dark:text-[#afd0c6]">Sort by price</span><select value={sort} onChange={(event) => { setSort(event.target.value as typeof sort); setPage(1); }} className="min-w-0 flex-1 bg-transparent text-[#193936] outline-none dark:text-[#eaf5f0]"><option value="default">Default order</option><option value="priceAsc">Lowest first</option><option value="priceDesc">Highest first</option></select></label></div><div className="mt-3 flex items-center gap-2 text-[9px] text-[#78918c] dark:text-[#afd0c6]"><Filter size={12} /> Showing {pagination.totalPackages} matching package{pagination.totalPackages === 1 ? "" : "s"} <span className="ml-auto">{activeCount} active on this page</span></div></section>

          {notice && <p role="status" className="mt-4 rounded-lg border border-[#b9e6d7] bg-[#e9faf3] px-3 py-2 text-xs font-semibold text-[#267267] dark:border-[#2d665c] dark:bg-[#164c46] dark:text-[#9de5cc]">{notice}</p>}
          {error && <div role="alert" className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#efc7c7] bg-[#fff3f3] px-3 py-2 text-xs font-semibold text-[#a44747] dark:border-[#754646] dark:bg-[#3d2424] dark:text-[#f2a9a9]"><span>{error}</span><button type="button" onClick={() => void loadPackages()} className="rounded-lg bg-[#a44747] px-3 py-2 text-[10px] text-white">Retry</button></div>}
          {isLoading && <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">{[1, 2, 3].map((item) => <div key={item} className="h-80 animate-pulse rounded-xl border border-[#dce8e3] bg-white dark:border-[#285951] dark:bg-[#16443f]" />)}</div>}
          {!isLoading && !error && packages.length === 0 && <div className="mt-6 rounded-xl border border-dashed border-[#bfded4] bg-white px-6 py-16 text-center dark:border-[#285951] dark:bg-[#103b37]"><CheckCircle2 size={26} className="mx-auto text-[#0d766a]" /><p className="mt-3 text-sm font-bold">No packages found</p><p className="mt-1 text-[11px] text-[#78918c] dark:text-[#afd0c6]">Try changing your filters or create a new package for your catalogue.</p><button type="button" onClick={openCreate} className="mt-4 rounded-lg bg-[#145b59] px-4 py-2.5 text-[10px] font-bold text-white">Create New Package</button></div>}
          {!isLoading && !error && packages.length > 0 && <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">{packages.map((packageItem) => <PackageCard key={packageItem._id} packageItem={packageItem} onEdit={() => openEdit(packageItem)} onToggle={() => void handleToggle(packageItem)} busy={actionId === packageItem._id} />)}</div>}
          {pagination.totalPages > 1 && <div className="mt-6 flex items-center justify-between rounded-xl border border-[#dce8e3] bg-white px-4 py-3 text-[10px] dark:border-[#285951] dark:bg-[#103b37]"><span>Page {pagination.currentPage} of {pagination.totalPages}</span><div className="flex gap-2"><button type="button" disabled={page <= 1} onClick={() => setPage((current) => current - 1)} className="rounded-lg border border-[#dce8e3] px-3 py-2 font-semibold disabled:opacity-40 dark:border-[#31544b]">Previous</button><button type="button" disabled={page >= pagination.totalPages} onClick={() => setPage((current) => current + 1)} className="rounded-lg bg-[#145b59] px-3 py-2 font-semibold text-white disabled:opacity-40">Next</button></div></div>}
        </section>
      </div>
    </div>

    {modalMode && <div className="fixed inset-0 z-50 grid place-items-center bg-[#062f2b]/50 p-4"><div role="dialog" aria-modal="true" aria-labelledby="package-dialog-title" className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#dce8e3] bg-white p-5 shadow-2xl dark:border-[#285951] dark:bg-[#103b37]"><div className="flex items-start justify-between gap-4"><div><p className="text-[10px] font-bold uppercase tracking-[.14em] text-[#0d766a] dark:text-[#62c6a5]">Package catalogue</p><h2 id="package-dialog-title" className="mt-1 text-lg font-bold">{modalMode === "edit" ? "Edit package" : "Create new package"}</h2><p className="mt-1 text-[10px] text-[#78918c] dark:text-[#afd0c6]">Package pricing and menu details are managed by your business.</p></div><button type="button" onClick={() => setModalMode(null)} aria-label="Close package form" className="rounded-lg p-2 text-[#526d67] dark:text-[#afd0c6]"><X size={18} /></button></div><form onSubmit={(event) => void handleSave(event)} className="mt-5 grid gap-4 sm:grid-cols-2"><label className="sm:col-span-2"><span className="text-[10px] font-bold">Package name</span><input required value={form.name} onChange={(event) => updateFilter("name", event.target.value)} className="mt-1 w-full rounded-lg border border-[#dce8e3] bg-[#f8fcfb] px-3 py-2.5 text-xs outline-none focus:border-[#72cbb0] dark:border-[#31544b] dark:bg-[#0d3935]" placeholder="e.g. Royal Garden Wedding Feast" /></label><label><span className="text-[10px] font-bold">Category</span><select required value={form.categoryId} onChange={(event) => updateFilter("categoryId", event.target.value)} className="mt-1 w-full rounded-lg border border-[#dce8e3] bg-[#f8fcfb] px-3 py-2.5 text-xs outline-none dark:border-[#31544b] dark:bg-[#0d3935]"><option value="">Select category</option>{categories.map((item) => <option key={item._id} value={item._id}>{item.name}</option>)}</select></label><label><span className="text-[10px] font-bold">Image URL (optional)</span><input value={form.image} onChange={(event) => updateFilter("image", event.target.value)} className="mt-1 w-full rounded-lg border border-[#dce8e3] bg-[#f8fcfb] px-3 py-2.5 text-xs outline-none focus:border-[#72cbb0] dark:border-[#31544b] dark:bg-[#0d3935]" placeholder="https://..." /></label><label><span className="text-[10px] font-bold">Price per person</span><input required type="number" min="1" step="1" value={form.pricePerPerson} onChange={(event) => updateFilter("pricePerPerson", event.target.value)} className="mt-1 w-full rounded-lg border border-[#dce8e3] bg-[#f8fcfb] px-3 py-2.5 text-xs outline-none focus:border-[#72cbb0] dark:border-[#31544b] dark:bg-[#0d3935]" placeholder="1250" /></label><label><span className="text-[10px] font-bold">Minimum guests</span><input required type="number" min="1" step="1" value={form.minGuests} onChange={(event) => updateFilter("minGuests", event.target.value)} className="mt-1 w-full rounded-lg border border-[#dce8e3] bg-[#f8fcfb] px-3 py-2.5 text-xs outline-none focus:border-[#72cbb0] dark:border-[#31544b] dark:bg-[#0d3935]" placeholder="50" /></label><label className="sm:col-span-2"><span className="text-[10px] font-bold">Description</span><textarea required rows={3} value={form.description} onChange={(event) => updateFilter("description", event.target.value)} className="mt-1 w-full rounded-lg border border-[#dce8e3] bg-[#f8fcfb] px-3 py-2.5 text-xs outline-none focus:border-[#72cbb0] dark:border-[#31544b] dark:bg-[#0d3935]" placeholder="Describe the menu and service included in this package." /></label><label className="sm:col-span-2"><span className="text-[10px] font-bold">Menu items</span><textarea rows={4} value={form.menuItems} onChange={(event) => updateFilter("menuItems", event.target.value)} className="mt-1 w-full rounded-lg border border-[#dce8e3] bg-[#f8fcfb] px-3 py-2.5 text-xs outline-none focus:border-[#72cbb0] dark:border-[#31544b] dark:bg-[#0d3935]" placeholder={"One menu item per line\nChicken Roast\nGarden Salad"} /><span className="mt-1 block text-[9px] text-[#78918c] dark:text-[#afd0c6]">Add one menu item per line.</span></label>{formError && <p role="alert" className="sm:col-span-2 rounded-lg border border-[#efc7c7] bg-[#fff3f3] px-3 py-2 text-[10px] font-semibold text-[#a44747]">{formError}</p>}<div className="flex justify-end gap-2 border-t border-[#edf3f1] pt-4 sm:col-span-2 dark:border-[#285951]"><button type="button" onClick={() => setModalMode(null)} className="rounded-lg border border-[#dce8e3] px-4 py-2.5 text-[10px] font-bold dark:border-[#31544b]">Cancel</button><button type="submit" disabled={isSaving} className="rounded-lg bg-[#145b59] px-4 py-2.5 text-[10px] font-bold text-white disabled:cursor-not-allowed disabled:opacity-60">{isSaving ? "Saving..." : modalMode === "edit" ? "Save changes" : "Create package"}</button></div></form></div></div>}
  </main>;
}
