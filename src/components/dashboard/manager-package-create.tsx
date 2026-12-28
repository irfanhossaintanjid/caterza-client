"use client";

/* Package images are runtime ImgBB URLs and are intentionally rendered without Next image optimization. */
/* eslint-disable @next/next/no-img-element */

import {
  Building2,
  CalendarDays,
  Camera,
  CheckCircle2,
  ChevronRight,
  ClipboardList,
  CreditCard,
  LayoutDashboard,
  Menu,
  Moon,
  PackageCheck,
  Plus,
  Sun,
  X,
} from "lucide-react/dist/cjs/lucide-react.js";
import Link from "next/link";
import { useEffect, useState } from "react";
import BrandLogo from "@/components/shared/brand-logo";
import { DashboardAccount, DashboardBackToHome } from "@/components/dashboard/dashboard-account";
import { fetchManagerCategories, createManagerPackage, uploadManagerPackageImage, type ManagerPackageInput } from "@/lib/manager-packages-api";
import type { CatalogCategory } from "@/lib/catalog-api";
import { useAuthSession } from "@/lib/auth-session";
import { useRouter } from "next/navigation";
import { getUserFacingError, showError, showSuccess, showWarning } from "@/lib/notifications/toast";

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const acceptedImageTypes = new Set(["image/jpeg", "image/png", "image/webp"]);

type MenuDraft = { id: string; name: string; category: string; description: string; image: string };
type PackageFormState = { name: string; categoryId: string; description: string; additionalInfo: string; image: string; pricePerPerson: string; minGuests: string; isActive: boolean };

const emptyForm: PackageFormState = { name: "", categoryId: "", description: "", additionalInfo: "", image: "", pricePerPerson: "", minGuests: "", isActive: true };

function createMenuDraft(id: string): MenuDraft {
  return { id, name: "", category: "", description: "", image: "" };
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
  return <Link href={destination} onClick={onClick} className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-[11px] font-semibold transition ${active ? "bg-[#145b59] text-white" : "text-[#526d67] hover:bg-[#eaf8f3] hover:text-[#0d766a] dark:text-[#afd0c6] dark:hover:bg-[#164c46] dark:hover:text-[#a9ead5]"}`}><Icon size={14} /><span>{label}</span>{!active && <ChevronRight className="ml-auto" size={13} />}</Link>;
}

function FieldLabel({ children, required = false }: { children: React.ReactNode; required?: boolean }) {
  return <span className="mb-1.5 block text-[9px] font-bold text-[#526d67] dark:text-[#b8d0c7]">{children}{required && <span className="ml-0.5 text-[#0d766a]">*</span>}</span>;
}

const inputClass = "w-full rounded-lg border border-[#dce8e3] bg-[#f8fcfb] px-3 py-2.5 text-[10px] text-[#193936] outline-none transition placeholder:text-[#9bb2ad] focus:border-[#62c6a5] focus:ring-2 focus:ring-[#d9f4eb] dark:border-[#285951] dark:bg-[#103b37] dark:text-[#eaf5f0] dark:placeholder:text-[#789f96] dark:focus:border-[#62c6a5] dark:focus:ring-[#1d665c]";

function SectionCard({ title, description, children }: { title: string; description: string; children: React.ReactNode }) {
  return <section className="rounded-xl border border-[#dce8e3] bg-white p-4 shadow-[0_8px_24px_rgba(20,91,89,.04)] dark:border-[#285951] dark:bg-[#103b37] sm:p-5"><div><h2 className="text-[12px] font-bold">{title}</h2><p className="mt-1 text-[9px] text-[#78918c] dark:text-[#afd0c6]">{description}</p></div><div className="mt-4">{children}</div></section>;
}

export default function ManagerPackageCreate() {
  const router = useRouter();
  const { user, signOut } = useAuthSession();
  const [dark, setDark] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [categories, setCategories] = useState<CatalogCategory[]>([]);
  const [form, setForm] = useState<PackageFormState>(emptyForm);
  const [menuItems, setMenuItems] = useState<MenuDraft[]>([{ id: "menu-1", name: "", category: "", description: "", image: "" }]);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    fetchManagerCategories().then((result) => { if (active) setCategories(result); }).catch((requestError: unknown) => { if (active) { const message = getUserFacingError(requestError, "Unable to load catering categories."); setError(message); showError(message); } });
    return () => { active = false; };
  }, []);

  useEffect(() => () => { if (previewUrl.startsWith("blob:")) URL.revokeObjectURL(previewUrl); }, [previewUrl]);

  async function handleSignOut() {
    await signOut();
    router.push("/");
    router.refresh();
  }

  function updateForm(field: keyof PackageFormState, value: string | boolean) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    setError("");
    if (!file) return;
    if (!acceptedImageTypes.has(file.type)) { const message = "Choose a JPG, JPEG, PNG, or WEBP image."; setError(message); showWarning(message); return; }
    if (file.size > MAX_IMAGE_SIZE) { const message = "Package image must be 5 MB or smaller."; setError(message); showWarning(message); return; }
    if (previewUrl.startsWith("blob:")) URL.revokeObjectURL(previewUrl);
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
    updateForm("image", "");
  }

  async function handleImageUpload() {
    if (!selectedFile || isUploading) return;
    setIsUploading(true);
    setError("");
    try {
      const imageUrl = await uploadManagerPackageImage(selectedFile);
      updateForm("image", imageUrl);
      setSelectedFile(null);
      showSuccess("Package image uploaded successfully.");
    } catch (requestError: unknown) {
      const message = getUserFacingError(requestError, "Package image upload failed. Please try again.");
      setError(message);
      showError(message);
    } finally {
      setIsUploading(false);
    }
  }

  function updateMenuItem(id: string, field: keyof Omit<MenuDraft, "id">, value: string) {
    setMenuItems((current) => current.map((item) => item.id === id ? { ...item, [field]: value } : item));
  }

  function removeMenuItem(id: string) {
    setMenuItems((current) => current.length === 1 ? current : current.filter((item) => item.id !== id));
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const validMenuItems = menuItems.filter((item) => item.name.trim());
    const pricePerPerson = Number(form.pricePerPerson);
    const minGuests = Number(form.minGuests);

    if (!form.name.trim() || !form.categoryId || !form.description.trim() || !form.image || !Number.isFinite(pricePerPerson) || pricePerPerson <= 0 || !Number.isInteger(minGuests) || minGuests <= 0) {
      const message = "Complete all required package fields and upload a package image before creating it.";
      setError(message);
      showWarning(message);
      return;
    }
    if (!validMenuItems.length) {
      const message = "Add at least one included menu item.";
      setError(message);
      showWarning(message);
      return;
    }
    if (selectedFile || isUploading) {
      const message = "Finish uploading the selected package image before creating the package.";
      setError(message);
      showWarning(message);
      return;
    }

    const payload: ManagerPackageInput = { name: form.name.trim(), categoryId: form.categoryId, description: form.description.trim(), additionalInfo: form.additionalInfo.trim(), image: form.image, pricePerPerson, minGuests, isActive: form.isActive, menuItems: validMenuItems.map(({ name, category, description, image }) => ({ name: name.trim(), category: category.trim(), description: description.trim(), ...(image.trim() ? { image: image.trim() } : {}) })) };
    setIsSaving(true);
    try {
      await createManagerPackage(payload);
      showSuccess("Package created successfully.");
      router.push("/dashboard/manager/packages");
      router.refresh();
    } catch (requestError: unknown) {
      const message = getUserFacingError(requestError, "Unable to create this package.");
      setError(message);
      showError(message);
    } finally {
      setIsSaving(false);
    }
  }

  const imageSource = previewUrl || form.image;

  return <main className={`caterza-dashboard ${dark ? "dark min-h-screen bg-[#102625] text-[#eaf5f0]" : "min-h-screen bg-[#f2f8f7] text-[#193936]"}`}><div className="flex min-h-screen">{mobileOpen && <button type="button" aria-label="Close manager menu" onClick={() => setMobileOpen(false)} className="fixed inset-0 z-30 bg-[#062f2b]/40 lg:hidden" />}<aside className={`fixed inset-y-0 left-0 z-40 flex w-64 shrink-0 flex-col border-r border-[#dce8e3] bg-white px-4 py-5 transition-transform dark:border-[#285951] dark:bg-[#103b37] lg:static lg:translate-x-0 ${mobileOpen ? "translate-x-0" : "-translate-x-full"}`}><div className="flex items-center justify-between px-2"><div><BrandLogo dark={dark} priority /><p className="ml-10 mt-0.5 text-[9px] font-bold uppercase tracking-[.14em] text-[#0d766a] dark:text-[#62c6a5]">Manager portal</p></div><button type="button" onClick={() => setMobileOpen(false)} aria-label="Close manager menu" className="rounded-lg p-1.5 text-[#6f9189] lg:hidden"><X size={18} /></button></div><nav className="mt-8 space-y-1" aria-label="Manager dashboard navigation"><SidebarLink href="/dashboard/manager" label="Dashboard" icon={LayoutDashboard} onClick={() => setMobileOpen(false)} /><SidebarLink href="/dashboard/manager/packages" label="My Packages" icon={PackageCheck} active onClick={() => setMobileOpen(false)} /><SidebarLink href="/dashboard/manager#booking-requests" label="Booking Requests" icon={ClipboardList} onClick={() => setMobileOpen(false)} /><SidebarLink href="/dashboard/manager#upcoming-events" label="Events" icon={CalendarDays} onClick={() => setMobileOpen(false)} /><SidebarLink href="/dashboard/manager#payments" label="Payments" icon={CreditCard} onClick={() => setMobileOpen(false)} /><SidebarLink href="/dashboard/manager#business-profile" label="Business Profile" icon={Building2} onClick={() => setMobileOpen(false)} /></nav><div className="mt-auto space-y-1"><DashboardBackToHome dark={dark} /><button type="button" onClick={handleSignOut} className="flex items-center gap-3 px-3 py-2.5 text-[11px] font-semibold text-[#b14f4f] transition hover:text-[#8e3030]"><ChevronRight className="rotate-180" size={14} /> Logout</button></div></aside><div className="min-w-0 flex-1"><header className="relative z-20 border-b border-[#dce8e3] bg-white/95 px-5 py-3 dark:border-[#285951] dark:bg-[#092f2c]/95 lg:px-8"><div className="flex items-center justify-between gap-4"><button type="button" onClick={() => setMobileOpen(true)} aria-label="Open manager menu" className="rounded-lg p-2 text-[#0d766a] lg:hidden"><Menu size={20} /></button><div className="min-w-0"><h1 className="truncate text-base font-bold tracking-[-.02em] sm:text-lg">Create New Package</h1><p className="truncate text-[10px] text-[#78918c] dark:text-[#afd0c6]">{user?.name || "Manager"} · Manager Portal</p></div><div className="ml-auto flex items-center gap-2"><button type="button" onClick={() => setDark(!dark)} aria-label="Toggle color theme" className="grid size-8 place-items-center rounded-lg border border-[#d7ebe5] text-[#0d766a] dark:border-[#2d625b] dark:text-[#a9ead5]">{dark ? <Sun size={14} /> : <Moon size={14} />}</button><DashboardAccount name={user?.name || "Manager"} email={user?.email} image={user?.image} role={user?.role || "manager"} dark={dark} /></div></div></header><form onSubmit={handleSubmit} className="px-5 py-6 lg:px-8 lg:py-8"><div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center"><Link href="/dashboard/manager/packages" className="inline-flex items-center gap-1.5 text-[10px] font-bold text-[#0d766a] dark:text-[#62c6a5]"><ChevronRight className="rotate-180" size={13} /> Back to My Packages</Link><div className="flex items-center gap-2"><span className="rounded-full bg-[#dff5ed] px-2.5 py-1 text-[8px] font-bold uppercase tracking-[.1em] text-[#0d766a] dark:bg-[#1d665c] dark:text-[#a9ead5]">Create mode</span><span className="text-[9px] text-[#78918c] dark:text-[#afd0c6]">All fields marked * are required</span></div></div><div className="mt-5"><p className="text-[9px] font-bold uppercase tracking-[.15em] text-[#0d766a] dark:text-[#62c6a5]">Package catalogue</p><h2 className="mt-1 text-2xl font-bold tracking-[-.04em] sm:text-3xl">Create New Package</h2><p className="mt-2 text-[11px] text-[#78918c] dark:text-[#afd0d6]">Add a catering package with transparent pricing and a complete menu.</p></div><div className="mt-6 space-y-4"><SectionCard title="Basic Information" description="Describe the package customers will see when exploring your catalogue."><div className="grid gap-4 sm:grid-cols-2"><label><FieldLabel required>Package Name</FieldLabel><input value={form.name} onChange={(event) => updateForm("name", event.target.value)} className={inputClass} placeholder="e.g. Royal Garden Wedding Feast" maxLength={120} /></label><label><FieldLabel required>Catering Category</FieldLabel><select value={form.categoryId} onChange={(event) => updateForm("categoryId", event.target.value)} className={inputClass}><option value="">Select a category</option>{categories.map((category) => <option key={category._id} value={category._id}>{category.name}</option>)}</select></label><label className="sm:col-span-2"><FieldLabel required>Package Description</FieldLabel><textarea value={form.description} onChange={(event) => updateForm("description", event.target.value)} className={`${inputClass} min-h-24 resize-y`} placeholder="Describe the dining experience, culinary style, and what makes this package ideal for events..." maxLength={1000} /></label><div className="sm:col-span-2"><FieldLabel required>Package Image</FieldLabel><div className="grid gap-3 sm:grid-cols-[1fr_1fr]"><div className="rounded-lg border border-dashed border-[#b9ddd3] bg-[#f5fbf9] p-4 dark:border-[#39766c] dark:bg-[#16443f]"><div className="flex min-h-28 flex-col items-center justify-center text-center"><Camera size={20} className="text-[#0d766a] dark:text-[#62c6a5]" /><p className="mt-2 text-[10px] font-bold">{selectedFile ? selectedFile.name : "Upload package image"}</p><p className="mt-1 text-[9px] text-[#78918c] dark:text-[#afd0c6]">JPG, PNG, or WEBP up to 5 MB</p><div className="mt-3 flex flex-wrap justify-center gap-2"><label htmlFor="package-image" className="cursor-pointer rounded-lg border border-[#b9ddd3] bg-white px-3 py-2 text-[9px] font-bold text-[#0d766a] dark:border-[#39766c] dark:bg-[#1a544c] dark:text-[#a9ead5]">Choose image</label><input id="package-image" type="file" accept="image/jpeg,image/png,image/webp" onChange={handleFileChange} className="sr-only" />{selectedFile && <button type="button" onClick={() => void handleImageUpload()} disabled={isUploading} className="rounded-lg bg-[#145b59] px-3 py-2 text-[9px] font-bold text-white disabled:opacity-60">{isUploading ? "Uploading..." : "Upload image"}</button>}</div></div></div><div className="flex min-h-28 items-center justify-center overflow-hidden rounded-lg border border-[#dce8e3] bg-[#f8fcfb] dark:border-[#285951] dark:bg-[#16443f]">{imageSource ? <img src={imageSource} alt="Package cover preview" className="h-40 w-full object-cover" /> : <div className="text-center text-[#78918c] dark:text-[#afd0c6]"><Camera size={18} className="mx-auto" /><p className="mt-2 text-[9px]">No cover image selected</p></div>}</div></div>{form.image && !selectedFile && <p className="mt-2 flex items-center gap-1.5 text-[9px] font-semibold text-[#267267] dark:text-[#9de5cc]"><CheckCircle2 size={12} /> Image uploaded and ready to use</p>}</div></div></SectionCard><SectionCard title="Pricing & Guest Requirements" description="Set transparent per-person pricing and minimum event size."><div className="grid gap-4 sm:grid-cols-2"><label><FieldLabel required>Price Per Person (BDT)</FieldLabel><input value={form.pricePerPerson} onChange={(event) => updateForm("pricePerPerson", event.target.value)} className={inputClass} placeholder="e.g. 1250" type="number" min="1" step="1" /></label><label><FieldLabel required>Minimum Guest Count</FieldLabel><input value={form.minGuests} onChange={(event) => updateForm("minGuests", event.target.value)} className={inputClass} placeholder="e.g. 50" type="number" min="1" step="1" /></label></div></SectionCard><SectionCard title="Included Menu Items" description="Add every dish or service included in this package."><div className="space-y-3">{menuItems.map((item, index) => <div key={item.id} className="rounded-lg border border-[#dce8e3] bg-[#f8fcfb] p-3 dark:border-[#285951] dark:bg-[#16443f]"><div className="flex items-center justify-between gap-2"><p className="text-[10px] font-bold">Menu Item {index + 1}</p><button type="button" onClick={() => removeMenuItem(item.id)} disabled={menuItems.length === 1} className="rounded-md p-1 text-[#a44747] disabled:cursor-not-allowed disabled:opacity-30" aria-label={`Remove menu item ${index + 1}`}><X size={14} /></button></div><div className="mt-3 grid gap-3 sm:grid-cols-2"><label><FieldLabel required>Item Name</FieldLabel><input value={item.name} onChange={(event) => updateMenuItem(item.id, "name", event.target.value)} className={inputClass} placeholder="e.g. Mutton Kacchi Biryani" /></label><label><FieldLabel>Food Category</FieldLabel><input value={item.category} onChange={(event) => updateMenuItem(item.id, "category", event.target.value)} className={inputClass} placeholder="Main course" /></label><label className="sm:col-span-2"><FieldLabel>Short Description</FieldLabel><input value={item.description} onChange={(event) => updateMenuItem(item.id, "description", event.target.value)} className={inputClass} placeholder="Briefly describe this menu item..." /></label><label className="sm:col-span-2"><FieldLabel>Item Image URL (optional)</FieldLabel><input value={item.image} onChange={(event) => updateMenuItem(item.id, "image", event.target.value)} className={inputClass} placeholder="https://..." type="url" /></label></div></div>)}<button type="button" onClick={() => setMenuItems((current) => [...current, createMenuDraft(`menu-${Date.now()}-${current.length + 1}`)])} className="inline-flex items-center gap-1.5 rounded-lg border border-[#b9ddd3] px-3 py-2 text-[9px] font-bold text-[#0d766a] transition hover:bg-[#eaf8f3] dark:border-[#39766c] dark:text-[#a9ead5] dark:hover:bg-[#1d665c]"><Plus size={13} /> Add menu item</button></div></SectionCard><SectionCard title="Additional Information" description="Add optional package notes for your operations and customer-facing details."><label><FieldLabel>Additional Package Information</FieldLabel><textarea value={form.additionalInfo} onChange={(event) => updateForm("additionalInfo", event.target.value)} className={`${inputClass} min-h-24 resize-y`} placeholder="e.g. Includes catering staff, uniformed serving staff, and setup 2 hours before event start." maxLength={1000} /></label><div className="mt-4 flex items-center justify-between gap-3 border-t border-[#edf3f1] pt-4 dark:border-[#285951]"><div><p className="text-[10px] font-bold">Package Availability</p><p className="mt-1 text-[9px] text-[#78918c] dark:text-[#afd0c6]">Active packages are visible to customers on Explore Packages.</p></div><button type="button" onClick={() => updateForm("isActive", !form.isActive)} className={`rounded-lg border px-3 py-2 text-[9px] font-bold ${form.isActive ? "border-[#b9e6d7] bg-[#e9faf3] text-[#267267] dark:border-[#2d665c] dark:bg-[#164c46] dark:text-[#9de5cc]" : "border-[#efc7c7] bg-[#fff3f3] text-[#a44747] dark:border-[#754646] dark:bg-[#3d2424] dark:text-[#f2a9a9]"}`}>{form.isActive ? "Active" : "Inactive"}</button></div></SectionCard></div>{error && <p role="alert" className="mt-4 rounded-lg border border-[#efc7c7] bg-[#fff3f3] px-3 py-3 text-[10px] font-semibold text-[#a44747] dark:border-[#754646] dark:bg-[#3d2424] dark:text-[#f2a9a9]">{error}</p>}<div className="mt-5 flex flex-col-reverse items-center justify-center gap-2 border-t border-[#dce8e3] pb-28 pt-4 dark:border-[#285951] sm:flex-row"><Link href="/dashboard/manager/packages" className="rounded-lg border border-[#c6ddd5] px-4 py-2.5 text-center text-[10px] font-bold text-[#526d67] dark:border-[#31544b] dark:text-[#b8d0c7]">Cancel</Link><button type="submit" disabled={isSaving || isUploading} className="rounded-lg bg-[#145b59] px-5 py-2.5 text-[10px] font-bold text-white transition hover:bg-[#0d4945] disabled:cursor-not-allowed disabled:opacity-60 dark:bg-[#62c6a5] dark:text-[#102625]">{isSaving ? "Creating package..." : "Create Package"}</button></div></form></div></div></main>;
}
