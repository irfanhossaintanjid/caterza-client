"use client";

import {
  Building2,
  CalendarDays,
  ChevronRight,
  ClipboardList,
  CreditCard,
  Edit3,
  Eye,
  LayoutDashboard,
  Menu,
  Moon,
  PackageCheck,
  Plus,
  Search,
  Sun,
  X,
} from "lucide-react/dist/cjs/lucide-react.js";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import BrandLogo from "@/components/shared/brand-logo";
import { DashboardAccount, DashboardBackToHome } from "@/components/dashboard/dashboard-account";
import {
  createManagerPackage,
  deleteManagerPackage,
  fetchManagerCategories,
  fetchManagerPackages,
  updateManagerPackage,
  updateManagerPackageStatus,
  type ManagerPackage,
  type ManagerPackageFilters,
  type ManagerPackageInput,
} from "@/lib/manager-packages-api";
import { useAuthSession } from "@/lib/auth-session";
import { getUserFacingError, showError, showSuccess } from "@/lib/notifications/toast";
import type { CatalogCategory } from "@/lib/catalog-api";
import { useRouter } from "next/navigation";
import styles from "./manager-packages.module.css";

const fallbackImage = "https://images.unsplash.com/photo-1555244162-803834f70033?auto=format&fit=crop&w=1200&q=85";

function formatMoney(amount: number) {
  return `৳${amount.toLocaleString("en-BD", { maximumFractionDigits: 0 })}`;
}

function statusClass(isActive: boolean) {
  return isActive
    ? "border-[#b9e6d7] bg-[#e9faf3] text-[#267267] dark:border-[#2d665c] dark:bg-[#164c46] dark:text-[#9de5cc]"
    : "border-[#efc7c7] bg-[#fff3f3] text-[#a44747] dark:border-[#754646] dark:bg-[#3d2424] dark:text-[#f2a9a9]";
}

function SidebarLink({ href, label, icon: Icon, active, onClick }: { href: string; label: string; icon: typeof LayoutDashboard; active?: boolean; onClick: () => void }) {
  const destination = href === "/dashboard/manager#booking-requests"
    ? "/dashboard/manager/booking-requests"
    : href === "/dashboard/manager#upcoming-events"
      ? "/dashboard/manager/events"
      : href === "/dashboard/manager#payments"
        ? "/dashboard/manager/payments"
      : href === "/dashboard/manager#business-profile"
        ? "/dashboard/manager/profile"
      : href;
  return <Link href={destination} onClick={onClick} className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-[11px] font-semibold transition ${active ? "bg-[#145b59] text-white" : "text-[#526d67] hover:bg-[#eaf8f3] hover:text-[#0d766a] dark:text-[#afd0c6] dark:hover:bg-[#164c46] dark:hover:text-[#a9ead5]"}`}>
    <Icon size={14} /><span>{label}</span>{!active && <ChevronRight className="ml-auto" size={13} />}
  </Link>;
}

function emptyForm(): ManagerPackageInput {
  return { name: "", description: "", additionalInfo: "", image: "", categoryId: "", pricePerPerson: 0, minGuests: 1, menuItems: [] };
}

function PackageForm({ categories, initialPackage, isSaving, error, onClose, onSubmit }: { categories: CatalogCategory[]; initialPackage: ManagerPackage | null; isSaving: boolean; error: string; onClose: () => void; onSubmit: (input: ManagerPackageInput) => Promise<void> }) {
  const [form, setForm] = useState<ManagerPackageInput>(() => initialPackage ? {
    name: initialPackage.name,
    description: initialPackage.description,
    additionalInfo: initialPackage.additionalInfo || "",
    image: initialPackage.image,
    categoryId: initialPackage.categoryId,
    pricePerPerson: initialPackage.pricePerPerson,
    minGuests: initialPackage.minGuests || 1,
    menuItems: initialPackage.menuItems.map((item) => ({ name: item.name, description: item.description || "", category: item.category || "", ...(item.image ? { image: item.image } : {}) })),
  } : emptyForm());
  const [menuDraft, setMenuDraft] = useState({ name: "", category: "", description: "", image: "" });
  const [editingMenuIndex, setEditingMenuIndex] = useState<number | null>(null);
  const [validationError, setValidationError] = useState("");

  function updateField(field: keyof ManagerPackageInput, value: string | number) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function saveMenuItem() {
    if (!menuDraft.name.trim()) {
      setValidationError("Enter a name for the menu item.");
      return;
    }
    const item = {
      name: menuDraft.name.trim(),
      category: menuDraft.category.trim(),
      description: menuDraft.description.trim(),
      ...(menuDraft.image.trim() ? { image: menuDraft.image.trim() } : {}),
    };
    setForm((current) => ({
      ...current,
      menuItems: editingMenuIndex === null
        ? [...current.menuItems, item]
        : current.menuItems.map((menuItem, index) => index === editingMenuIndex ? item : menuItem),
    }));
    setMenuDraft({ name: "", category: "", description: "", image: "" });
    setEditingMenuIndex(null);
    setValidationError("");
  }

  function editMenuItem(index: number) {
    const item = form.menuItems[index];
    setMenuDraft({ name: item.name, category: item.category || "", description: item.description || "", image: item.image || "" });
    setEditingMenuIndex(index);
  }

  function removeMenuItem(index: number) {
    setForm((current) => ({ ...current, menuItems: current.menuItems.filter((_, itemIndex) => itemIndex !== index) }));
    if (editingMenuIndex === index) {
      setMenuDraft({ name: "", category: "", description: "", image: "" });
      setEditingMenuIndex(null);
    }
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextForm = { ...form };

    if (!nextForm.name.trim() || !nextForm.description.trim() || !nextForm.categoryId || nextForm.pricePerPerson <= 0 || !Number.isInteger(nextForm.minGuests) || nextForm.minGuests <= 0) {
      setValidationError("Complete the package name, description, category, price, and minimum guest count.");
      return;
    }

    setValidationError("");
    await onSubmit(nextForm);
  }

  return <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#062f2b]/50 p-4" role="dialog" aria-modal="true" aria-labelledby="package-form-title"><div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#dce8e3] bg-white p-5 shadow-2xl dark:border-[#285951] dark:bg-[#103b37] sm:p-6"><div className="flex items-start justify-between gap-4"><div><h2 id="package-form-title" className="text-base font-bold">{initialPackage ? "Edit catering package" : "Create new package"}</h2><p className="mt-1 text-[10px] text-[#78918c] dark:text-[#afd0c6]">Keep your menu, pricing, and guest requirements up to date.</p></div><button type="button" onClick={onClose} aria-label="Close package form" className="rounded-lg p-2 text-[#78918c] hover:bg-[#eaf8f3] dark:hover:bg-[#164c46]"><X size={17} /></button></div><form onSubmit={handleSubmit} className="mt-5 space-y-4"><div className="grid gap-4 sm:grid-cols-2"><label className="sm:col-span-2"><span className="form-label">Package name</span><input value={form.name} onChange={(event) => updateField("name", event.target.value)} className="form-input" placeholder="e.g. Royal Garden Wedding Feast" maxLength={120} /></label><label className="sm:col-span-2"><span className="form-label">Description</span><textarea value={form.description} onChange={(event) => updateField("description", event.target.value)} className="form-input min-h-24 resize-y" placeholder="Describe the menu and service." maxLength={1000} /></label><label className="sm:col-span-2"><span className="form-label">Additional information</span><textarea value={form.additionalInfo || ""} onChange={(event) => updateField("additionalInfo", event.target.value)} className="form-input min-h-20 resize-y" placeholder="Optional notes shown to customers on the package details page." maxLength={1000} /></label><label><span className="form-label">Category</span><select value={form.categoryId} onChange={(event) => updateField("categoryId", event.target.value)} className="form-input"><option value="">Select category</option>{categories.map((category) => <option key={category._id} value={category._id}>{category.name}</option>)}</select></label><label><span className="form-label">Image URL</span><input value={form.image} onChange={(event) => updateField("image", event.target.value)} className="form-input" placeholder="https://..." type="url" /></label><label><span className="form-label">Price per person</span><input value={form.pricePerPerson || ""} onChange={(event) => updateField("pricePerPerson", Number(event.target.value))} className="form-input" type="number" min="1" step="1" /></label><label><span className="form-label">Minimum guests</span><input value={form.minGuests || ""} onChange={(event) => updateField("minGuests", Number(event.target.value))} className="form-input" type="number" min="1" step="1" /></label>  <div className="sm:col-span-2"><span className="form-label">Menu items</span>{form.menuItems.length > 0 && <div className="mb-3 space-y-2">{form.menuItems.map((item, index) => <div key={`${item.name}-${index}`} className="flex items-start gap-3 rounded-lg border border-[#dce8e3] p-3 dark:border-[#285951]"><div className="min-w-0 flex-1"><p className="text-[10px] font-bold">{item.name}</p>{item.category && <p className="mt-1 text-[8px] text-[#78918c] dark:text-[#afd0c6]">{item.category}</p>}{item.description && <p className="mt-1 text-[9px] text-[#78918c] dark:text-[#afd0c6]">{item.description}</p>}</div><div className="flex gap-1"><button type="button" onClick={() => editMenuItem(index)} className="rounded-lg border border-[#c6ddd5] px-2 py-1.5 text-[9px] font-bold text-[#145b59] dark:border-[#31544b] dark:text-[#a9ead5]">Edit</button><button type="button" onClick={() => removeMenuItem(index)} className="rounded-lg border border-[#efc7c7] px-2 py-1.5 text-[9px] font-bold text-[#a44747] dark:border-[#754646] dark:text-[#f2a9a9]">Remove</button></div></div>)}</div>}<div className="grid gap-3 rounded-lg border border-[#dce8e3] p-3 dark:border-[#285951] sm:grid-cols-2"><label><span className="form-label">Item name</span><input value={menuDraft.name} onChange={(event) => setMenuDraft((current) => ({ ...current, name: event.target.value }))} className="form-input" placeholder="e.g. Chicken biryani" /></label><label><span className="form-label">Category</span><input value={menuDraft.category} onChange={(event) => setMenuDraft((current) => ({ ...current, category: event.target.value }))} className="form-input" placeholder="Optional" /></label><label className="sm:col-span-2"><span className="form-label">Description</span><textarea value={menuDraft.description} onChange={(event) => setMenuDraft((current) => ({ ...current, description: event.target.value }))} className="form-input min-h-16 resize-y" placeholder="Optional description" /></label><label className="sm:col-span-2"><span className="form-label">Image URL</span><input value={menuDraft.image} onChange={(event) => setMenuDraft((current) => ({ ...current, image: event.target.value }))} className="form-input" placeholder="https://..." type="url" /></label><div className="sm:col-span-2 flex justify-end gap-2">{editingMenuIndex !== null && <button type="button" onClick={() => { setEditingMenuIndex(null); setMenuDraft({ name: "", category: "", description: "", image: "" }); }} className="rounded-lg border border-[#c6ddd5] px-3 py-2 text-[9px] font-bold text-[#526d67] dark:border-[#31544b] dark:text-[#b8d0c7]">Cancel edit</button>}<button type="button" onClick={saveMenuItem} className="rounded-lg border border-[#62c6a5] px-3 py-2 text-[9px] font-bold text-[#145b59] dark:border-[#62c6a5] dark:text-[#a9ead5]">{editingMenuIndex === null ? "Add menu item" : "Save menu item"}</button></div></div></div></div>{(validationError || error) && <p className="rounded-lg border border-[#efc7c7] bg-[#fff3f3] px-3 py-2 text-[10px] font-semibold text-[#a44747] dark:border-[#754646] dark:bg-[#3d2424] dark:text-[#f2a9a9]">{validationError || error}</p>}<div className="flex justify-end gap-2 border-t border-[#edf3f1] pt-4 dark:border-[#285951]"><button type="button" onClick={onClose} className="rounded-lg border border-[#c6ddd5] px-4 py-2.5 text-[10px] font-bold text-[#526d67] dark:border-[#31544b] dark:text-[#b8d0c7]">Cancel</button><button type="submit" disabled={isSaving} className="rounded-lg bg-[#145b59] px-4 py-2.5 text-[10px] font-bold text-white disabled:cursor-not-allowed disabled:opacity-60 dark:bg-[#62c6a5] dark:text-[#102625]">{isSaving ? "Saving..." : initialPackage ? "Save changes" : "Create package"}</button></div></form></div></div>;
}

function PackageCard({ packageItem, isUpdating, isDeleting, onEdit, onToggle, onDelete }: { packageItem: ManagerPackage; isUpdating: boolean; isDeleting: boolean; onEdit: () => void; onToggle: () => void; onDelete: () => void }) {
  return <article className="group overflow-hidden rounded-xl border border-[#dce8e3] bg-white shadow-[0_8px_24px_rgba(20,91,89,.05)] dark:border-[#285951] dark:bg-[#16443f]"><div className="relative aspect-[4/3] bg-cover bg-center" style={{ backgroundImage: `url(${packageItem.image || fallbackImage})` }}><span className="absolute left-3 top-3 rounded-full bg-white/95 px-2 py-1 text-[8px] font-bold uppercase tracking-[.08em] text-[#145b59]">{packageItem.category}</span><span className={`absolute right-3 top-3 rounded-full border px-2 py-1 text-[8px] font-bold ${statusClass(packageItem.isActive)}`}>{packageItem.isActive ? "Active" : "Inactive"}</span></div><div className="p-4"><h3 className="min-h-10 text-sm font-bold leading-tight">{packageItem.name}</h3><div className="mt-3 grid grid-cols-3 gap-2 border-y border-[#edf3f1] py-3 text-[9px] dark:border-[#285951]"><span><strong className="block text-[8px] text-[#78918c] dark:text-[#afd0c6]">Per person</strong><b className="mt-1 block text-[#145b59] dark:text-[#62c6a5]">{formatMoney(packageItem.pricePerPerson)}</b></span><span><strong className="block text-[8px] text-[#78918c] dark:text-[#afd0c6]">Min guests</strong><b className="mt-1 block">{packageItem.minGuests ?? "—"}</b></span><span><strong className="block text-[8px] text-[#78918c] dark:text-[#afd0c6]">Menu items</strong><b className="mt-1 block">{packageItem.menuItems.length} items</b></span></div><p className="mt-3 line-clamp-2 min-h-8 text-[10px] leading-4 text-[#78918c] dark:text-[#afd0c6]">{packageItem.description}</p><div className="mt-4 flex flex-wrap gap-2"><Link href={`/packages/${packageItem._id}`} className="inline-flex items-center gap-1.5 rounded-lg bg-[#145b59] px-2.5 py-2 text-[9px] font-bold text-white transition hover:bg-[#0d4945]"><Eye size={12} /> View details</Link><button type="button" onClick={onEdit} className="inline-flex items-center gap-1.5 rounded-lg border border-[#c6ddd5] px-2.5 py-2 text-[9px] font-bold text-[#145b59] transition hover:bg-[#eaf8f3] dark:border-[#31544b] dark:text-[#a9ead5] dark:hover:bg-[#1d665c]"><Edit3 size={12} /> Edit</button><button type="button" onClick={onToggle} disabled={isUpdating} className="rounded-lg border border-[#c6ddd5] px-2.5 py-2 text-[9px] font-bold text-[#526d67] transition hover:bg-[#eaf8f3] disabled:cursor-not-allowed disabled:opacity-60 dark:border-[#31544b] dark:text-[#b8d0c7] dark:hover:bg-[#1d665c]">{isUpdating ? "Updating..." : packageItem.isActive ? "Set inactive" : "Set active"}</button><button type="button" onClick={onDelete} disabled={isDeleting || isUpdating} className="rounded-lg border border-[#efc7c7] px-2.5 py-2 text-[9px] font-bold text-[#a44747] transition hover:bg-[#fff3f3] disabled:cursor-not-allowed disabled:opacity-60 dark:border-[#754646] dark:text-[#f2a9a9] dark:hover:bg-[#3d2424]">{isDeleting ? "Deleting..." : "Delete"}</button></div></div></article>;
}

export default function ManagerPackages() {
  const router = useRouter();
  const { user, signOut } = useAuthSession();
  const [dark, setDark] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [packages, setPackages] = useState<ManagerPackage[]>([]);
  const [categories, setCategories] = useState<CatalogCategory[]>([]);
  const [pagination, setPagination] = useState({ totalPackages: 0, currentPage: 1, totalPages: 0, limit: 12 });
  const [filters, setFilters] = useState<Required<Pick<ManagerPackageFilters, "search" | "category" | "availability" | "sort">>>({ search: "", category: "", availability: "all", sort: "default" });
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [formError, setFormError] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [updatingId, setUpdatingId] = useState("");
  const [deletingId, setDeletingId] = useState("");
  const [editingPackage, setEditingPackage] = useState<ManagerPackage | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [statusPackage, setStatusPackage] = useState<ManagerPackage | null>(null);
  const [deletePackage, setDeletePackage] = useState<ManagerPackage | null>(null);

  async function loadPackages() {
    setIsLoading(true);
    setError("");
    try {
      const result = await fetchManagerPackages({ ...filters, page, limit: 12 });
      setPackages(result.packages);
      setPagination(result.pagination);
    } catch (requestError: unknown) {
      const message = getUserFacingError(requestError, "Unable to load your packages.");
      setError(message);
      showError(message);
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    let active = true;
    const timeout = window.setTimeout(() => {
      fetchManagerPackages({ ...filters, page, limit: 12 })
        .then((result) => {
          if (active) {
            setPackages(result.packages);
            setPagination(result.pagination);
          }
        })
        .catch((requestError: unknown) => {
          if (active) {
            const message = getUserFacingError(requestError, "Unable to load your packages.");
            setError(message);
            showError(message);
          }
        })
        .finally(() => {
          if (active) setIsLoading(false);
        });
    }, 250);

    return () => {
      active = false;
      window.clearTimeout(timeout);
    };
  }, [filters, page]);

  useEffect(() => {
    let active = true;
    fetchManagerCategories().then((result) => { if (active) setCategories(result); }).catch((requestError: unknown) => {
      if (active) {
        const message = getUserFacingError(requestError, "Unable to load catering categories.");
        setError(message);
        showError(message);
      }
    });
    return () => { active = false; };
  }, []);

  const activeCount = useMemo(() => packages.filter((packageItem) => packageItem.isActive).length, [packages]);

  async function handleSignOut() {
    await signOut();
    router.push("/");
    router.refresh();
  }

  function updateFilter(field: keyof typeof filters, value: string) {
    setPage(1);
    setFilters((current) => ({ ...current, [field]: value }));
  }

  function clearFilters() {
    setPage(1);
    setFilters({ search: "", category: "", availability: "all", sort: "default" });
  }

  function openCreateForm() {
    router.push("/dashboard/manager/packages/new");
  }

  function openEditForm(packageItem: ManagerPackage) {
    setEditingPackage(packageItem);
    setFormError("");
    setFormOpen(true);
  }

  async function handleSubmit(input: ManagerPackageInput) {
    setIsSaving(true);
    setFormError("");
    try {
      if (editingPackage) await updateManagerPackage(editingPackage._id, input);
      else await createManagerPackage(input);
      setFormOpen(false);
      showSuccess(editingPackage ? "Package updated successfully." : "Package created successfully.");
      await loadPackages();
    } catch (requestError: unknown) {
      const message = getUserFacingError(requestError, "Unable to save this package.");
      setFormError(message);
      showError(message);
    } finally {
      setIsSaving(false);
    }
  }

  async function confirmToggle(packageItem: ManagerPackage) {
    setUpdatingId(packageItem._id);
    setStatusPackage(null);
    setError("");
    try {
      await updateManagerPackageStatus(packageItem._id, !packageItem.isActive);
      setPackages((current) => current.map((item) => item._id === packageItem._id ? { ...item, isActive: !item.isActive } : item));
      showSuccess(packageItem.isActive ? "Package deactivated successfully." : "Package activated successfully.");
    } catch (requestError: unknown) {
      const message = getUserFacingError(requestError, "Unable to update package availability.");
      setError(message);
      showError(message);
    } finally {
      setUpdatingId("");
    }
  }

  async function confirmDelete(packageItem: ManagerPackage) {
    setDeletePackage(null);
    setDeletingId(packageItem._id);
    setError("");
    try {
      const result = await deleteManagerPackage(packageItem._id);
      setPackages((current) => current.filter((item) => item._id !== packageItem._id));
      showSuccess(result.message || "Package deleted successfully.");
      await loadPackages();
    } catch (requestError: unknown) {
      const message = getUserFacingError(requestError, "Unable to delete this package.");
      setError(message);
      showError(message);
    } finally {
      setDeletingId("");
    }
  }

  return <main className={`${styles.page} caterza-dashboard ${dark ? "dark min-h-screen bg-[#102625] text-[#eaf5f0]" : "min-h-screen bg-[#f2f8f7] text-[#193936]"}`}>
    <div className="flex min-h-screen">
      {mobileOpen && <button type="button" aria-label="Close manager menu" onClick={() => setMobileOpen(false)} className="fixed inset-0 z-30 bg-[#062f2b]/40 lg:hidden" />}
      <aside className={`fixed inset-y-0 left-0 z-40 flex w-64 shrink-0 flex-col border-r border-[#dce8e3] bg-white px-4 py-5 transition-transform dark:border-[#285951] dark:bg-[#103b37] lg:static lg:translate-x-0 ${mobileOpen ? "translate-x-0" : "-translate-x-full"}`}><div className="flex items-center justify-between px-2"><div><BrandLogo dark={dark} priority /><p className="ml-10 mt-0.5 text-[9px] font-bold uppercase tracking-[.14em] text-[#0d766a] dark:text-[#62c6a5]">Manager portal</p></div><button type="button" onClick={() => setMobileOpen(false)} aria-label="Close manager menu" className="rounded-lg p-1.5 text-[#6f9189] lg:hidden"><X size={18} /></button></div><nav className="mt-8 space-y-1" aria-label="Manager dashboard navigation"><SidebarLink href="/dashboard/manager" label="Dashboard" icon={LayoutDashboard} onClick={() => setMobileOpen(false)} /><SidebarLink href="/dashboard/manager/packages" label="My Packages" icon={PackageCheck} active onClick={() => setMobileOpen(false)} /><SidebarLink href="/dashboard/manager#booking-requests" label="Booking Requests" icon={ClipboardList} onClick={() => setMobileOpen(false)} /><SidebarLink href="/dashboard/manager#upcoming-events" label="Events" icon={CalendarDays} onClick={() => setMobileOpen(false)} /><SidebarLink href="/dashboard/manager#payments" label="Payments" icon={CreditCard} onClick={() => setMobileOpen(false)} /><SidebarLink href="/dashboard/manager#business-profile" label="Business Profile" icon={Building2} onClick={() => setMobileOpen(false)} /></nav><div className="mt-auto space-y-1"><DashboardBackToHome dark={dark} /><button type="button" onClick={handleSignOut} className="flex items-center gap-3 px-3 py-2.5 text-[11px] font-semibold text-[#b14f4f] transition hover:text-[#8e3030]"><ChevronRight className="rotate-180" size={14} /> Logout</button></div></aside>
      <div className="min-w-0 flex-1"><header className="relative z-20 border-b border-[#dce8e3] bg-white/95 px-5 py-3 dark:border-[#285951] dark:bg-[#092f2c]/95 lg:px-8"><div className="flex items-center justify-between gap-4"><button type="button" onClick={() => setMobileOpen(true)} aria-label="Open manager menu" className="rounded-lg p-2 text-[#0d766a] lg:hidden"><Menu size={20} /></button><div className="min-w-0"><h1 className="truncate text-base font-bold tracking-[-.02em] sm:text-lg">My Catering Packages</h1><p className="truncate text-[10px] text-[#78918c] dark:text-[#afd0c6]">Manage your catering packages and included menus.</p></div><div className="ml-auto flex items-center gap-2"><button type="button" onClick={() => setDark(!dark)} aria-label="Toggle color theme" className="grid size-8 place-items-center rounded-lg border border-[#d7ebe5] text-[#0d766a] dark:border-[#2d625b] dark:text-[#a9ead5]">{dark ? <Sun size={14} /> : <Moon size={14} />}</button><DashboardAccount name={user?.name || "Manager"} email={user?.email} image={user?.image} role={user?.role || "manager"} dark={dark} /></div></div></header><section className="px-5 py-6 lg:px-8 lg:py-8"><div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><p className="text-[9px] font-bold uppercase tracking-[.15em] text-[#0d766a] dark:text-[#62c6a5]">Package catalogue</p><h2 className="mt-1 text-2xl font-bold tracking-[-.04em] sm:text-3xl">My Catering Packages</h2><p className="mt-2 text-[11px] text-[#78918c] dark:text-[#afd0c6]">Create and maintain the menus customers can book from your business.</p></div><button type="button" onClick={openCreateForm} className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#145b59] px-4 py-2.5 text-[10px] font-bold text-white transition hover:bg-[#0d4945] dark:bg-[#62c6a5] dark:text-[#102625]"><Plus size={14} /> Create new package</button></div><section className="mt-6 rounded-xl border border-[#dce8e3] bg-white p-4 shadow-[0_8px_24px_rgba(20,91,89,.05)] dark:border-[#285951] dark:bg-[#103b37]"><div className="flex items-center justify-between gap-3"><div><h3 className="text-[11px] font-bold">Search and filter packages</h3><p className="mt-1 text-[9px] text-[#78918c] dark:text-[#afd0c6]">Find a package by name, category, or availability.</p></div><button type="button" onClick={clearFilters} className="text-[9px] font-bold text-[#0d766a] dark:text-[#62c6a5]">Clear filters</button></div><div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4"><label className="xl:col-span-1"><span className="form-label">Search package</span><span className="flex items-center gap-2 rounded-lg border border-[#dce8e3] bg-[#f8fcfb] px-3 dark:border-[#285951] dark:bg-[#16443f]"><Search size={13} className="text-[#78918c]" /><input value={filters.search} onChange={(event) => updateFilter("search", event.target.value)} className="form-input border-0 bg-transparent px-0" placeholder="Search package name..." /></span></label><label><span className="form-label">Category</span><select value={filters.category} onChange={(event) => updateFilter("category", event.target.value)} className="form-input"><option value="">All categories</option>{categories.map((category) => <option key={category._id} value={category.name}>{category.name}</option>)}</select></label><label><span className="form-label">Availability</span><select value={filters.availability} onChange={(event) => updateFilter("availability", event.target.value as typeof filters.availability)} className="form-input"><option value="all">All status</option><option value="active">Active</option><option value="inactive">Inactive</option></select></label><label><span className="form-label">Sort by price</span><select value={filters.sort} onChange={(event) => updateFilter("sort", event.target.value as typeof filters.sort)} className="form-input"><option value="default">Default order</option><option value="priceAsc">Lowest first</option><option value="priceDesc">Highest first</option></select></label></div></section><div className="mt-5 flex flex-wrap items-center justify-between gap-2 text-[10px] text-[#78918c] dark:text-[#afd0c6]"><span>Showing {packages.length} of {pagination.totalPackages} packages</span><span>{activeCount} active on this page</span></div>{error && <div className="mt-3 rounded-lg border border-[#efc7c7] bg-[#fff3f3] px-3 py-2 text-[10px] font-semibold text-[#a44747] dark:border-[#754646] dark:bg-[#3d2424] dark:text-[#f2a9a9]">{error}</div>}{!error && (isLoading ? <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-3"><div className="h-96 animate-pulse rounded-xl bg-[#dcebe7] dark:bg-[#16443f]" /><div className="h-96 animate-pulse rounded-xl bg-[#dcebe7] dark:bg-[#16443f]" /><div className="h-96 animate-pulse rounded-xl bg-[#dcebe7] dark:bg-[#16443f]" /></div> : packages.length > 0 ?       <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{packages.map((packageItem) => <PackageCard key={packageItem._id} packageItem={packageItem} isUpdating={updatingId === packageItem._id} isDeleting={deletingId === packageItem._id} onEdit={() => openEditForm(packageItem)} onToggle={() => setStatusPackage(packageItem)} onDelete={() => setDeletePackage(packageItem)} />)}</div> : <div className="mt-4 rounded-xl border border-dashed border-[#b9ddd3] bg-white px-6 py-16 text-center dark:border-[#39766c] dark:bg-[#103b37]"><PackageCheck size={24} className="mx-auto text-[#0d766a] dark:text-[#62c6a5]" /><p className="mt-3 text-sm font-bold">No packages found</p><p className="mt-1 text-[11px] text-[#78918c] dark:text-[#afd0c6]">Try clearing the filters or create your first catering package.</p><button type="button" onClick={openCreateForm} className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[#145b59] px-4 py-2.5 text-[10px] font-bold text-white"><Plus size={13} /> Create package</button></div>)}<div className="mt-5 flex flex-col items-center justify-center gap-3 border-t border-[#dce8e3] pb-28 pt-4 text-center text-[10px] dark:border-[#285951]"><span>Page {pagination.currentPage} of {Math.max(pagination.totalPages, 1)}</span><div className="flex items-center justify-center gap-2"><button type="button" disabled={pagination.currentPage <= 1 || isLoading} onClick={() => setPage((current) => Math.max(current - 1, 1))} className="rounded-lg border border-[#c6ddd5] px-3 py-2 font-bold text-[#526d67] disabled:cursor-not-allowed disabled:opacity-40 dark:border-[#31544b] dark:text-[#b8d0c7]">Previous</button><button type="button" disabled={pagination.currentPage >= pagination.totalPages || isLoading} onClick={() => setPage((current) => current + 1)} className="rounded-lg bg-[#145b59] px-3 py-2 font-bold text-white disabled:cursor-not-allowed disabled:opacity-40 dark:bg-[#1d665c]">Next</button></div></div></section></div></div>
{statusPackage && <div className="fixed inset-0 z-[60] flex items-center justify-center bg-[#062f2b]/50 p-4" role="dialog" aria-modal="true" aria-labelledby="package-status-confirm-title"><div className="w-full max-w-sm rounded-xl border border-[#dce8e3] bg-white p-5 shadow-2xl dark:border-[#285951] dark:bg-[#103b37]"><h2 id="package-status-confirm-title" className="text-base font-bold">{statusPackage.isActive ? "Deactivate package?" : "Activate package?"}</h2><p className="mt-2 text-[10px] leading-5 text-[#78918c] dark:text-[#afd0c6]">{statusPackage.isActive ? "This package will no longer be available for new bookings." : "This package will become available for new bookings."}</p><div className="mt-5 flex justify-end gap-2"><button type="button" onClick={() => setStatusPackage(null)} className="rounded-lg border border-[#c6ddd5] px-4 py-2.5 text-[10px] font-bold text-[#526d67] dark:border-[#31544b] dark:text-[#b8d0c7]">Cancel</button><button type="button" onClick={() => void confirmToggle(statusPackage)} className="rounded-lg bg-[#145b59] px-4 py-2.5 text-[10px] font-bold text-white">{statusPackage.isActive ? "Deactivate" : "Activate"}</button></div></div></div>}
{deletePackage && <div className="fixed inset-0 z-[60] flex items-center justify-center bg-[#062f2b]/50 p-4" role="dialog" aria-modal="true" aria-labelledby="package-delete-confirm-title"><div className="w-full max-w-sm rounded-xl border border-[#dce8e3] bg-white p-5 shadow-2xl dark:border-[#285951] dark:bg-[#103b37]"><h2 id="package-delete-confirm-title" className="text-base font-bold">Delete {deletePackage.name}?</h2><p className="mt-2 text-[10px] leading-5 text-[#78918c] dark:text-[#afd0c6]">Packages that are referenced by existing bookings cannot be deleted. Their booking snapshots will remain unchanged.</p><div className="mt-5 flex justify-end gap-2"><button type="button" onClick={() => setDeletePackage(null)} className="rounded-lg border border-[#c6ddd5] px-4 py-2.5 text-[10px] font-bold text-[#526d67] dark:border-[#31544b] dark:text-[#b8d0c7]">Cancel</button><button type="button" onClick={() => void confirmDelete(deletePackage)} className="rounded-lg border border-[#efc7c7] bg-[#fff3f3] px-4 py-2.5 text-[10px] font-bold text-[#a44747] dark:border-[#754646] dark:bg-[#3d2424] dark:text-[#f2a9a9]">Delete package</button></div></div></div>}
{formOpen && <PackageForm categories={categories} initialPackage={editingPackage} isSaving={isSaving} error={formError} onClose={() => setFormOpen(false)} onSubmit={handleSubmit} />}      </main>;
}
