"use client";

import {
  Building2,
  CalendarDays,
  Camera,
  ChevronRight,
  ClipboardList,
  CreditCard,
  LayoutDashboard,
  Mail,
  Menu,
  Moon,
  PackageCheck,
  Edit3 as Pencil,
  Phone,
  CheckCircle2 as Save,
  Sun,
  UsersRound as UserRound,
  X,
} from "lucide-react/dist/cjs/lucide-react.js";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import BrandLogo from "@/components/shared/brand-logo";
import { DashboardAccount, DashboardBackToHome } from "@/components/dashboard/dashboard-account";
import { useAuthSession } from "@/lib/auth-session";
import { fetchManagerProfile, updateManagerProfile, uploadManagerProfileImage, type ManagerBusinessProfile, type ManagerBusinessProfileInput } from "@/lib/manager-dashboard-api";
import { getUserFacingError, showError, showSuccess } from "@/lib/notifications/toast";

const inputClass = "h-10 w-full rounded-lg border border-[#dce8e3] bg-[#f8fcfb] px-3 text-[11px] text-[#193936] outline-none transition placeholder:text-[#9bb2ad] focus:border-[#62c6a5] focus:ring-2 focus:ring-[#d9f4eb] dark:border-[#285951] dark:bg-[#103b37] dark:text-[#eaf5f0] dark:placeholder:text-[#789f96] dark:focus:border-[#62c6a5] dark:focus:ring-[#1d665c]";
const labelClass = "mb-1.5 block text-[9px] font-bold uppercase tracking-[.04em] text-[#526d67] dark:text-[#b8d0c7]";

function getInitials(value: string) {
  return value.split(" ").filter(Boolean).slice(0, 2).map((part) => part[0]).join("").toUpperCase() || "M";
}

function ProfileAvatar({ profile, size = "size-16" }: { profile: ManagerBusinessProfile; size?: string }) {
  return <span className={`grid ${size} shrink-0 place-items-center overflow-hidden rounded-full border-2 border-[#b9ddd3] bg-[#dff5ed] text-lg font-bold text-[#0d7165] dark:border-[#39766c] dark:bg-[#1b574f] dark:text-[#9de5cc]`}>
    {profile.manager.image ? (
      // Profile images are runtime URLs returned by the authenticated API.
      // eslint-disable-next-line @next/next/no-img-element
      <img src={profile.manager.image} alt={`${profile.manager.name} profile`} className="size-full object-cover" />
    ) : getInitials(profile.manager.name)}
  </span>;
}

function BusinessImage({ profile }: { profile: ManagerBusinessProfile }) {
  if (profile.businessImage) {
    // Business images are runtime URLs returned by the manager profile API.
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={profile.businessImage} alt={`${profile.businessName} cover`} className="size-full object-cover" />;
  }

  return <div className="flex size-full flex-col items-center justify-center gap-2 bg-[#e8f7f1] text-[#0d766a] dark:bg-[#164c46] dark:text-[#a9ead5]"><Building2 size={28} /><span className="text-[9px] font-bold">Business image not added</span></div>;
}

function SidebarLink({ href, label, icon: Icon, active, onClick }: { href: string; label: string; icon: typeof LayoutDashboard; active?: boolean; onClick: () => void }) {
  return <Link href={href} onClick={onClick} className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-[11px] font-semibold transition ${active ? "bg-[#145b59] text-white" : "text-[#526d67] hover:bg-[#eaf8f3] hover:text-[#0d766a] dark:text-[#afd0c6] dark:hover:bg-[#164c46] dark:hover:text-[#a9ead5]"}`}><Icon size={14} /><span>{label}</span>{!active && <ChevronRight className="ml-auto" size={13} />}</Link>;
}

function emptyForm(profile: ManagerBusinessProfile): ManagerBusinessProfileInput {
  return {
    businessName: profile.businessName,
    businessCategory: profile.businessCategory,
    businessDescription: profile.businessDescription,
    businessAddress: profile.businessAddress,
    contactPhone: profile.contactPhone,
    managerName: profile.manager.name,
    managerPhone: profile.manager.phone,
    businessImage: profile.businessImage,
  };
}

function Field({ label, children, wide = false }: { label: string; children: React.ReactNode; wide?: boolean }) {
  return <label className={wide ? "sm:col-span-2" : ""}><span className={labelClass}>{label}</span>{children}</label>;
}

export default function ManagerBusinessProfile() {
  const router = useRouter();
  const { signOut } = useAuthSession();
  const [dark, setDark] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profile, setProfile] = useState<ManagerBusinessProfile | null>(null);
  const [form, setForm] = useState<ManagerBusinessProfileInput | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    let active = true;
    fetchManagerProfile().then((data) => {
      if (!active) return;
      setProfile(data);
      setForm(emptyForm(data));
    }).catch((requestError: unknown) => {
      if (active) {
        const message = getUserFacingError(requestError, "Unable to load the business profile.");
        setError(message);
        showError(message);
      }
    }).finally(() => {
      if (active) setIsLoading(false);
    });

    return () => {
      active = false;
    };
  }, []);

  function beginEditing() {
    if (!profile) return;
    setForm(emptyForm(profile));
    setError("");
    setSuccess("");
    setIsEditing(true);
  }

  function cancelEditing() {
    if (profile) setForm(emptyForm(profile));
    setError("");
    setIsEditing(false);
  }

  function updateField(field: keyof ManagerBusinessProfileInput, value: string | null) {
    setForm((current) => current ? { ...current, [field]: value } : current);
  }

  async function handleBusinessImage(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file || !form) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      const message = "Only JPG, JPEG, PNG, and WEBP images are allowed.";
      setError(message);
      showError(message);
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      const message = "Business images must be 5 MB or smaller.";
      setError(message);
      showError(message);
      return;
    }

    setIsUploading(true);
    setError("");
    try {
      updateField("businessImage", await uploadManagerProfileImage(file));
      showSuccess("Business image uploaded successfully.");
    } catch (uploadError: unknown) {
      const message = getUserFacingError(uploadError, "Business image upload failed. Please try again.");
      setError(message);
      showError(message);
    } finally {
      setIsUploading(false);
    }
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form || isUploading) return;
    const fields: Array<[string, string, number]> = [
      ["Business name", form.businessName, 120],
      ["Business category", form.businessCategory, 80],
      ["Business description", form.businessDescription, 500],
      ["Business address", form.businessAddress, 240],
      ["Manager name", form.managerName, 100],
    ];
    const invalid = fields.find(([, value, maxLength]) => !value.trim() || value.length > maxLength);
    if (invalid) {
      const message = `${invalid[0]} is required and must be within ${invalid[2]} characters.`;
      setError(message);
      showError(message);
      return;
    }

    setIsSaving(true);
    setError("");
    setSuccess("");
    try {
      const updatedProfile = await updateManagerProfile({ ...form, businessImage: form.businessImage || null });
      setProfile(updatedProfile);
      setForm(emptyForm(updatedProfile));
      setIsEditing(false);
      setSuccess("Business profile updated successfully.");
      showSuccess("Business profile updated successfully.");
    } catch (saveError: unknown) {
      const message = getUserFacingError(saveError, "Unable to update the business profile.");
      setError(message);
      showError(message);
    } finally {
      setIsSaving(false);
    }
  }

  async function handleSignOut() {
    await signOut();
    router.push("/");
    router.refresh();
  }

  return <main className={`caterza-dashboard ${dark ? "dark min-h-screen bg-[#102625] text-[#eaf5f0]" : "min-h-screen bg-[#f2f8f7] text-[#193936]"}`}>
    <div className="flex min-h-screen">
      {mobileOpen && <button type="button" aria-label="Close manager menu" onClick={() => setMobileOpen(false)} className="fixed inset-0 z-30 bg-[#062f2b]/40 lg:hidden" />}
      <aside className={`fixed inset-y-0 left-0 z-40 flex w-64 shrink-0 flex-col border-r border-[#dce8e3] bg-white px-4 py-5 transition-transform dark:border-[#285951] dark:bg-[#103b37] lg:static lg:translate-x-0 ${mobileOpen ? "translate-x-0" : "-translate-x-full"}`}>
        <div className="flex items-center justify-between px-2"><div><BrandLogo dark={dark} priority /><p className="ml-10 mt-0.5 text-[9px] font-bold uppercase tracking-[.14em] text-[#0d766a] dark:text-[#62c6a5]">Manager portal</p></div><button type="button" onClick={() => setMobileOpen(false)} aria-label="Close manager menu" className="rounded-lg p-1.5 text-[#6f9189] lg:hidden"><X size={18} /></button></div>
        <nav className="mt-8 space-y-1" aria-label="Manager dashboard navigation">
          <SidebarLink href="/dashboard/manager" label="Dashboard" icon={LayoutDashboard} onClick={() => setMobileOpen(false)} />
          <SidebarLink href="/dashboard/manager/packages" label="My Packages" icon={PackageCheck} onClick={() => setMobileOpen(false)} />
          <SidebarLink href="/dashboard/manager/booking-requests" label="Booking Requests" icon={ClipboardList} onClick={() => setMobileOpen(false)} />
          <SidebarLink href="/dashboard/manager/events" label="Events" icon={CalendarDays} onClick={() => setMobileOpen(false)} />
          <SidebarLink href="/dashboard/manager/payments" label="Payments" icon={CreditCard} onClick={() => setMobileOpen(false)} />
          <SidebarLink href="/dashboard/manager/profile" label="Business Profile" icon={Building2} active onClick={() => setMobileOpen(false)} />
        </nav>
        <div className="mt-auto space-y-1"><DashboardBackToHome dark={dark} /><button type="button" onClick={handleSignOut} className="flex items-center gap-3 px-3 py-2.5 text-[11px] font-semibold text-[#b14f4f] transition hover:text-[#8e3030]"><ChevronRight className="rotate-180" size={14} /> Logout</button></div>
      </aside>
      <div className="min-w-0 flex-1">
        <header className="relative z-20 border-b border-[#dce8e3] bg-white/95 px-5 py-3 dark:border-[#285951] dark:bg-[#092f2c]/95 lg:px-8"><div className="flex items-center justify-between gap-4"><button type="button" onClick={() => setMobileOpen(true)} aria-label="Open manager menu" className="rounded-lg p-2 text-[#0d766a] lg:hidden"><Menu size={20} /></button><div className="min-w-0"><h1 className="truncate text-base font-bold tracking-[-.02em] sm:text-lg">Business Profile</h1><p className="truncate text-[10px] text-[#78918c] dark:text-[#afd0c6]">{profile?.manager.name || "Manager"} · Manager Portal</p></div><div className="ml-auto flex items-center gap-2"><button type="button" onClick={() => setDark(!dark)} aria-label="Toggle color theme" className="grid size-8 place-items-center rounded-lg border border-[#d7ebe5] text-[#0d766a] dark:border-[#2d625b] dark:text-[#a9ead5]">{dark ? <Sun size={14} /> : <Moon size={14} />}</button>{profile && <DashboardAccount name={profile.manager.name} email={profile.manager.email} image={profile.manager.image} role={profile.role} dark={dark} />}</div></div></header>
        <section className="px-5 py-6 lg:px-8 lg:py-8">
          {isLoading && <div className="rounded-xl border border-[#dce8e3] bg-white px-6 py-16 text-center dark:border-[#285951] dark:bg-[#103b37]"><p className="text-sm font-semibold">Loading business profile...</p></div>}
          {!isLoading && error && !profile && <div className="rounded-xl border border-dashed border-[#e4b8b8] bg-white px-6 py-16 text-center dark:border-[#754646] dark:bg-[#103b37]"><p className="text-sm font-bold text-[#a44747]">{error}</p><div className="mt-4 flex justify-center gap-2"><button type="button" onClick={() => window.location.reload()} className="rounded-lg bg-[#145b59] px-4 py-2 text-xs font-semibold text-white">Try again</button><Link href="/login" className="rounded-lg border border-[#c6ddd5] px-4 py-2 text-xs font-semibold text-[#145b59] dark:border-[#31544b] dark:text-[#a9ead5]">Sign in</Link></div></div>}
          {!isLoading && profile && <>
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end"><div><p className="text-[9px] font-bold uppercase tracking-[.15em] text-[#0d766a] dark:text-[#62c6a5]">Manager portal</p><h2 className="mt-1 text-2xl font-bold tracking-[-.04em] sm:text-3xl">Business Profile</h2><p className="mt-2 text-[11px] text-[#78918c] dark:text-[#afd0c6]">Manage your business information and manager contact details.</p></div>{!isEditing && <button type="button" onClick={beginEditing} className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#145b59] px-4 py-2.5 text-[10px] font-bold text-white transition hover:bg-[#0d4945] dark:bg-[#62c6a5] dark:text-[#102625]"><Pencil size={13} /> Edit Profile</button>}</div>
            {success && <p role="status" className="mt-4 rounded-lg border border-[#b9e6d7] bg-[#e9faf3] px-3 py-2.5 text-[10px] font-semibold text-[#267267] dark:border-[#2d665c] dark:bg-[#164c46] dark:text-[#9de5cc]">{success}</p>}
            {isEditing ? <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <section className="rounded-xl border border-[#dce8e3] bg-white p-5 shadow-[0_8px_24px_rgba(20,91,89,.05)] dark:border-[#285951] dark:bg-[#103b37]"><div><h3 className="text-sm font-bold">Business Information</h3><p className="mt-1 text-[10px] text-[#78918c] dark:text-[#afd0c6]">Keep the public business details accurate for customers.</p></div><div className="mt-5 grid gap-4 sm:grid-cols-2"><Field label="Business name"><input required maxLength={120} value={form?.businessName || ""} onChange={(event) => updateField("businessName", event.target.value)} className={inputClass} /></Field><Field label="Business category"><input required maxLength={80} value={form?.businessCategory || ""} onChange={(event) => updateField("businessCategory", event.target.value)} className={inputClass} placeholder="e.g. Catering & Events" /></Field><Field label="Business address" wide><input required maxLength={240} value={form?.businessAddress || ""} onChange={(event) => updateField("businessAddress", event.target.value)} className={inputClass} /></Field><Field label="Contact number"><input maxLength={30} value={form?.contactPhone || ""} onChange={(event) => updateField("contactPhone", event.target.value)} className={inputClass} placeholder="e.g. +880 1712-444822" /></Field><Field label="Business image"><div className="flex h-10 items-center gap-2"><label htmlFor="business-image" className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-lg border border-[#b9ddd3] bg-white px-3 text-[10px] font-bold text-[#0d6d62] dark:border-[#39766c] dark:bg-[#16443f] dark:text-[#a9edd8]"><Camera size={13} /> {isUploading ? "Uploading..." : "Upload image"}</label><input id="business-image" type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => void handleBusinessImage(event)} disabled={isUploading} className="sr-only" />{form?.businessImage && <button type="button" onClick={() => updateField("businessImage", null)} className="text-[10px] font-bold text-[#a44747]">Remove</button>}</div></Field><Field label="Business description" wide><textarea required maxLength={500} rows={4} value={form?.businessDescription || ""} onChange={(event) => updateField("businessDescription", event.target.value)} className={`${inputClass} h-auto resize-y py-2.5`} /></Field></div></section>
              <section className="rounded-xl border border-[#dce8e3] bg-white p-5 shadow-[0_8px_24px_rgba(20,91,89,.05)] dark:border-[#285951] dark:bg-[#103b37]"><div><h3 className="text-sm font-bold">Personal Manager Information</h3><p className="mt-1 text-[10px] text-[#78918c] dark:text-[#afd0c6]">Update the contact information customers may use to reach you.</p></div><div className="mt-5 grid gap-4 sm:grid-cols-2"><Field label="Full name"><input required maxLength={100} value={form?.managerName || ""} onChange={(event) => updateField("managerName", event.target.value)} className={inputClass} /></Field><Field label="Manager phone"><input maxLength={30} value={form?.managerPhone || ""} onChange={(event) => updateField("managerPhone", event.target.value)} className={inputClass} placeholder="e.g. +880 1819-334455" /></Field><Field label="Email address"><div className="relative"><input value={profile.manager.email} readOnly className={`${inputClass} pr-9 opacity-80`} /><Mail size={13} className="absolute right-3 top-3 text-[#78918c]" /></div><span className="mt-1.5 block text-[9px] text-[#78918c] dark:text-[#afd0c6]">Email cannot be changed here</span></Field><Field label="Role"><div className="relative"><input value="Manager" readOnly className={`${inputClass} pr-9 opacity-80`} /><UserRound size={13} className="absolute right-3 top-3 text-[#78918c]" /></div><span className="mt-1.5 block text-[9px] text-[#78918c] dark:text-[#afd0c6]">Role is managed by the platform</span></Field></div></section>
              {error && <p role="alert" className="rounded-lg border border-[#efc7c7] bg-[#fff3f3] px-3 py-2.5 text-[10px] font-semibold text-[#a44747] dark:border-[#754646] dark:bg-[#3d2424] dark:text-[#f2a9a9]">{error}</p>}
              <div className="flex flex-col-reverse justify-end gap-2 border-t border-[#dce8e3] pt-4 dark:border-[#285951] sm:flex-row"><button type="button" onClick={cancelEditing} disabled={isSaving || isUploading} className="rounded-lg border border-[#c6ddd5] px-4 py-2.5 text-[10px] font-bold text-[#526d67] dark:border-[#31544b] dark:text-[#b8d0c7]">Cancel</button><button type="submit" disabled={isSaving || isUploading} className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#145b59] px-5 py-2.5 text-[10px] font-bold text-white disabled:cursor-not-allowed disabled:opacity-60 dark:bg-[#62c6a5] dark:text-[#102625]"><Save size={13} /> {isSaving ? "Saving changes..." : "Save Changes"}</button></div>
            </form> : <div className="mt-6 space-y-4">
              <section className="rounded-xl border border-[#dce8e3] bg-white p-4 shadow-[0_8px_24px_rgba(20,91,89,.05)] dark:border-[#285951] dark:bg-[#103b37]"><div className="grid gap-4 md:grid-cols-[180px_minmax(0,1fr)_auto] md:items-center"><div className="h-32 overflow-hidden rounded-lg border border-[#dce8e3] dark:border-[#285951]"><BusinessImage profile={profile} /></div><div className="min-w-0"><span className="inline-flex rounded-full bg-[#e8f7f1] px-2.5 py-1 text-[8px] font-bold uppercase tracking-[.08em] text-[#267267] dark:bg-[#1d665c] dark:text-[#9de5cc]">{profile.businessCategory}</span><h3 className="mt-2 text-lg font-bold tracking-[-.02em]">{profile.businessName}</h3><p className="mt-1 max-w-2xl text-[10px] leading-5 text-[#78918c] dark:text-[#afd0c6]">{profile.businessDescription}</p></div><button type="button" onClick={beginEditing} className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#145b59] px-3 py-2.5 text-[10px] font-bold text-white dark:bg-[#1d665c]"><Pencil size={12} /> Edit Profile</button></div></section>
              <section className="rounded-xl border border-[#dce8e3] bg-white shadow-[0_8px_24px_rgba(20,91,89,.05)] dark:border-[#285951] dark:bg-[#103b37]"><div className="border-b border-[#edf3f1] px-4 py-3.5 dark:border-[#285951]"><h3 className="text-sm font-bold">Business Information</h3></div><div className="grid gap-4 px-4 py-4 sm:grid-cols-2"><div><p className={labelClass}>Business name</p><p className="text-[11px] font-semibold">{profile.businessName}</p></div><div><p className={labelClass}>Contact number</p><p className="flex items-center gap-1.5 text-[11px] font-semibold">{profile.contactPhone || "Not added yet"}</p></div><div className="sm:col-span-2 border-t border-[#edf3f1] pt-4 dark:border-[#285951]"><p className={labelClass}>Business address</p><p className="text-[11px] font-semibold">{profile.businessAddress}</p></div><div className="sm:col-span-2 border-t border-[#edf3f1] pt-4 dark:border-[#285951]"><p className={labelClass}>Business description</p><p className="text-[11px] leading-5 text-[#526d67] dark:text-[#b8d0c7]">{profile.businessDescription}</p></div></div></section>
              <section className="rounded-xl border border-[#dce8e3] bg-white shadow-[0_8px_24px_rgba(20,91,89,.05)] dark:border-[#285951] dark:bg-[#103b37]"><div className="flex items-center justify-between border-b border-[#edf3f1] px-4 py-3.5 dark:border-[#285951]"><h3 className="text-sm font-bold">Personal Manager Information</h3><button type="button" onClick={beginEditing} className="inline-flex items-center gap-1 rounded-lg border border-[#dce8e3] px-2.5 py-2 text-[9px] font-bold text-[#526d67] dark:border-[#31544b] dark:text-[#b8d0c7]"><Pencil size={11} /> Edit</button></div><div className="grid gap-4 px-4 py-4 sm:grid-cols-3"><div className="flex items-center gap-3 sm:col-span-1"><ProfileAvatar profile={profile} size="size-12" /><div><p className={labelClass}>Full name</p><p className="text-[11px] font-semibold">{profile.manager.name}</p></div></div><div><p className={labelClass}>Email address</p><p className="flex items-center gap-1.5 break-all text-[11px] font-semibold"><Mail size={12} className="shrink-0 text-[#0d766a]" />{profile.manager.email || "Not added yet"}</p></div><div><p className={labelClass}>Contact number</p><p className="flex items-center gap-1.5 text-[11px] font-semibold"><Phone size={12} className="shrink-0 text-[#0d766a]" />{profile.manager.phone || "Not added yet"}</p></div></div></section>
            </div>}
          </>}
        </section>
      </div>
    </div>
  </main>;
}
