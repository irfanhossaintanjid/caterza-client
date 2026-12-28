"use client";

/* Menu item images are runtime URLs and are intentionally rendered without Next image optimization. */
/* eslint-disable @next/next/no-img-element */

import {
  BadgeCheck,
  Building2,
  CalendarDays,
  ChevronRight,
  Filter,
  LayoutDashboard,
  Menu,
  Moon,
  PackageCheck,
  Search,
  ShieldCheck,
  Sun,
  UsersRound,
  X,
} from "lucide-react/dist/cjs/lucide-react.js";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import BrandLogo from "@/components/shared/brand-logo";
import ConfirmationDialog from "@/components/shared/confirmation-dialog";
import { DashboardAccount, DashboardBackToHome } from "@/components/dashboard/dashboard-account";
import { useAuthSession } from "@/lib/auth-session";
import { deleteAdminPackage, fetchAdminPackages, updateAdminPackage, updateAdminPackageVisibility, type AdminPackage, type AdminPackageFilterOption, type AdminPackageInput, type AdminPackagesResponse } from "@/lib/admin-packages-api";
import { getUserFacingError, showError, showSuccess } from "@/lib/notifications/toast";

function formatMoney(value: number) {
  return `৳${value.toLocaleString("en-BD")}`;
}

function formatDate(value: string | null) {
  if (!value) return "Not available";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString("en-US", { day: "2-digit", month: "short", year: "numeric" });
}

function visibilityClass(isActive: boolean) {
  return isActive
    ? "border-[#b9e6d7] bg-[#e9faf3] text-[#267267] dark:border-[#2d665c] dark:bg-[#164c46] dark:text-[#9de5cc]"
    : "border-[#dce8e3] bg-[#f4f8f7] text-[#708c87] dark:border-[#31544b] dark:bg-[#143a36] dark:text-[#b8d0c7]";
}

function Avatar({ packageItem, size = "size-8" }: { packageItem: Pick<AdminPackage, "manager">; size?: string }) {
  return <span className={`grid ${size} shrink-0 place-items-center overflow-hidden rounded-full border border-[#b9ddd3] bg-[#e0f4ed] text-[#0d766a] dark:border-[#39766c] dark:bg-[#1b574f] dark:text-[#9de5cc]`}>
    {packageItem.manager.image ? (
      // Profile images are hosted by ImgBB and arrive as runtime URLs.
      <img src={packageItem.manager.image} alt={`${packageItem.manager.name} profile`} className="size-full object-cover" />
    ) : <UsersRound size={14} />}
  </span>;
}

function PackageImage({ packageItem, large = false }: { packageItem: AdminPackage; large?: boolean }) {
  if (!packageItem.image) return <span className={`grid ${large ? "h-40" : "h-16 w-24"} shrink-0 place-items-center bg-[#e8f7f1] text-[#0d766a] dark:bg-[#164c46] dark:text-[#9de5cc]`}><PackageCheck size={large ? 28 : 18} /></span>;
  return (
    // Package images are stored as backend URLs and cannot be statically imported.
    <img src={packageItem.image} alt={packageItem.name} className={`${large ? "h-40 w-full" : "h-16 w-24"} shrink-0 object-cover`} />
  );
}

function SidebarItem({ label, icon: Icon, active = false, href, onClick }: { label: string; icon: typeof LayoutDashboard; active?: boolean; href?: string; onClick: () => void }) {
  const className = `flex items-center gap-3 rounded-lg px-3 py-2.5 text-[11px] font-semibold transition ${active ? "bg-[#145b59] text-white" : "text-[#526d67] hover:bg-[#eaf8f3] hover:text-[#0d766a] dark:text-[#afd0c6] dark:hover:bg-[#164c46] dark:hover:text-[#a9ead5]"}`;
  const content = <><Icon size={14} /><span>{label}</span>{!active && <ChevronRight className="ml-auto" size={13} />}</>;
  const resolvedHref = href || (label === "Manage Transactions" ? "/dashboard/admin/transactions" : undefined);
  if (resolvedHref) return <Link href={resolvedHref} onClick={onClick} className={className}>{content}</Link>;
  return <span aria-disabled="true" title="This admin module is not available yet" className={`${className} cursor-not-allowed opacity-80`}>{content}</span>;
}

function StatCard({ icon: Icon, label, value, helper, muted = false }: { icon: typeof PackageCheck; label: string; value: number; helper: string; muted?: boolean }) {
  return <article className="rounded-xl border border-[#dce8e3] bg-white p-4 shadow-[0_8px_24px_rgba(20,91,89,.05)] dark:border-[#285951] dark:bg-[#16443f]"><div className="flex items-start justify-between gap-3"><span className={`grid size-8 place-items-center rounded-lg ${muted ? "bg-[#f0f5f3] text-[#708c87] dark:bg-[#1a4843] dark:text-[#b8d0c7]" : "bg-[#e8f7f1] text-[#0d766a] dark:bg-[#1d665c] dark:text-[#a9ead5]"}`}><Icon size={15} /></span><span className="rounded-full bg-[#effaf6] px-2 py-1 text-[8px] font-bold text-[#3b9b83] dark:bg-[#1b574f] dark:text-[#9de5cc]">Live data</span></div><p className="mt-4 text-2xl font-bold tracking-[-.04em]">{value.toLocaleString()}</p><p className="mt-1 text-[10px] font-bold">{label}</p><p className="mt-1 text-[9px] text-[#78918c] dark:text-[#afd0c6]">{helper}</p></article>;
}

function menuText(menuItems: AdminPackage["menuItems"]) {
  return menuItems.map((item) => [item.name, item.category || "", item.description || "", item.image || ""].join(" | ")).join("\n");
}

function parseMenuText(value: string) {
  return value.split("\n").map((line) => line.trim()).filter(Boolean).map((line) => {
    const [name, category = "", description = "", image = ""] = line.split("|").map((part) => part.trim());
    return { name, category, description, ...(image ? { image } : {}) };
  }).filter((item) => item.name);
}

function PackageDetails({ packageItem, onClose, onToggle, onEdit, onDelete, isUpdating, isDeleting }: { packageItem: AdminPackage; onClose: () => void; onToggle: () => void; onEdit: () => void; onDelete: () => void; isUpdating: boolean; isDeleting: boolean }) {
  return <div className="fixed inset-0 z-50 grid place-items-center bg-[#062f2b]/45 p-4" role="dialog" aria-modal="true" aria-labelledby="package-details-title"><section className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#dce8e3] bg-white shadow-2xl dark:border-[#285951] dark:bg-[#103b37]"><div className="flex items-start justify-between gap-4 border-b border-[#edf3f1] p-5 dark:border-[#285951]"><div><p className="text-[9px] font-bold uppercase tracking-[.14em] text-[#0d766a] dark:text-[#62c6a5]">Package details</p><h2 id="package-details-title" className="mt-1 text-lg font-bold">{packageItem.name}</h2></div><button type="button" onClick={onClose} aria-label="Close package details" className="rounded-lg p-1.5 text-[#78918c] hover:bg-[#eaf8f3] dark:hover:bg-[#164c46]"><X size={18} /></button></div><div className="p-5"><div className="overflow-hidden rounded-xl border border-[#dce8e3] dark:border-[#285951]"><PackageImage packageItem={packageItem} large /></div><div className="mt-4 grid gap-3 sm:grid-cols-3"><div className="rounded-lg bg-[#f0f8f5] p-3 dark:bg-[#0d3935]"><p className="text-[8px] font-bold uppercase tracking-[.08em] text-[#78918c] dark:text-[#afd0c6]">Category</p><p className="mt-1 text-[10px] font-bold">{packageItem.category}</p></div><div className="rounded-lg bg-[#f0f8f5] p-3 dark:bg-[#0d3935]"><p className="text-[8px] font-bold uppercase tracking-[.08em] text-[#78918c] dark:text-[#afd0c6]">Price per person</p><p className="mt-1 text-[10px] font-bold">{formatMoney(packageItem.pricePerPerson)}</p></div><div className="rounded-lg bg-[#f0f8f5] p-3 dark:bg-[#0d3935]"><p className="text-[8px] font-bold uppercase tracking-[.08em] text-[#78918c] dark:text-[#afd0c6]">Minimum guests</p><p className="mt-1 text-[10px] font-bold">{packageItem.minGuests || "Not specified"}</p></div></div><div className="mt-4"><p className="text-[10px] font-bold">Managed by</p><div className="mt-2 flex items-center gap-2 rounded-lg border border-[#dce8e3] p-3 dark:border-[#285951]"><Avatar packageItem={packageItem} /><div><p className="text-[10px] font-bold">{packageItem.manager.businessName}</p><p className="text-[9px] text-[#78918c] dark:text-[#afd0c6]">{packageItem.manager.name}{packageItem.manager.email ? ` · ${packageItem.manager.email}` : ""}</p></div></div></div><div className="mt-4"><p className="text-[10px] font-bold">Description</p><p className="mt-1 text-[10px] leading-5 text-[#526d67] dark:text-[#b8d0c7]">{packageItem.description || "No description added."}</p></div>{packageItem.additionalInfo && <div className="mt-4"><p className="text-[10px] font-bold">Additional information</p><p className="mt-1 whitespace-pre-line text-[10px] leading-5 text-[#526d67] dark:text-[#b8d0c7]">{packageItem.additionalInfo}</p></div>}<div className="mt-4"><p className="text-[10px] font-bold">Included menu items ({packageItem.menuItemCount})</p>{packageItem.menuItems.length ? <div className="mt-2 grid gap-2 sm:grid-cols-2">{packageItem.menuItems.map((item, index) => <div key={item.id || `${item.name}-${index}`} className="rounded-lg bg-[#f0f8f5] p-3 dark:bg-[#0d3935]">{item.image && <img src={item.image} alt={item.name} className="mb-2 h-20 w-full rounded-md border border-[#dce8e3] object-cover dark:border-[#285951]" />}<p className="text-[10px] font-bold">{item.name}</p>{item.category && <p className="mt-0.5 text-[8px] uppercase tracking-[.06em] text-[#0d766a] dark:text-[#62c6a5]">{item.category}</p>}<p className="mt-1 text-[9px] text-[#78918c] dark:text-[#afd0c6]">{item.description || "No item description."}</p></div>)}</div> : <p className="mt-2 text-[9px] text-[#78918c] dark:text-[#afd0c6]">No menu items added.</p>}</div></div><div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#edf3f1] p-5 dark:border-[#285951]"><div><span className={`rounded-full border px-2 py-1 text-[8px] font-bold ${visibilityClass(packageItem.isActive)}`}>{packageItem.isActive ? "Active" : "Inactive"}</span><p className="mt-2 text-[9px] text-[#78918c] dark:text-[#afd0c6]">Created {formatDate(packageItem.createdAt)}</p></div><div className="flex flex-wrap items-center gap-2"><button type="button" onClick={onEdit} className="rounded-lg border border-[#c6ddd5] px-3 py-2.5 text-[10px] font-bold text-[#0d766a] dark:border-[#31544b] dark:text-[#9de5cc]">Edit package</button><button type="button" onClick={onDelete} disabled={isDeleting || isUpdating} className="rounded-lg border border-[#efc7c7] px-3 py-2.5 text-[10px] font-bold text-[#a44747] disabled:cursor-not-allowed disabled:opacity-60 dark:border-[#754646] dark:text-[#f2a9a9]">{isDeleting ? "Deleting..." : "Delete"}</button><button type="button" onClick={onToggle} disabled={isUpdating || isDeleting} className={`rounded-lg px-3 py-2.5 text-[10px] font-bold text-white disabled:cursor-not-allowed disabled:opacity-60 ${packageItem.isActive ? "bg-[#b14f4f] hover:bg-[#963f3f]" : "bg-[#145b59] hover:bg-[#0d766a]"}`}>{isUpdating ? "Saving..." : packageItem.isActive ? "Set inactive" : "Activate package"}</button></div></div></section></div>;
}

function AdminPackageForm({ packageItem, categories, isSaving, error, onClose, onSubmit }: { packageItem: AdminPackage; categories: AdminPackageFilterOption[]; isSaving: boolean; error: string; onClose: () => void; onSubmit: (input: AdminPackageInput) => Promise<void> }) {
  const [form, setForm] = useState<AdminPackageInput>(() => ({
    name: packageItem.name,
    description: packageItem.description,
    additionalInfo: packageItem.additionalInfo || "",
    image: packageItem.image,
    categoryId: packageItem.categoryId,
    pricePerPerson: packageItem.pricePerPerson,
    minGuests: packageItem.minGuests || 1,
    isActive: packageItem.isActive,
    menuItems: packageItem.menuItems.map((item) => ({ name: item.name, description: item.description || "", category: item.category || "", ...(item.image ? { image: item.image } : {}) })),
  }));
  const [menuItemsValue, setMenuItemsValue] = useState(() => menuText(packageItem.menuItems));
  const [validationError, setValidationError] = useState("");
  const categoryOptions = categories.some((category) => category.id === packageItem.categoryId)
    ? categories
    : [{ id: packageItem.categoryId, name: `${packageItem.category} (inactive)` }, ...categories];

  function updateField(field: keyof AdminPackageInput, value: string | number | boolean) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextForm: AdminPackageInput = { ...form, menuItems: parseMenuText(menuItemsValue) };

    if (!nextForm.name.trim() || !nextForm.description.trim() || !nextForm.categoryId || nextForm.pricePerPerson <= 0 || !Number.isInteger(nextForm.minGuests) || nextForm.minGuests <= 0) {
      setValidationError("Complete the package name, description, category, price, and minimum guest count.");
      return;
    }

    setValidationError("");
    await onSubmit({
      ...nextForm,
      name: nextForm.name.trim(),
      description: nextForm.description.trim(),
      image: nextForm.image.trim(),
      additionalInfo: (nextForm.additionalInfo || "").trim(),
    });
  }

  return <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#062f2b]/50 p-4" role="dialog" aria-modal="true" aria-labelledby="admin-package-form-title"><div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#dce8e3] bg-white p-5 shadow-2xl dark:border-[#285951] dark:bg-[#103b37] sm:p-6"><div className="flex items-start justify-between gap-4"><div><h2 id="admin-package-form-title" className="text-base font-bold">Edit catering package</h2><p className="mt-1 text-[10px] text-[#78918c] dark:text-[#afd0c6]">Update the package details customers see in the catalogue.</p></div><button type="button" onClick={onClose} aria-label="Close package edit form" className="rounded-lg p-2 text-[#78918c] hover:bg-[#eaf8f3] dark:hover:bg-[#164c46]"><X size={17} /></button></div><form onSubmit={handleSubmit} className="mt-5 space-y-4"><div className="grid gap-4 sm:grid-cols-2"><label className="sm:col-span-2"><span className="form-label">Package name</span><input value={form.name} onChange={(event) => updateField("name", event.target.value)} className="form-input" placeholder="e.g. Royal Garden Wedding Feast" maxLength={120} /></label><label className="sm:col-span-2"><span className="form-label">Description</span><textarea value={form.description} onChange={(event) => updateField("description", event.target.value)} className="form-input min-h-24 resize-y" placeholder="Describe the menu and service." maxLength={1000} /></label><label className="sm:col-span-2"><span className="form-label">Additional information</span><textarea value={form.additionalInfo || ""} onChange={(event) => updateField("additionalInfo", event.target.value)} className="form-input min-h-20 resize-y" placeholder="Optional notes shown to customers on the package details page." maxLength={1000} /></label><label><span className="form-label">Category</span><select value={form.categoryId} onChange={(event) => updateField("categoryId", event.target.value)} className="form-input">{categoryOptions.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</select></label><label><span className="form-label">Image URL</span><input value={form.image} onChange={(event) => updateField("image", event.target.value)} className="form-input" placeholder="https://..." type="url" /></label><label><span className="form-label">Price per person</span><input value={form.pricePerPerson || ""} onChange={(event) => updateField("pricePerPerson", Number(event.target.value))} className="form-input" type="number" min="1" step="1" /></label><label><span className="form-label">Minimum guests</span><input value={form.minGuests || ""} onChange={(event) => updateField("minGuests", Number(event.target.value))} className="form-input" type="number" min="1" step="1" /></label><label><span className="form-label">Visibility</span><select value={form.isActive ? "active" : "inactive"} onChange={(event) => updateField("isActive", event.target.value === "active")} className="form-input"><option value="active">Active</option><option value="inactive">Inactive</option></select></label><label className="sm:col-span-2"><span className="form-label">Menu items</span><textarea value={menuItemsValue} onChange={(event) => setMenuItemsValue(event.target.value)} className="form-input min-h-24 resize-y" placeholder="One item per line: Name | Category | Description | Image URL" /><span className="mt-1 block text-[9px] text-[#78918c] dark:text-[#afd0c6]">Use one line per item. Category, description, and image URL are optional.</span></label></div>{(validationError || error) && <p className="rounded-lg border border-[#efc7c7] bg-[#fff3f3] px-3 py-2 text-[10px] font-semibold text-[#a44747] dark:border-[#754646] dark:bg-[#3d2424] dark:text-[#f2a9a9]">{validationError || error}</p>}<div className="flex justify-end gap-2 border-t border-[#edf3f1] pt-4 dark:border-[#285951]"><button type="button" onClick={onClose} className="rounded-lg border border-[#c6ddd5] px-4 py-2.5 text-[10px] font-bold text-[#526d67] dark:border-[#31544b] dark:text-[#b8d0c7]">Cancel</button><button type="submit" disabled={isSaving} className="rounded-lg bg-[#145b59] px-4 py-2.5 text-[10px] font-bold text-white disabled:cursor-not-allowed disabled:opacity-60 dark:bg-[#62c6a5] dark:text-[#102625]">{isSaving ? "Saving..." : "Save changes"}</button></div></form></div></div>;
}

export default function AdminPackages() {
  const router = useRouter();
  const { user, signOut } = useAuthSession();
  const [dark, setDark] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [manager, setManager] = useState("all");
  const [visibility, setVisibility] = useState<"all" | "active" | "inactive">("all");
  const [sort, setSort] = useState<"default" | "priceAsc" | "priceDesc">("default");
  const [page, setPage] = useState(1);
  const [reloadToken, setReloadToken] = useState(0);
  const [response, setResponse] = useState<AdminPackagesResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [selectedPackage, setSelectedPackage] = useState<AdminPackage | null>(null);
  const [editingPackage, setEditingPackage] = useState<AdminPackage | null>(null);
  const [updatingId, setUpdatingId] = useState("");
  const [deletingId, setDeletingId] = useState("");
  const [isSavingEdit, setIsSavingEdit] = useState(false);
  const [editError, setEditError] = useState("");
  const [packageConfirmation, setPackageConfirmation] = useState<
    | { kind: "toggle"; packageItem: AdminPackage }
    | { kind: "delete"; packageItem: AdminPackage }
    | null
  >(null);

  useEffect(() => {
    let active = true;
    const timer = window.setTimeout(() => {
      setIsLoading(true);
      setError("");
      fetchAdminPackages({ page, limit: 5, search, category, manager, visibility, sort }).then((result) => {
        if (active) setResponse(result);
      }).catch((requestError: unknown) => {
        if (active) {
          const message = getUserFacingError(requestError, "Unable to load catering packages.");
          setError(message);
          showError(message);
        }
      }).finally(() => {
        if (active) setIsLoading(false);
      });
    }, 220);
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [category, manager, page, reloadToken, search, sort, visibility]);

  async function handleToggle(packageItem: AdminPackage) {
    setUpdatingId(packageItem.id);
    setError("");
    try {
      const result = await updateAdminPackageVisibility(packageItem.id, !packageItem.isActive);
      setNotice(result.message);
      showSuccess(result.message || `Package ${packageItem.isActive ? "deactivated" : "activated"} successfully.`);
      setSelectedPackage(null);
      setReloadToken((current) => current + 1);
    } catch (requestError: unknown) {
      const message = getUserFacingError(requestError, "Unable to update package visibility.");
      setError(message);
      showError(message);
    } finally {
      setUpdatingId("");
      setPackageConfirmation(null);
    }
  }

  function openEditForm(packageItem: AdminPackage) {
    setEditError("");
    setSelectedPackage(null);
    setEditingPackage(packageItem);
  }

  async function handleEditSubmit(input: AdminPackageInput) {
    if (!editingPackage) return;
    setIsSavingEdit(true);
    setEditError("");
    try {
      const result = await updateAdminPackage(editingPackage.id, input);
      setNotice(result.message || "Package updated successfully.");
      showSuccess(result.message || "Package updated successfully.");
      setEditingPackage(null);
      setReloadToken((current) => current + 1);
    } catch (requestError: unknown) {
      const message = getUserFacingError(requestError, "Unable to update this package.");
      setEditError(message);
      showError(message);
    } finally {
      setIsSavingEdit(false);
    }
  }

  async function handleDelete(packageItem: AdminPackage) {
    setDeletingId(packageItem.id);
    setError("");
    try {
      const result = await deleteAdminPackage(packageItem.id);
      setNotice(result.message || "Package deleted successfully.");
      showSuccess(result.message || "Package deleted successfully.");
      setSelectedPackage(null);
      setReloadToken((current) => current + 1);
    } catch (requestError: unknown) {
      const message = getUserFacingError(requestError, "Unable to delete this package.");
      setError(message);
      showError(message);
    } finally {
      setDeletingId("");
      setPackageConfirmation(null);
    }
  }

  async function handleSignOut() {
    await signOut();
    router.push("/");
    router.refresh();
  }

  const packages = response?.data || [];
  const pagination = response?.pagination || { totalPackages: 0, currentPage: 1, totalPages: 0, limit: 5 };
  const firstRecord = packages.length ? ((pagination.currentPage - 1) * pagination.limit) + 1 : 0;
  const lastRecord = packages.length ? firstRecord + packages.length - 1 : 0;
  const filters = response?.filters || { categories: [], managers: [] };

  return <main className={`caterza-dashboard ${dark ? "dark min-h-screen bg-[#102625] text-[#eaf5f0]" : "min-h-screen bg-[#f2f8f7] text-[#193936]"}`}><div className="flex min-h-screen">
    {mobileOpen && <button type="button" aria-label="Close admin menu" onClick={() => setMobileOpen(false)} className="fixed inset-0 z-30 bg-[#062f2b]/40 lg:hidden" />}
    <aside className={`fixed inset-y-0 left-0 z-40 flex w-64 shrink-0 flex-col border-r border-[#dce8e3] bg-white px-4 py-5 transition-transform dark:border-[#285951] dark:bg-[#103b37] lg:static lg:translate-x-0 ${mobileOpen ? "translate-x-0" : "-translate-x-full"}`}><div className="flex items-center justify-between px-2"><div><BrandLogo dark={dark} priority /><p className="ml-10 mt-0.5 text-[9px] font-bold uppercase tracking-[.14em] text-[#0d766a] dark:text-[#62c6a5]">Admin portal</p></div><button type="button" onClick={() => setMobileOpen(false)} aria-label="Close admin menu" className="rounded-lg p-1.5 text-[#6f9189] lg:hidden"><X size={18} /></button></div><nav className="mt-8 space-y-1" aria-label="Admin dashboard navigation"><SidebarItem href="/dashboard/admin" label="Dashboard" icon={LayoutDashboard} onClick={() => setMobileOpen(false)} /><SidebarItem href="/dashboard/admin/managers" label="Manage Managers" icon={UsersRound} onClick={() => setMobileOpen(false)} /><SidebarItem href="/dashboard/admin/customers" label="Manage Users" icon={UsersRound} onClick={() => setMobileOpen(false)} /><SidebarItem href="/dashboard/admin/packages" label="Manage Packages" icon={PackageCheck} active onClick={() => setMobileOpen(false)} /><SidebarItem href="/dashboard/admin/categories" label="Manage Categories" icon={Building2} onClick={() => setMobileOpen(false)} /><SidebarItem href="/dashboard/admin/bookings" label="Manage Bookings" icon={CalendarDays} onClick={() => setMobileOpen(false)} /><SidebarItem label="Manage Transactions" icon={BadgeCheck} onClick={() => setMobileOpen(false)} /></nav><div className="mt-auto space-y-1"><DashboardBackToHome dark={dark} /><button type="button" onClick={handleSignOut} className="flex items-center gap-3 px-3 py-2.5 text-[11px] font-semibold text-[#b14f4f] transition hover:text-[#8e3030]"><ChevronRight className="rotate-180" size={14} /> Logout</button></div></aside>
    <div className="min-w-0 flex-1"><header className="relative z-20 border-b border-[#dce8e3] bg-white/95 px-5 py-3 dark:border-[#285951] dark:bg-[#092f2c]/95 lg:px-8"><div className="flex items-center justify-between gap-4"><button type="button" onClick={() => setMobileOpen(true)} aria-label="Open admin menu" className="rounded-lg p-2 text-[#0d766a] lg:hidden"><Menu size={20} /></button><div className="min-w-0"><h1 className="truncate text-base font-bold tracking-[-.02em] sm:text-lg">Manage Catering Packages</h1><p className="truncate text-[10px] text-[#78918c] dark:text-[#afd0c6]">Monitor and manage packages published across the platform.</p></div><div className="ml-auto flex items-center gap-2"><button type="button" onClick={() => setDark(!dark)} aria-label="Toggle color theme" className="grid size-8 place-items-center rounded-lg border border-[#d7ebe5] text-[#0d766a] dark:border-[#2d625b] dark:text-[#a9ead5]">{dark ? <Sun size={14} /> : <Moon size={14} />}</button><DashboardAccount name={user?.name || "Admin"} email={user?.email} image={user?.image} role={user?.role || "admin"} dark={dark} /></div></div></header><section className="px-5 py-6 lg:px-8 lg:py-8"><p className="text-[9px] font-bold uppercase tracking-[.15em] text-[#0d766a] dark:text-[#62c6a5]">Platform catalogue</p><h2 className="mt-1 text-2xl font-bold tracking-[-.04em] sm:text-3xl">Manage Catering Packages</h2><p className="mt-2 text-[11px] text-[#78918c] dark:text-[#afd0c6]">Review package visibility, pricing, menus, and the manager responsible for each service.</p>{notice && <div className="mt-4 flex items-center justify-between gap-3 rounded-lg border border-[#b9e6d7] bg-[#e9faf3] px-3 py-2 text-[10px] font-semibold text-[#267267] dark:border-[#2d665c] dark:bg-[#164c46] dark:text-[#9de5cc]"><span>{notice}</span><button type="button" onClick={() => setNotice("")} aria-label="Dismiss notification"><X size={14} /></button></div>}<div className="mt-6 grid gap-3 md:grid-cols-3"><StatCard icon={PackageCheck} label="Total Packages" value={response?.stats.totalPackages || 0} helper="Published across all caterers" /><StatCard icon={BadgeCheck} label="Active Packages" value={response?.stats.activePackages || 0} helper="Visible and open for bookings" /><StatCard icon={ShieldCheck} label="Inactive Packages" value={response?.stats.inactivePackages || 0} helper="Hidden or paused by moderation" muted /></div><section className="mt-6 rounded-xl border border-[#dce8e3] bg-white p-3 shadow-[0_8px_24px_rgba(20,91,89,.05)] dark:border-[#285951] dark:bg-[#16443f]"><div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-5"><label className="relative xl:col-span-1"><span className="sr-only">Search packages</span><Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#86a49d]" /><input value={search} onChange={(event) => { setSearch(event.target.value); setPage(1); }} placeholder="Search package name..." className="w-full rounded-lg border border-[#dce8e3] bg-[#f8fcfb] py-2.5 pl-9 pr-3 text-[10px] outline-none focus:border-[#62c6a5] dark:border-[#285951] dark:bg-[#0d3935]" /></label><label className="relative"><span className="sr-only">Filter category</span><select value={category} onChange={(event) => { setCategory(event.target.value); setPage(1); }} className="w-full appearance-none rounded-lg border border-[#dce8e3] bg-[#f8fcfb] px-3 py-2.5 pr-8 text-[10px] outline-none focus:border-[#62c6a5] dark:border-[#285951] dark:bg-[#0d3935]"><option value="all">All categories</option>{filters.categories.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select><Filter size={13} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#78918c]" /></label><label className="relative"><span className="sr-only">Filter manager</span><select value={manager} onChange={(event) => { setManager(event.target.value); setPage(1); }} className="w-full appearance-none rounded-lg border border-[#dce8e3] bg-[#f8fcfb] px-3 py-2.5 pr-8 text-[10px] outline-none focus:border-[#62c6a5] dark:border-[#285951] dark:bg-[#0d3935]"><option value="all">All managers</option>{filters.managers.map((item) => <option key={item.id} value={item.id}>{item.businessName || item.name}</option>)}</select><Filter size={13} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#78918c]" /></label><label className="relative"><span className="sr-only">Filter visibility</span><select value={visibility} onChange={(event) => { setVisibility(event.target.value as typeof visibility); setPage(1); }} className="w-full appearance-none rounded-lg border border-[#dce8e3] bg-[#f8fcfb] px-3 py-2.5 pr-8 text-[10px] outline-none focus:border-[#62c6a5] dark:border-[#285951] dark:bg-[#0d3935]"><option value="all">All visibility</option><option value="active">Active</option><option value="inactive">Inactive</option></select><Filter size={13} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#78918c]" /></label><div className="flex gap-2"><label className="relative min-w-0 flex-1"><span className="sr-only">Sort packages</span><select value={sort} onChange={(event) => { setSort(event.target.value as typeof sort); setPage(1); }} className="w-full appearance-none rounded-lg border border-[#dce8e3] bg-[#f8fcfb] px-3 py-2.5 pr-8 text-[10px] outline-none focus:border-[#62c6a5] dark:border-[#285951] dark:bg-[#0d3935]"><option value="default">Sort: Default</option><option value="priceAsc">Price: Low to high</option><option value="priceDesc">Price: High to low</option></select><Filter size={13} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#78918c]" /></label><button type="button" onClick={() => { setSearch(""); setCategory("all"); setManager("all"); setVisibility("all"); setSort("default"); setPage(1); }} className="rounded-lg border border-[#c6ddd5] px-3 py-2.5 text-[10px] font-bold text-[#526d67] dark:border-[#31544b] dark:text-[#b8d0c7]">Clear</button></div></div></section>{error && <div className="mt-4 flex items-center justify-between gap-3 rounded-lg border border-[#efc7c7] bg-[#fff3f3] px-3 py-2 text-[10px] font-semibold text-[#a44747] dark:border-[#754646] dark:bg-[#3d2424] dark:text-[#f2a9a9]"><span>{error}</span><button type="button" onClick={() => setReloadToken((current) => current + 1)} className="font-bold underline">Retry</button></div>}<div className="mt-5 flex flex-wrap items-center justify-between gap-2 text-[10px] text-[#78918c] dark:text-[#afd0c6]"><span>Showing {firstRecord}-{lastRecord} of {pagination.totalPackages} packages</span><span>{response ? `${packages.length} shown` : "Live data"}</span></div>{isLoading ? <div className="mt-3 overflow-hidden rounded-xl border border-[#dce8e3] bg-white dark:border-[#285951] dark:bg-[#103b37]"><div className="h-12 animate-pulse bg-[#edf5f2] dark:bg-[#16443f]" /><div className="space-y-2 p-4">{[1, 2, 3, 4, 5].map((item) => <div key={item} className="h-16 animate-pulse rounded-lg bg-[#edf5f2] dark:bg-[#16443f]" />)}</div></div> : packages.length ? <section className="overflow-hidden rounded-xl border border-[#dce8e3] bg-white shadow-[0_8px_24px_rgba(20,91,89,.05)] dark:border-[#285951] dark:bg-[#103b37]"><div className="overflow-x-auto"><table className="w-full min-w-[1080px] text-left text-[9px]"><thead className="bg-[#f8fcfb] text-[8px] font-bold uppercase tracking-[.08em] text-[#8aa39d] dark:bg-[#16443f]"><tr><th className="px-4 py-3">Package</th><th className="px-4 py-3">Category</th><th className="px-4 py-3">Manager / business</th><th className="px-4 py-3">Price / person</th><th className="px-4 py-3">Min guests</th><th className="px-4 py-3">Menu items</th><th className="px-4 py-3">Visibility</th><th className="px-4 py-3">Actions</th></tr></thead><tbody>{packages.map((packageItem) => <tr key={packageItem.id} className="border-t border-[#edf3f1] align-middle dark:border-[#285951]"><td className="px-4 py-3"><div className="flex items-center gap-2"><PackageImage packageItem={packageItem} /><div><p className="max-w-[160px] font-bold">{packageItem.name}</p><p className="mt-1 line-clamp-2 max-w-[190px] text-[8px] text-[#78918c] dark:text-[#afd0c6]">{packageItem.description || "No description added."}</p></div></div></td><td className="px-4 py-3">{packageItem.category}</td><td className="px-4 py-3"><div className="flex items-center gap-2"><Avatar packageItem={packageItem} /><div><p className="max-w-[150px] font-bold">{packageItem.manager.name}</p><p className="max-w-[150px] text-[8px] text-[#78918c] dark:text-[#afd0c6]">{packageItem.manager.businessName}</p></div></div></td><td className="px-4 py-3 font-bold">{formatMoney(packageItem.pricePerPerson)}</td><td className="px-4 py-3">{packageItem.minGuests || "—"}</td><td className="px-4 py-3">{packageItem.menuItemCount} items</td><td className="px-4 py-3"><span className={`rounded-full border px-2 py-1 text-[8px] font-bold ${visibilityClass(packageItem.isActive)}`}>{packageItem.isActive ? "Active" : "Inactive"}</span></td><td className="px-4 py-3"><div className="flex flex-wrap gap-1.5"><button type="button" onClick={() => setSelectedPackage(packageItem)} className="rounded-md border border-[#c6ddd5] px-2 py-1.5 text-[8px] font-bold text-[#0d766a] dark:border-[#31544b] dark:text-[#9de5cc]">Details</button><button type="button" onClick={() => openEditForm(packageItem)} className="rounded-md border border-[#c6ddd5] px-2 py-1.5 text-[8px] font-bold text-[#0d766a] dark:border-[#31544b] dark:text-[#9de5cc]">Edit</button><button type="button" onClick={() => setPackageConfirmation({ kind: "delete", packageItem })} disabled={deletingId === packageItem.id} className="rounded-md border border-[#efc7c7] px-2 py-1.5 text-[8px] font-bold text-[#a44747] disabled:cursor-not-allowed disabled:opacity-50 dark:border-[#754646] dark:text-[#f2a9a9]">{deletingId === packageItem.id ? "Deleting" : "Delete"}</button><button type="button" onClick={() => setPackageConfirmation({ kind: "toggle", packageItem })} disabled={updatingId === packageItem.id} className={`rounded-md px-2 py-1.5 text-[8px] font-bold text-white disabled:cursor-not-allowed disabled:opacity-50 ${packageItem.isActive ? "bg-[#b14f4f]" : "bg-[#145b59]"}`}>{updatingId === packageItem.id ? "Saving" : packageItem.isActive ? "Set inactive" : "Activate"}</button></div></td></tr>)}</tbody></table></div><div className="space-y-3 p-3 md:hidden">{packages.map((packageItem) => <article key={packageItem.id} className="overflow-hidden rounded-lg border border-[#dce8e3] dark:border-[#285951]"><div className="flex gap-3"><PackageImage packageItem={packageItem} /><div className="min-w-0 py-2 pr-2"><p className="truncate text-[10px] font-bold">{packageItem.name}</p><p className="mt-1 text-[9px] text-[#78918c] dark:text-[#afd0c6]">{packageItem.category} · {packageItem.menuItemCount} menu items</p><p className="mt-1 text-[10px] font-bold">{formatMoney(packageItem.pricePerPerson)} <span className="text-[8px] font-normal text-[#78918c]">per person</span></p></div></div><div className="flex items-center justify-between gap-2 border-t border-[#edf3f1] p-3 dark:border-[#285951]"><span className={`rounded-full border px-2 py-1 text-[8px] font-bold ${visibilityClass(packageItem.isActive)}`}>{packageItem.isActive ? "Active" : "Inactive"}</span><div className="flex gap-1.5"><button type="button" onClick={() => setSelectedPackage(packageItem)} className="rounded-md border border-[#c6ddd5] px-2 py-1.5 text-[8px] font-bold text-[#0d766a] dark:border-[#31544b] dark:text-[#9de5cc]">Details</button><button type="button" onClick={() => openEditForm(packageItem)} className="rounded-md border border-[#c6ddd5] px-2 py-1.5 text-[8px] font-bold text-[#0d766a] dark:border-[#31544b] dark:text-[#9de5cc]">Edit</button><button type="button" onClick={() => setPackageConfirmation({ kind: "delete", packageItem })} disabled={deletingId === packageItem.id} className="rounded-md border border-[#efc7c7] px-2 py-1.5 text-[8px] font-bold text-[#a44747] disabled:cursor-not-allowed disabled:opacity-50 dark:border-[#754646] dark:text-[#f2a9a9]">{deletingId === packageItem.id ? "Deleting" : "Delete"}</button><button type="button" onClick={() => setPackageConfirmation({ kind: "toggle", packageItem })} disabled={updatingId === packageItem.id} className={`rounded-md px-2 py-1.5 text-[8px] font-bold text-white disabled:opacity-50 ${packageItem.isActive ? "bg-[#b14f4f]" : "bg-[#145b59]"}`}>{packageItem.isActive ? "Set inactive" : "Activate"}</button></div></div></article>)}</div></section> : <section className="rounded-xl border border-dashed border-[#b9ddd3] bg-white px-6 py-16 text-center dark:border-[#39766c] dark:bg-[#103b37]"><PackageCheck size={26} className="mx-auto text-[#0d766a] dark:text-[#62c6a5]" /><p className="mt-3 text-sm font-bold">No packages found</p><p className="mt-1 text-[11px] text-[#78918c] dark:text-[#afd0c6]">Try clearing the filters or check another visibility status.</p></section>}<div className="mt-4 flex flex-col items-center justify-center gap-3 pb-28 text-[10px] text-[#78918c] dark:text-[#afd0c6]"><span>Page {pagination.currentPage} of {Math.max(pagination.totalPages, 1)}</span><div className="flex items-center justify-center gap-2"><button type="button" disabled={pagination.currentPage <= 1 || isLoading} onClick={() => setPage((current) => current - 1)} className="rounded-lg border border-[#c6ddd5] px-3 py-2 text-[10px] font-bold text-[#526d67] disabled:cursor-not-allowed disabled:opacity-40 dark:border-[#31544b] dark:text-[#b8d0c7]">Previous</button><button type="button" disabled={pagination.currentPage >= pagination.totalPages || isLoading} onClick={() => setPage((current) => current + 1)} className="rounded-lg bg-[#145b59] px-3 py-2 text-[10px] font-bold text-white disabled:cursor-not-allowed disabled:opacity-40">Next</button></div></div></section></div>
  </div>{selectedPackage && <PackageDetails packageItem={selectedPackage} onClose={() => setSelectedPackage(null)} onToggle={() => setPackageConfirmation({ kind: "toggle", packageItem: selectedPackage })} onEdit={() => openEditForm(selectedPackage)} onDelete={() => setPackageConfirmation({ kind: "delete", packageItem: selectedPackage })} isUpdating={updatingId === selectedPackage.id} isDeleting={deletingId === selectedPackage.id} />}{editingPackage && <AdminPackageForm packageItem={editingPackage} categories={filters.categories} isSaving={isSavingEdit} error={editError} onClose={() => setEditingPackage(null)} onSubmit={handleEditSubmit} />}  {packageConfirmation && <ConfirmationDialog open title={packageConfirmation.kind === "delete" ? "Delete package" : packageConfirmation.packageItem.isActive ? "Set package inactive" : "Activate package"} description={packageConfirmation.kind === "delete" ? `Delete ${packageConfirmation.packageItem.name}? Packages with existing bookings cannot be deleted.` : `${packageConfirmation.packageItem.isActive ? "Set" : "Activate"} ${packageConfirmation.packageItem.name} ${packageConfirmation.packageItem.isActive ? "inactive" : "again"}?`} confirmLabel={packageConfirmation.kind === "delete" ? "Delete package" : packageConfirmation.packageItem.isActive ? "Set inactive" : "Activate package"} tone={packageConfirmation.kind === "delete" || packageConfirmation.packageItem.isActive ? "danger" : "primary"} isPending={packageConfirmation.kind === "delete" ? deletingId === packageConfirmation.packageItem.id : updatingId === packageConfirmation.packageItem.id} onCancel={() => setPackageConfirmation(null)} onConfirm={() => packageConfirmation.kind === "delete" ? handleDelete(packageConfirmation.packageItem) : handleToggle(packageConfirmation.packageItem)} />}</main>;
}
