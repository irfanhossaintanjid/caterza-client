"use client";

import { CalendarDays, CheckCircle2, ChefHat, ChevronRight, Menu, Moon, ShieldCheck, Sun, UsersRound, X } from "lucide-react/dist/cjs/lucide-react.js";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { type FormEvent, useEffect, useMemo, useState } from "react";
import BrandLogo from "@/components/shared/brand-logo";
import { DashboardAccount, DashboardBackToHome } from "@/components/dashboard/dashboard-account";
import { useAuthSession } from "@/lib/auth-session";
import { type CatalogPackage, fetchPackageById } from "@/lib/catalog-api";
import { createCustomerBooking } from "@/lib/customer-bookings-api";
import { getUserFacingError, showError, showSuccess, showWarning } from "@/lib/notifications/toast";

const ArrowLeft = ChevronRight;

const fallbackImage = "https://images.unsplash.com/photo-1555244162-803834f70033?auto=format&fit=crop&w=1200&q=85";

function todayValue() {
  return new Date().toISOString().slice(0, 10);
}

function makeIdempotencyKey() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") return crypto.randomUUID();
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function getName(name?: string | null, email?: string | null) {
  return name?.trim() || email?.split("@")[0] || "Customer";
}

export default function CustomerBookingCreate() {
  const router = useRouter();
  const { user, isLoading: isSessionLoading, signOut } = useAuthSession();
  const [dark, setDark] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [packageId, setPackageId] = useState("");
  const [packageItem, setPackageItem] = useState<CatalogPackage | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [guestCount, setGuestCount] = useState("");

  useEffect(() => {
    const requestedPackageId = new URLSearchParams(window.location.search).get("packageId")?.trim() || "";
    Promise.resolve().then(() => {
      setPackageId(requestedPackageId);
      if (!requestedPackageId) setIsLoading(false);
    });
  }, []);

  useEffect(() => {
    if (!packageId) {
      return;
    }

    let active = true;
    fetchPackageById(packageId)
      .then((loadedPackage) => {
        if (!active) return;
        setPackageItem(loadedPackage);
        setGuestCount(String(loadedPackage.minGuests || 1));
      })
      .catch((requestError: unknown) => {
        if (active) {
          const message = getUserFacingError(requestError, "Unable to load the selected package.");
          setError(message);
          showError(message);
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => { active = false; };
  }, [packageId]);

  useEffect(() => {
    if (!isSessionLoading && !user) {
      const destination = `${window.location.pathname}${window.location.search}`;
      router.replace(`/login?callbackUrl=${encodeURIComponent(destination)}`);
    }
  }, [isSessionLoading, router, user]);

  const estimatedTotal = useMemo(() => {
    const guests = Number(guestCount);
    return packageItem && Number.isInteger(guests) && guests > 0 ? packageItem.pricePerPerson * guests : 0;
  }, [guestCount, packageItem]);

  async function handleSignOut() {
    await signOut();
    router.push("/");
    router.refresh();
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!packageItem || isSubmitting) return;
    setError("");
    setSuccess("");
    const formData = new FormData(event.currentTarget);
    const guests = Number(formData.get("guestCount"));
    if (!Number.isInteger(guests) || guests < (packageItem.minGuests || 1)) {
      const message = `This package requires at least ${packageItem.minGuests || 1} guests.`;
      setError(message);
      showWarning(message);
      return;
    }

    setIsSubmitting(true);
    try {
      const booking = await createCustomerBooking({
        packageId,
        eventType: String(formData.get("eventType") || ""),
        eventDate: String(formData.get("eventDate") || ""),
        eventLocation: String(formData.get("eventLocation") || ""),
        guestCount: guests,
        specialRequirements: String(formData.get("specialRequirements") || ""),
      }, makeIdempotencyKey());
      setSuccess("Booking request submitted. Redirecting to your booking details...");
      showSuccess("Booking request submitted successfully.");
      router.push(`/dashboard/customer/bookings/${booking._id}`);
      router.refresh();
    } catch (submitError) {
      const message = getUserFacingError(submitError, "Unable to submit your booking request.");
      setError(message);
      showError(message);
    } finally {
      setIsSubmitting(false);
    }
  }

  const displayName = getName(user?.name, user?.email);

  return <main className={`caterza-dashboard ${dark ? "dark min-h-screen bg-[#102625] text-[#eaf5f0]" : "min-h-screen bg-[#f2f8f7] text-[#193936]"}`}>
    <div className="flex min-h-screen">
      {mobileOpen && <button type="button" aria-label="Close dashboard menu" onClick={() => setMobileOpen(false)} className="fixed inset-0 z-30 bg-[#062f2b]/40 lg:hidden" />}
      <aside className={`fixed inset-y-0 left-0 z-40 flex w-64 shrink-0 flex-col border-r border-[#dce8e3] bg-white px-4 py-5 transition-transform dark:border-[#285951] dark:bg-[#103b37] lg:static lg:translate-x-0 ${mobileOpen ? "translate-x-0" : "-translate-x-full"}`}>
        <div className="flex items-center justify-between px-2"><BrandLogo dark={dark} priority /><button type="button" onClick={() => setMobileOpen(false)} aria-label="Close menu" className="lg:hidden"><X size={18} /></button></div>
        <nav className="mt-8 space-y-1 text-[11px] font-semibold" aria-label="Customer dashboard navigation">
          <Link href="/dashboard/customer" className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-[#526d67] hover:bg-[#eaf8f3] dark:text-[#afd0c6] dark:hover:bg-[#164c46]"><ShieldCheck size={14} /> Dashboard</Link>
          <Link href="/dashboard/customer/packages" className="flex items-center gap-3 rounded-lg bg-[#145b59] px-3 py-2.5 text-white"><ChefHat size={14} /> Explore Packages</Link>
          <Link href="/dashboard/customer/bookings" className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-[#526d67] hover:bg-[#eaf8f3] dark:text-[#afd0c6] dark:hover:bg-[#164c46]"><CalendarDays size={14} /> My Bookings</Link>
          <Link href="/dashboard/customer/payments" className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-[#526d67] hover:bg-[#eaf8f3] dark:text-[#afd0c6] dark:hover:bg-[#164c46]"><UsersRound size={14} /> Payment History</Link>
          <Link href="/dashboard/customer/reviews" className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-[#526d67] hover:bg-[#eaf8f3] dark:text-[#afd0c6] dark:hover:bg-[#164c46]"><CheckCircle2 size={14} /> My Reviews</Link>
        </nav>
        <div className="mt-auto space-y-1"><DashboardBackToHome dark={dark} /><button type="button" onClick={handleSignOut} className="flex items-center gap-3 px-3 py-2.5 text-left text-[11px] font-semibold text-[#b14f4f]">Logout</button></div>
      </aside>
      <div className="min-w-0 flex-1">
        <header className="border-b border-[#dce8e3] bg-white/90 px-5 py-3 dark:border-[#285951] dark:bg-[#092f2c]/90 lg:px-8"><div className="flex items-center gap-3"><button type="button" onClick={() => setMobileOpen(true)} aria-label="Open dashboard menu" className="lg:hidden"><Menu size={20} /></button><div><h1 className="text-base font-bold">Create Booking</h1><p className="text-[10px] text-[#78918c] dark:text-[#afd0c6]">Welcome back, {displayName}</p></div><div className="ml-auto flex items-center gap-2"><button type="button" onClick={() => setDark(!dark)} aria-label="Toggle color theme" className="grid size-8 place-items-center rounded-lg border border-[#d7ebe5] text-[#0d766a]">{dark ? <Sun size={14} /> : <Moon size={14} />}</button><DashboardAccount name={user?.name} email={user?.email} image={user?.image} role={user?.role} dark={dark} /></div></div></header>
        <section className="mx-auto max-w-5xl px-5 py-6 lg:px-8 lg:py-8"><Link href="/dashboard/customer/packages" className="inline-flex items-center gap-2 text-[10px] font-semibold text-[#0b766a]"><ArrowLeft size={13} /> Back to packages</Link>
          {isLoading && <div className="mt-4 rounded-xl border border-[#dce8e3] bg-white p-12 text-center dark:border-[#285951] dark:bg-[#103b37]">Loading package details...</div>}
          {!packageId && <div className="mt-4 rounded-xl border border-[#efc7c7] bg-white p-8 text-center text-sm font-semibold text-[#a44747] dark:bg-[#103b37]">Choose a catering package before creating a booking.</div>}
          {error && !isLoading && packageId && !packageItem && <div className="mt-4 rounded-xl border border-[#efc7c7] bg-white p-8 text-center text-sm font-semibold text-[#a44747] dark:bg-[#103b37]">{error}</div>}
          {packageItem && !isLoading && <div className="mt-4 grid gap-4 lg:grid-cols-[.85fr_1.15fr]"><section className="rounded-xl border border-[#dce8e3] bg-white p-4 shadow-sm dark:border-[#285951] dark:bg-[#103b37]"><div className="h-48 rounded-lg bg-cover bg-center" style={{ backgroundImage: `url(${packageItem.image || fallbackImage})` }} /><span className="mt-4 inline-block rounded-full bg-[#e5f7f0] px-2 py-1 text-[9px] font-bold text-[#178371] dark:bg-[#19584f] dark:text-[#b6efdc]">{packageItem.category}</span><h2 className="mt-3 text-xl font-bold">{packageItem.name}</h2><p className="mt-2 text-xs leading-5 text-[#78918c] dark:text-[#afd0c6]">{packageItem.description}</p><div className="mt-4 grid grid-cols-2 gap-2"><div className="rounded-lg bg-[#f0f8f5] p-3 dark:bg-[#0d3935]"><p className="text-[9px] text-[#78918c]">Price per person</p><p className="mt-1 font-bold text-[#0d766a]">৳{packageItem.pricePerPerson.toLocaleString()}</p></div><div className="rounded-lg bg-[#f0f8f5] p-3 dark:bg-[#0d3935]"><p className="text-[9px] text-[#78918c]">Minimum guests</p><p className="mt-1 font-bold text-[#0d766a]">{packageItem.minGuests ?? "—"}</p></div></div><h3 className="mt-5 text-xs font-bold">Included menu items</h3><ul className="mt-2 space-y-1 text-[10px] text-[#78918c] dark:text-[#afd0c6]">{packageItem.menuItems.map((item) => <li key={item._id || item.name}>• {item.name}{item.category ? ` (${item.category})` : ""}</li>)}</ul></section>
            <section className="rounded-xl border border-[#dce8e3] bg-white p-4 shadow-sm dark:border-[#285951] dark:bg-[#103b37]"><h2 className="text-lg font-bold">Event information</h2><p className="mt-1 text-[10px] text-[#78918c] dark:text-[#afd0c6]">Submit a request. The catering manager will review it before confirmation.</p><form onSubmit={handleSubmit} className="mt-5 space-y-4"><label className="block text-[10px] font-bold">Event type<input name="eventType" required maxLength={120} placeholder="Wedding, birthday, corporate event" className="mt-1.5 h-10 w-full rounded-lg border border-[#dcebe7] bg-[#f8fcfb] px-3 text-xs font-normal outline-none focus:border-[#72cbb0] dark:border-[#285951] dark:bg-[#0d3935]" /></label><div className="grid gap-4 sm:grid-cols-2"><label className="block text-[10px] font-bold">Event date<input name="eventDate" type="date" min={todayValue()} required className="mt-1.5 h-10 w-full rounded-lg border border-[#dcebe7] bg-[#f8fcfb] px-3 text-xs font-normal outline-none focus:border-[#72cbb0] dark:border-[#285951] dark:bg-[#0d3935]" /></label><label className="block text-[10px] font-bold">Number of guests<input name="guestCount" type="number" min={packageItem.minGuests || 1} step="1" required value={guestCount} onChange={(event) => setGuestCount(event.target.value)} className="mt-1.5 h-10 w-full rounded-lg border border-[#dcebe7] bg-[#f8fcfb] px-3 text-xs font-normal outline-none focus:border-[#72cbb0] dark:border-[#285951] dark:bg-[#0d3935]" /></label></div><label className="block text-[10px] font-bold">Event location<input name="eventLocation" required maxLength={300} placeholder="Venue name and address" className="mt-1.5 h-10 w-full rounded-lg border border-[#dcebe7] bg-[#f8fcfb] px-3 text-xs font-normal outline-none focus:border-[#72cbb0] dark:border-[#285951] dark:bg-[#0d3935]" /></label><label className="block text-[10px] font-bold">Special requirements / instructions<textarea name="specialRequirements" maxLength={2000} rows={5} placeholder="Dietary requirements, serving schedule, venue setup..." className="mt-1.5 w-full rounded-lg border border-[#dcebe7] bg-[#f8fcfb] px-3 py-2 text-xs font-normal outline-none focus:border-[#72cbb0] dark:border-[#285951] dark:bg-[#0d3935]" /></label><div className="rounded-lg bg-[#f0f8f5] px-3 py-2.5 text-[10px] dark:bg-[#0d3935]">Estimated total: <strong className="text-[#0d766a]">৳{estimatedTotal.toLocaleString()}</strong><span className="ml-2 text-[#78918c]">Final amount is calculated by the server.</span></div>{error && <p role="alert" className="rounded-lg border border-[#efc7c7] bg-[#fff5f5] px-3 py-2 text-[10px] font-semibold text-[#a44747]">{error}</p>}{success && <p role="status" className="rounded-lg border border-[#b9e6d7] bg-[#e9faf3] px-3 py-2 text-[10px] font-semibold text-[#267267]">{success}</p>}<button type="submit" disabled={isSubmitting || isSessionLoading || !user} className="w-full rounded-lg bg-[#145b59] px-4 py-3 text-xs font-bold text-white disabled:cursor-not-allowed disabled:opacity-60">{isSubmitting ? "Submitting request..." : "Submit booking request"}</button></form></section></div>}
        </section>
      </div>
    </div>
  </main>;
}
