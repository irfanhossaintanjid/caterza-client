"use client";

import { CalendarDays, Camera, ChefHat, ChevronRight, Heart, LockKeyhole, Menu, Moon, ShieldCheck, Sun, UsersRound, WalletCards, X } from "lucide-react/dist/cjs/lucide-react.js";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { type FormEvent, type ReactNode, useEffect, useState } from "react";
import BrandLogo from "@/components/shared/brand-logo";
import ProfileImageUpload from "@/components/auth/profile-image-upload";
import { useAuthSession } from "@/lib/auth-session";
import { fetchCustomerProfile, updateCustomerProfile, type CustomerProfile } from "@/lib/customer-profile-api";
import { getUserFacingError, showError, showSuccess } from "@/lib/notifications/toast";

const initialForm = {
  name: "",
  phone: "",
  area: "",
  bio: "",
  image: "",
};

function roleLabel(role: string) {
  return role.replaceAll("_", " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function getInitials(name: string) {
  const initials = name.trim().split(/\s+/).map((part) => part[0]).join("").slice(0, 2).toUpperCase();
  return initials || "C";
}

function FieldLabel({ label, children }: { label: string; children: ReactNode }) {
  return <label className="block"><span className="mb-1.5 block text-[10px] font-bold text-[#4b4969] dark:text-[#d8d3ff]">{label}</span>{children}</label>;
}

function inputClass(readOnly = false) {
  return `h-10 w-full rounded-lg border px-3 text-xs outline-none transition ${readOnly ? "border-[#e4e0f1] bg-[#f1eff9] text-[#77738e] dark:border-[#354845] dark:bg-[#193330] dark:text-[#a7b8b3]" : "border-[#ded9ee] bg-[#f8f7fd] text-[#302e4b] placeholder:text-[#9893ae] focus:border-[#7868db] focus:ring-2 focus:ring-[#7868db]/15 dark:border-[#38514b] dark:bg-[#14302d] dark:text-[#f3f0ff] dark:placeholder:text-[#91a9a2] dark:focus:border-[#a69cf2]"}`;
}

function AccountAvatar({ profile }: { profile: CustomerProfile }) {
  return <span className="grid size-9 shrink-0 place-items-center overflow-hidden rounded-full border border-[#cbc4ed] bg-[#eeeaff] text-[#5d4ec2] dark:border-[#53675f] dark:bg-[#29423d] dark:text-[#c9c1ff]">
    {profile.image ? (
      // Profile images are hosted by ImgBB and arrive as runtime URLs.
      // eslint-disable-next-line @next/next/no-img-element
      <img src={profile.image} alt={`${profile.name} profile`} className="size-full object-cover" />
    ) : <UsersRound size={16} />}
  </span>;
}

function AccountIdentity({ profile }: { profile: CustomerProfile }) {
  const role = roleLabel(profile.role).toLowerCase();

  return <div className="flex min-w-0 items-center gap-2" aria-label={`${role} ${profile.name}`}>
    <div className="min-w-0 text-right">
      <p className="max-w-[150px] truncate text-[11px] font-bold text-[#302e4b] dark:text-[#f3f0ff]">{profile.name}</p>
      <p className="text-[9px] font-bold uppercase tracking-[.08em] text-[#6656cf] dark:text-[#d0caff]">{role}</p>
    </div>
    <AccountAvatar profile={profile} />
  </div>;
}

export default function CustomerProfile() {
  const router = useRouter();
  const { signOut, refresh } = useAuthSession();
  const [dark, setDark] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profile, setProfile] = useState<CustomerProfile | null>(null);
  const [form, setForm] = useState(initialForm);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [hasPendingUpload, setHasPendingUpload] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    let active = true;

    fetchCustomerProfile()
      .then((loadedProfile) => {
        if (!active) return;
        setProfile(loadedProfile);
        setForm({
          name: loadedProfile.name,
          phone: loadedProfile.phone,
          area: loadedProfile.area,
          bio: loadedProfile.bio,
          image: loadedProfile.image || "",
        });
      })
      .catch((requestError: unknown) => {
        if (active) {
          const message = getUserFacingError(requestError, "Unable to load your profile.");
          setError(message);
          showError(message);
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  async function handleSignOut() {
    await signOut();
    router.push("/");
    router.refresh();
  }

  function handleChange(field: keyof typeof initialForm, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
    setError("");
    setSuccess("");
  }

  function handleCancel() {
    if (!profile) return;
    setForm({ name: profile.name, phone: profile.phone, area: profile.area, bio: profile.bio, image: profile.image || "" });
    setHasPendingUpload(false);
    setError("");
    setSuccess("");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess("");

    const name = form.name.trim();
    if (name.length < 2) {
      const message = "Please enter your full name.";
      setError(message);
      showError(message);
      return;
    }
    if (form.bio.length > 300) {
      const message = "Bio must be 300 characters or fewer.";
      setError(message);
      showError(message);
      return;
    }
    if (isUploading || hasPendingUpload) {
      const message = "Please finish uploading your profile photo before saving.";
      setError(message);
      showError(message);
      return;
    }

    setIsSaving(true);
    try {
      const updatedProfile = await updateCustomerProfile({
        name,
        phone: form.phone.trim(),
        area: form.area.trim(),
        bio: form.bio.trim(),
        image: form.image || null,
      });
      setProfile(updatedProfile);
      setForm({ name: updatedProfile.name, phone: updatedProfile.phone, area: updatedProfile.area, bio: updatedProfile.bio, image: updatedProfile.image || "" });
      setSuccess("Profile changes saved successfully.");
      showSuccess("Profile changes saved successfully.");
      await refresh();
    } catch (saveError) {
      const message = getUserFacingError(saveError, "Unable to save your profile.");
      setError(message);
      showError(message);
    } finally {
      setIsSaving(false);
    }
  }

  const pageClass = `caterza-dashboard ${dark ? "dark min-h-screen bg-[#102625] text-[#eaf5f0]" : "min-h-screen bg-[#f2f8f7] text-[#193936]"}`;

  return <main className={pageClass}>
    <div className="flex min-h-screen">
      {mobileOpen && <button type="button" aria-label="Close dashboard menu" onClick={() => setMobileOpen(false)} className="fixed inset-0 z-30 bg-[#1d1741]/30 lg:hidden" />}
      <aside className={`fixed inset-y-0 left-0 z-40 flex w-64 shrink-0 flex-col border-r border-[#ded9ee] bg-white px-4 py-5 transition-transform dark:border-[#2c4a45] dark:bg-[#12312e] lg:static lg:translate-x-0 ${mobileOpen ? "translate-x-0" : "-translate-x-full"}`}>
        <div className="flex items-center justify-between px-2"><BrandLogo dark={dark} priority /><button type="button" onClick={() => setMobileOpen(false)} aria-label="Close dashboard menu" className="rounded-lg p-1.5 text-[#706b8c] lg:hidden"><X size={18} /></button></div>
        <nav className="mt-8 space-y-1 text-[11px] font-semibold" aria-label="Dashboard navigation">
          <Link href="/dashboard" onClick={() => setMobileOpen(false)} className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-[#69657f] transition hover:bg-[#f0edff] hover:text-[#5d4ec2] dark:text-[#b2c9c1] dark:hover:bg-[#1a433e] dark:hover:text-[#d0caff]"><ShieldCheck size={14} /> Dashboard <ChevronRight className="ml-auto" size={13} /></Link>
          <Link href="/dashboard/packages" onClick={() => setMobileOpen(false)} className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-[#69657f] transition hover:bg-[#f0edff] hover:text-[#5d4ec2] dark:text-[#b2c9c1] dark:hover:bg-[#1a433e] dark:hover:text-[#d0caff]"><ChefHat size={14} /> Explore Packages <ChevronRight className="ml-auto" size={13} /></Link>
          <Link href="/dashboard/bookings" onClick={() => setMobileOpen(false)} className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-[#69657f] transition hover:bg-[#f0edff] hover:text-[#5d4ec2] dark:text-[#b2c9c1] dark:hover:bg-[#1a433e] dark:hover:text-[#d0caff]"><CalendarDays size={14} /> My Bookings <ChevronRight className="ml-auto" size={13} /></Link>
          <Link href="/dashboard/wishlist" onClick={() => setMobileOpen(false)} className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-[#69657f] transition hover:bg-[#f0edff] hover:text-[#5d4ec2] dark:text-[#b2c9c1] dark:hover:bg-[#1a433e] dark:hover:text-[#d0caff]"><Heart size={14} /> My Wishlist <ChevronRight className="ml-auto" size={13} /></Link>
          <Link href="/dashboard/payments" onClick={() => setMobileOpen(false)} className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-[#69657f] transition hover:bg-[#f0edff] hover:text-[#5d4ec2] dark:text-[#b2c9c1] dark:hover:bg-[#1a433e] dark:hover:text-[#d0caff]"><WalletCards size={14} /> Payment History <ChevronRight className="ml-auto" size={13} /></Link>
          <span className="flex items-center gap-3 rounded-lg bg-[#6656cf] px-3 py-2.5 text-white"><UsersRound size={14} /> My Profile</span>
        </nav>
        <div className="mt-auto space-y-1">
          <Link href="/" onClick={() => setMobileOpen(false)} className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-[11px] font-semibold text-[#526d67] transition hover:bg-[#eaf8f3] hover:text-[#0d766a] dark:text-[#afd0c6] dark:hover:bg-[#164c46] dark:hover:text-[#a9ead5]"><ChevronRight className="rotate-180" size={14} /> Back to Home</Link>
          <button type="button" onClick={handleSignOut} className="flex items-center gap-3 px-3 py-2.5 text-[11px] font-semibold text-[#b14f4f] transition hover:text-[#8e3030]"><ChevronRight className="rotate-180" size={14} /> Logout</button>
        </div>
      </aside>

      <div className="min-w-0 flex-1">
        <header className="border-b border-[#ded9ee] bg-white/90 px-5 py-3 backdrop-blur dark:border-[#2c4a45] dark:bg-[#102625]/90 lg:px-8">
          <div className="flex items-center justify-between gap-4"><button type="button" onClick={() => setMobileOpen(true)} aria-label="Open dashboard menu" className="rounded-lg p-2 text-[#6656cf] lg:hidden"><Menu size={20} /></button><div className="min-w-0"><h1 className="truncate text-base font-bold tracking-[-.02em] sm:text-lg">My Profile</h1><p className="truncate text-[10px] text-[#85819b] dark:text-[#acc2bb]">Manage your personal information</p></div><div className="ml-auto flex items-center gap-2"><button type="button" onClick={() => setDark(!dark)} aria-label="Toggle color theme" className="grid size-8 place-items-center rounded-lg border border-[#ded9ee] text-[#6656cf] dark:border-[#38534d] dark:text-[#d0caff]">{dark ? <Sun size={14} /> : <Moon size={14} />}</button>{profile && <AccountIdentity profile={profile} />}</div></div>
        </header>

        <section className="px-5 py-6 lg:px-8 lg:py-8">
          {isLoading && <div className="rounded-2xl border border-[#ded9ee] bg-white px-6 py-16 text-center shadow-sm dark:border-[#2c4a45] dark:bg-[#143330]"><p className="text-sm font-semibold">Loading your profile...</p></div>}
          {!isLoading && error && !profile && <div className="rounded-2xl border border-dashed border-[#e2b7c3] bg-white px-6 py-16 text-center shadow-sm dark:bg-[#143330]"><p className="text-sm font-bold text-[#a44747]">{error}</p><Link href="/login" className="mt-4 inline-flex rounded-full bg-[#6656cf] px-4 py-2.5 text-xs font-semibold text-white">Sign in to continue</Link></div>}
          {!isLoading && profile && <>
            <div className="mb-5"><h2 className="text-2xl font-bold tracking-[-.04em] sm:text-3xl">Profile settings</h2><p className="mt-2 text-xs text-[#85819b] dark:text-[#acc2bb]">Update your personal details and contact information.</p></div>
            <div className="grid gap-4 xl:grid-cols-[235px_minmax(0,1fr)]">
              <aside className="rounded-2xl border border-[#ded9ee] bg-white p-4 shadow-sm dark:border-[#2c4a45] dark:bg-[#143330]"><div className="flex items-center justify-between"><h3 className="text-sm font-bold">Profile Photo</h3><Camera size={16} className="text-[#7164c9]" /></div><div className="mt-6 text-center"><div className="mx-auto grid size-24 place-items-center overflow-hidden rounded-full border-4 border-[#ebe8fa] bg-[#efedff] text-2xl font-bold text-[#6656cf] shadow-sm dark:border-[#36534d] dark:bg-[#29423d] dark:text-[#d0caff]">{form.image ? <span className="size-full bg-cover bg-center" role="img" aria-label="Profile preview" style={{ backgroundImage: `url("${form.image}")` }} /> : getInitials(form.name)}</div><p className="mt-3 text-sm font-bold">{form.name || "Customer"}</p><span className="mt-1 inline-flex rounded-full bg-[#eeeaff] px-2.5 py-1 text-[10px] font-bold text-[#6656cf] dark:bg-[#304a45] dark:text-[#d0caff]">{roleLabel(profile.role)}</span></div><div className="mt-5"><ProfileImageUpload value={form.image} onChange={(imageUrl) => handleChange("image", imageUrl)} onUploadingChange={setIsUploading} onPendingChange={setHasPendingUpload} authenticated /></div><p className="mt-3 text-center text-[10px] leading-4 text-[#85819b] dark:text-[#acc2bb]">JPG, PNG or WEBP, up to 5 MB.</p></aside>
              <form onSubmit={handleSubmit} className="rounded-2xl border border-[#ded9ee] bg-white p-5 shadow-sm sm:p-6 dark:border-[#2c4a45] dark:bg-[#143330]"><div><h3 className="text-sm font-bold">Personal Information</h3><p className="mt-1 text-[10px] text-[#85819b] dark:text-[#acc2bb]">Update your personal details and contact address.</p></div><div className="mt-5 grid gap-4 sm:grid-cols-2"><FieldLabel label="Full Name"><input value={form.name} onChange={(event) => handleChange("name", event.target.value)} maxLength={100} className={inputClass()} placeholder="Enter your full name" /></FieldLabel><FieldLabel label="Phone Number (optional)"><input value={form.phone} onChange={(event) => handleChange("phone", event.target.value)} maxLength={30} className={inputClass()} placeholder="e.g. 01XXXXXXXXX" /></FieldLabel><FieldLabel label="Area"><input value={form.area} onChange={(event) => handleChange("area", event.target.value)} maxLength={120} className={inputClass()} placeholder="e.g. Mirpur, Dhaka" /></FieldLabel><FieldLabel label="Email Address"><span className="relative block"><input value={profile.email} readOnly className={`${inputClass(true)} pr-9`} /><LockKeyhole size={14} className="absolute right-3 top-3 text-[#85819b]" /></span><span className="mt-1.5 block text-[9px] text-[#85819b] dark:text-[#acc2bb]">Email cannot be changed</span></FieldLabel><FieldLabel label="Role"><span className="relative block"><input value={roleLabel(profile.role)} readOnly className={`${inputClass(true)} pr-9`} /><LockKeyhole size={14} className="absolute right-3 top-3 text-[#85819b]" /></span><span className="mt-1.5 block text-[9px] text-[#85819b] dark:text-[#acc2bb]">Role is managed by the platform</span></FieldLabel><label className="block sm:col-span-2"><span className="mb-1.5 flex items-center justify-between text-[10px] font-bold text-[#4b4969] dark:text-[#d8d3ff]"><span>Bio</span><span className="font-normal text-[#85819b]">{form.bio.length} / 300</span></span><textarea value={form.bio} onChange={(event) => handleChange("bio", event.target.value)} maxLength={300} rows={4} className="w-full resize-y rounded-lg border border-[#ded9ee] bg-[#f8f7fd] px-3 py-2.5 text-xs text-[#302e4b] outline-none transition placeholder:text-[#9893ae] focus:border-[#7868db] focus:ring-2 focus:ring-[#7868db]/15 dark:border-[#38514b] dark:bg-[#14302d] dark:text-[#f3f0ff] dark:placeholder:text-[#91a9a2] dark:focus:border-[#a69cf2]" placeholder="Describe a little about yourself" /></label></div><div className="mt-6 border-t border-[#ebe8f4] pt-4 dark:border-[#2c4a45]"><div className="min-h-6">{error && <p role="alert" className="text-[11px] font-semibold text-[#a44747]">{error}</p>}{success && <p role="status" className="text-[11px] font-semibold text-[#357a6a]">{success}</p>}</div><div className="flex flex-col-reverse justify-end gap-2 sm:flex-row"><button type="button" onClick={handleCancel} disabled={isSaving} className="rounded-lg border border-[#ded9ee] bg-[#f8f7fd] px-5 py-2.5 text-xs font-bold text-[#4b4969] transition hover:bg-[#efedff] disabled:opacity-50 dark:border-[#38514b] dark:bg-[#193330] dark:text-[#d8d3ff]">Cancel</button><button type="submit" disabled={isSaving || isUploading || hasPendingUpload} className="rounded-lg bg-[#6656cf] px-5 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-[#5748b9] disabled:cursor-not-allowed disabled:opacity-60">{isSaving ? "Saving..." : isUploading ? "Uploading..." : hasPendingUpload ? "Upload photo first" : "Save Changes"}</button></div></div></form>
            </div>
          </>}
        </section>
      </div>
    </div>
  </main>;
}
