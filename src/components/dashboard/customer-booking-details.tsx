"use client";

/* Menu item images are saved runtime URLs and are intentionally rendered without Next image optimization. */
/* eslint-disable @next/next/no-img-element */

import { CalendarDays, CheckCircle2, ChefHat, ChevronRight, Download, Menu, Moon, ShieldCheck, Sun, UsersRound, WalletCards, X } from "lucide-react/dist/cjs/lucide-react.js";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import BrandLogo from "@/components/shared/brand-logo";
import { DashboardAccount, DashboardBackToHome } from "@/components/dashboard/dashboard-account";
import { useAuthSession } from "@/lib/auth-session";
import { fetchCustomerBooking, type CustomerBookingDetails as BookingDetails } from "@/lib/customer-bookings-api";
import { initializeCustomerPayment } from "@/lib/customer-payments-api";
import { dismissToast, getUserFacingError, showError, showInfo, showLoading, showSuccess } from "@/lib/notifications/toast";
import { API_BASE_URL, authenticatedFetch, readApiError } from "@/lib/authenticated-api";

const statusOptions = [
  "confirmed",
  "preparation",
  "in_progress",
  "completed_unpaid",
  "completed_paid",
  "pending",
  "rejected",
  "cancelled",
];

function getDisplayName(name?: string | null, email?: string | null) {
  const trimmedName = name?.trim();
  if (trimmedName) return trimmedName;
  return email?.split("@")[0]?.trim() || "Customer";
}

function formatMoney(amount: number) {
  return `৳${amount.toLocaleString("en-BD", { maximumFractionDigits: 0 })}`;
}

function formatDate(value: string | null) {
  if (!value) return "Not specified";
  const parsedDate = new Date(value);
  return Number.isNaN(parsedDate.getTime()) ? value : parsedDate.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

function formatDateTime(value: string | null) {
  if (!value) return "Not specified";
  const parsedDate = new Date(value);
  return Number.isNaN(parsedDate.getTime()) ? value : parsedDate.toLocaleString("en-US", { month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit" });
}

function statusLabel(status: string) {
  return status.replace("_unpaid", " (Unpaid)").replace("_paid", " (Paid)").replaceAll("_", " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function statusClass(status: string) {
  if (["confirmed", "completed", "paid"].includes(status)) return "border-[#b9e6d7] bg-[#e9faf3] text-[#267267] dark:border-[#2d665c] dark:bg-[#164c46] dark:text-[#9de5cc]";
  if (["pending", "preparation", "in_progress"].includes(status)) return "border-[#f0dfb9] bg-[#fff8e9] text-[#a4772b] dark:border-[#755b2b] dark:bg-[#493c20] dark:text-[#f2ce7d]";
  if (["rejected", "cancelled", "failed"].includes(status)) return "border-[#efc7c7] bg-[#fff3f3] text-[#a44747] dark:border-[#754646] dark:bg-[#3d2424] dark:text-[#f2a9a9]";
  return "border-[#dcebe7] bg-[#f5fbf9] text-[#708c87] dark:border-[#31544b] dark:bg-[#16433f] dark:text-[#b8d0c7]";
}

function isAwaitingPayment(bookingStatus: string, paymentStatus: string) {
  return bookingStatus === "completed" && ["unpaid", "pending", "failed"].includes(paymentStatus);
}

function paymentBadgeLabel(bookingStatus: string, paymentStatus: string) {
  return isAwaitingPayment(bookingStatus, paymentStatus) ? "Awaiting Payment" : statusLabel(paymentStatus);
}

function paymentBadgeClass(bookingStatus: string, paymentStatus: string) {
  if (isAwaitingPayment(bookingStatus, paymentStatus)) {
    return "border-[#f0dfb9] bg-[#fff8e9] text-[#a4772b] dark:border-[#755b2b] dark:bg-[#493c20] dark:text-[#f2ce7d]";
  }
  return statusClass(paymentStatus);
}

function AccountAvatar({ image, name }: { image?: string | null; name: string }) {
  return <span className="grid size-9 shrink-0 place-items-center overflow-hidden rounded-full border border-[#b9ddd3] bg-[#dff5ed] text-[#0d7165] dark:border-[#39766c] dark:bg-[#1b574f] dark:text-[#9de5cc]">
    {image ? (
      // Authenticated profile image URLs are returned by the backend upload flow.
      <img src={image} alt={`${name} profile`} className="size-full object-cover" />
    ) : <UsersRound size={16} />}
  </span>;
}

function ProgressTracker({ status }: { status: string }) {
  const [bookingStatus, paymentStatus, bookingId] = status.split("|");
  const [isPaying, setIsPaying] = useState(false);
  const [paymentError, setPaymentError] = useState("");
  const canPay = bookingStatus === "completed" && ["unpaid", "pending", "failed"].includes(paymentStatus) && Boolean(bookingId);

  async function handlePay() {
    if (!bookingId || isPaying) return;
    setIsPaying(true);
    setPaymentError("");
    const loadingToast = showLoading("Preparing secure Stripe checkout...");
    try {
      const response = await initializeCustomerPayment(bookingId);
      dismissToast(loadingToast);
      if (!response.data?.checkoutUrl) {
        throw new Error("Stripe checkout URL was not returned. Please try again.");
      }
      showInfo("Redirecting to secure Stripe checkout...");
      window.location.assign(response.data.checkoutUrl);
    } catch (requestError: unknown) {
      dismissToast(loadingToast);
      const message = getUserFacingError(requestError, "Unable to start payment.");
      setPaymentError(message);
      showError(message);
    } finally {
      setIsPaying(false);
    }
  }

  if (bookingStatus === "pending") return <section className="rounded-xl border border-[#dce8e3] bg-white p-4 shadow-sm dark:border-[#285951] dark:bg-[#103b37]"><h2 className="text-sm font-bold">Booking Progress</h2><div className="mt-4 rounded-lg bg-[#fff8e9] px-4 py-4 text-center dark:bg-[#493c20]"><p className="text-sm font-bold text-[#a4772b]">Pending</p><p className="mt-1 text-[10px] text-[#a4772b]">Awaiting manager approval</p></div></section>;
  if (["rejected", "cancelled"].includes(bookingStatus)) return <section className="rounded-xl border border-[#dce8e3] bg-white p-4 shadow-sm dark:border-[#285951] dark:bg-[#103b37]"><h2 className="text-sm font-bold">Booking Progress</h2><div className="mt-4 rounded-lg bg-[#fff3f3] px-4 py-4 text-center dark:bg-[#3d2424]"><p className="text-sm font-bold text-[#a44747]">{statusLabel(bookingStatus)}</p><p className="mt-1 text-[10px] text-[#a44747]">This booking is in a terminal state.</p></div></section>;
  const steps = [
    ["confirmed", "Confirmed", "Partner accepted booking"],
    ["preparation", "Preparation", "Ingredients & menu prep"],
    ["in_progress", "In progress", "On-site catering service"],
    ["completed", "Completed", "Event service concluded"],
  ] as const;
  const currentIndex = bookingStatus === "completed" ? 3 : steps.findIndex(([step]) => step === bookingStatus);
  const normalizedIndex = currentIndex < 0 ? -1 : currentIndex;

  return <section className="rounded-xl border border-[#dce8e3] bg-white p-4 shadow-sm dark:border-[#285951] dark:bg-[#103b37]"><div className="flex items-start justify-between gap-3"><div><h2 className="text-sm font-bold">Event Progress Tracker</h2><p className="mt-1 text-[10px] text-[#78918c] dark:text-[#afd0c6]">Real-time preparation and service milestones for your event.</p></div><span className="text-[9px] text-[#8aa39d]">Updated after each milestone</span></div><div className="mt-6 grid grid-cols-4 gap-2 sm:gap-4">{steps.map(([step, label, description], index) => { const active = index <= normalizedIndex; return <div key={step} className="relative min-w-0"><div className="flex items-center"><span className={`grid size-7 shrink-0 place-items-center rounded-full border text-[10px] font-bold ${active ? "border-[#0d766a] bg-[#0d766a] text-white" : "border-[#cfe5de] bg-[#f5fbf9] text-[#8aa39d] dark:border-[#376b62] dark:bg-[#16443f]"}`}>{active ? <CheckCircle2 size={13} /> : <CalendarDays size={12} />}</span>{index < steps.length - 1 && <span className={`ml-1 h-px flex-1 ${index < normalizedIndex ? "bg-[#0d766a]" : "bg-[#dce8e3] dark:bg-[#376b62]"}`} />}</div><p className={`mt-2 text-[9px] font-bold ${active ? "text-[#0d766a] dark:text-[#9de5cc]" : "text-[#78918c] dark:text-[#afd0c6]"}`}>{label}</p><p className="mt-1 text-[8px] leading-4 text-[#8aa39d]">{active ? description : "Pending"}</p></div>; })}</div>{canPay && <div className="mt-5 border-t border-[#edf3f1] pt-4 dark:border-[#285951]"><button type="button" onClick={() => void handlePay()} disabled={isPaying} className="rounded-lg bg-[#145b59] px-4 py-2.5 text-[10px] font-bold text-white disabled:opacity-60">{isPaying ? "Starting payment..." : paymentStatus === "pending" ? "Continue payment" : "Pay now"}</button>{paymentError && <p role="alert" className="mt-2 rounded-lg border border-[#efc7c7] bg-[#fff5f5] px-3 py-2 text-[9px] font-semibold text-[#a44747] dark:bg-[#3d2424]">{paymentError}</p>}</div>}</section>;
}

function InfoItem({ label, value }: { label: string; value: string | number }) {
  return <div className="rounded-lg bg-[#f0f8f5] px-3 py-2.5 dark:bg-[#0d3935]"><p className="text-[8px] font-bold uppercase tracking-[.08em] text-[#78918c] dark:text-[#a9c9c0]">{label}</p><p className="mt-1 text-[10px] font-semibold text-[#173f3a] dark:text-white">{value}</p></div>;
}

async function downloadInvoice(bookingId: string, bookingNumber: string) {
  try {
    const response = await authenticatedFetch(`${API_BASE_URL}/api/customer/bookings/${encodeURIComponent(bookingId)}/invoice`, {
      credentials: "include",
    });
    if (!response.ok) {
      throw new Error(await readApiError(response, "Unable to download this invoice."));
    }
    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `Caterza-Invoice-${bookingNumber.replace(/[^A-Za-z0-9_-]/g, "") || bookingId}.pdf`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
    showSuccess("Booking invoice downloaded.");
  } catch (requestError) {
    showError(requestError instanceof Error ? requestError.message : "Unable to download this invoice.");
  }
}

export default function CustomerBookingDetails({ id }: { id: string }) {
  const router = useRouter();
  const { user: authUser, signOut } = useAuthSession();
  const [dark, setDark] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [booking, setBooking] = useState<BookingDetails | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    fetchCustomerBooking(id)
      .then((loadedBooking) => {
        if (!active) return;
        setBooking(loadedBooking);
      })
      .catch((requestError: unknown) => {
        if (!active) return;
        const message = getUserFacingError(requestError, "Unable to load this booking.");
        setError(message);
        showError(message);
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id]);

  async function handleSignOut() {
    await signOut();
    router.push("/");
    router.refresh();
  }


  const displayName = getDisplayName(authUser?.name, authUser?.email);
  const progressStatus = booking ? `${booking.bookingStatus}|${booking.paymentStatus}|${booking._id}` : "pending";

  return <main className={`caterza-dashboard ${dark ? "dark min-h-screen bg-[#102625] text-[#eaf5f0]" : "min-h-screen bg-[#f2f8f7] text-[#193936]"}`}>
    <div className="flex min-h-screen">
      {mobileOpen && <button type="button" aria-label="Close dashboard menu" onClick={() => setMobileOpen(false)} className="fixed inset-0 z-30 bg-[#062f2b]/40 lg:hidden" />}
      <aside className={`fixed inset-y-0 left-0 z-40 flex w-64 shrink-0 flex-col border-r border-[#dce8e3] bg-white px-4 py-5 transition-transform dark:border-[#285951] dark:bg-[#103b37] lg:static lg:translate-x-0 ${mobileOpen ? "translate-x-0" : "-translate-x-full"}`}>
        <div className="flex items-center justify-between px-2"><BrandLogo dark={dark} priority /><button type="button" onClick={() => setMobileOpen(false)} aria-label="Close dashboard menu" className="rounded-lg p-1.5 text-[#6f9189] lg:hidden"><X size={18} /></button></div>
        <nav className="mt-8 space-y-1 text-[11px] font-semibold" aria-label="Dashboard navigation">
          <Link href="/dashboard" onClick={() => setMobileOpen(false)} className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-[#526d67] transition hover:bg-[#eaf8f3] hover:text-[#0d766a] dark:text-[#afd0c6] dark:hover:bg-[#164c46] dark:hover:text-[#a9ead5]"><ShieldCheck size={14} /> Dashboard <ChevronRight className="ml-auto" size={13} /></Link>
          <Link href="/dashboard/packages" onClick={() => setMobileOpen(false)} className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-[#526d67] transition hover:bg-[#eaf8f3] hover:text-[#0d766a] dark:text-[#afd0c6] dark:hover:bg-[#164c46] dark:hover:text-[#a9ead5]"><ChefHat size={14} /> Explore Packages <ChevronRight className="ml-auto" size={13} /></Link>
          <span className="flex items-center gap-3 rounded-lg bg-[#145b59] px-3 py-2.5 text-white"><CalendarDays size={14} /> My Bookings</span>
          <Link href="/dashboard/payments" onClick={() => setMobileOpen(false)} className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-[#526d67] transition hover:bg-[#eaf8f3] hover:text-[#0d766a] dark:text-[#afd0c6] dark:hover:bg-[#164c46] dark:hover:text-[#a9ead5]"><WalletCards size={14} /> Payment History <ChevronRight className="ml-auto" size={13} /></Link>
          <Link href="/dashboard/profile" onClick={() => setMobileOpen(false)} className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-[#526d67] transition hover:bg-[#eaf8f3] hover:text-[#0d766a] dark:text-[#afd0c6] dark:hover:bg-[#164c46] dark:hover:text-[#a9ead5]"><UsersRound size={14} /> My Profile <ChevronRight className="ml-auto" size={13} /></Link>
        </nav>
        <div className="mt-auto space-y-1"><DashboardBackToHome dark={dark} /><button type="button" onClick={handleSignOut} className="flex items-center gap-3 px-3 py-2.5 text-[11px] font-semibold text-[#b14f4f] transition hover:text-[#8e3030]"><ChevronRight className="rotate-180" size={14} /> Logout</button></div>
      </aside>

      <div className="min-w-0 flex-1">
<header className="relative z-20 border-b border-[#dce8e3] bg-white/90 px-5 py-3 backdrop-blur dark:border-[#285951] dark:bg-[#092f2c]/90 lg:px-8"><div className="flex items-center justify-between gap-4"><button type="button" onClick={() => setMobileOpen(true)} aria-label="Open dashboard menu" className="rounded-lg p-2 text-[#0d766a] lg:hidden"><Menu size={20} /></button><div className="min-w-0"><h1 className="truncate text-base font-bold tracking-[-.02em] sm:text-lg">Booking Details</h1><p className="truncate text-[10px] text-[#78918c] dark:text-[#afd0c6]">Welcome back, {displayName}!</p></div><div className="ml-auto flex items-center gap-2"><button type="button" onClick={() => setDark(!dark)} aria-label="Toggle color theme" className="grid size-8 place-items-center rounded-lg border border-[#d7ebe5] text-[#0d766a] dark:border-[#2d625b] dark:text-[#a9ead5]">{dark ? <Sun size={14} /> : <Moon size={14} />}</button><DashboardAccount name={authUser?.name} email={authUser?.email} image={authUser?.image} role={authUser?.role} dark={dark} /></div></div></header>

        <section className="px-5 py-5 lg:px-8 lg:py-6"><Link href="/dashboard/bookings" className="inline-flex items-center gap-2 text-[10px] font-semibold text-[#0b766a]"><ChevronRight className="rotate-180" size={13} /> Back to My Bookings</Link><div className="mt-4 flex gap-2 overflow-x-auto pb-1">{statusOptions.map((status) => { const selected = booking && (status === booking.bookingStatus || (status === "completed_paid" && booking.bookingStatus === "completed" && booking.paymentStatus === "paid") || (status === "completed_unpaid" && booking.bookingStatus === "completed" && booking.paymentStatus !== "paid")); return <span key={status} className={`shrink-0 rounded-full border px-3 py-1.5 text-[8px] font-bold ${selected ? statusClass(booking?.paymentStatus === "paid" && status === "completed_paid" ? "paid" : booking?.bookingStatus || status) : "border-[#dce8e3] bg-white text-[#78918c] dark:border-[#285951] dark:bg-[#103b37] dark:text-[#afd0c6]"}`}>{statusLabel(status)}</span>; })}</div>{isLoading && <div className="mt-4 rounded-2xl border border-[#dce8e3] bg-white px-6 py-20 text-center dark:border-[#285951] dark:bg-[#103b37]"><p className="text-sm font-semibold">Loading booking details...</p></div>}{error && !isLoading && <div className="mt-4 rounded-2xl border border-dashed border-[#e4b8b8] bg-white px-6 py-20 text-center dark:bg-[#103b37]"><p className="text-sm font-bold text-[#a44747]">{error}</p><Link href="/dashboard/bookings" className="mt-4 inline-flex text-xs font-semibold text-[#0b766a]">Back to My Bookings</Link></div>}{booking && !isLoading && !error && <><section className="mt-4 rounded-xl border border-[#dce8e3] bg-white p-4 shadow-sm dark:border-[#285951] dark:bg-[#103b37]"><div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center"><div><div className="flex flex-wrap items-center gap-2"><h2 className="text-xl font-bold tracking-[-.03em]">Booking Details</h2><span className={`rounded-full border px-2 py-1 text-[8px] font-bold ${statusClass(booking.bookingStatus)}`}>{statusLabel(booking.bookingStatus)}</span>{isAwaitingPayment(booking.bookingStatus, booking.paymentStatus) && <span className={`rounded-full border px-2 py-1 text-[8px] font-bold ${paymentBadgeClass(booking.bookingStatus, booking.paymentStatus)}`}>Awaiting Payment</span>}</div><p className="mt-2 text-[9px] text-[#78918c] dark:text-[#afd0c6]">#{booking.bookingNumber} <span className="mx-1">•</span> Booked on {formatDate(booking.createdAt)}</p></div><button type="button" disabled title="Event tracking will be available when the tracking flow is implemented." className="inline-flex items-center justify-center gap-2 self-start rounded-lg bg-[#145b59] px-4 py-2.5 text-[10px] font-bold text-white opacity-70 sm:self-auto"><ShieldCheck size={13} /> Track progress</button></div></section><div className="mt-4"><ProgressTracker status={progressStatus} /></div><div className="mt-4 grid gap-4 xl:grid-cols-[1.6fr_.8fr]"><div className="space-y-4"><section className="rounded-xl border border-[#dce8e3] bg-white p-4 shadow-sm dark:border-[#285951] dark:bg-[#103b37]"><div className="flex items-center justify-between gap-3"><h2 className="text-sm font-bold">Catering Package Information</h2><span className="rounded-full bg-[#e8f7f1] px-2 py-1 text-[8px] font-bold text-[#0d766a] dark:bg-[#1d665c] dark:text-[#9de5cc]">{booking.category}</span></div><div className="mt-4 grid gap-4 sm:grid-cols-[145px_1fr]"><div role="img" aria-label={booking.packageName} className="aspect-[4/3] rounded-lg bg-cover bg-center" style={{ backgroundImage: `url(${booking.packageImage || "https://images.unsplash.com/photo-1555244162-803834f70033?auto=format&fit=crop&w=800&q=85"})` }} /><div><h3 className="text-base font-bold">{booking.packageName}</h3><p className="mt-1 text-[10px] text-[#0d766a]">{formatMoney(booking.pricePerPerson)} / person</p><p className="mt-2 text-[10px] leading-5 text-[#78918c] dark:text-[#afd0c6]">{booking.description || "No package description was saved with this booking."}</p></div></div><div className="mt-4 border-t border-[#edf3f1] pt-4 dark:border-[#285951]"><h3 className="text-[10px] font-bold">Included Menu Items</h3>{booking.menuItems.length ? <div className="mt-3 grid gap-2 sm:grid-cols-2">{booking.menuItems.map((item) => <div key={item._id || item.name} className="flex items-start gap-2.5 rounded-lg bg-[#f0f8f5] px-3 py-2.5 dark:bg-[#0d3935]">{item.image && <img src={item.image} alt={item.name} className="size-10 shrink-0 rounded-md border border-[#dce8e3] object-cover dark:border-[#285951]" />}<div><p className="text-[10px] font-bold">{item.name}</p><p className="mt-1 text-[8px] text-[#78918c] dark:text-[#afd0c6]">{item.category || "Menu item"}</p></div></div>)}</div> : <p className="mt-2 text-[10px] text-[#78918c]">No menu items were saved in the package snapshot.</p>}</div></section><section className="rounded-xl border border-[#dce8e3] bg-white p-4 shadow-sm dark:border-[#285951] dark:bg-[#103b37]"><h2 className="text-sm font-bold">Event Information</h2><div className="mt-4 grid gap-2 sm:grid-cols-2"><InfoItem label="Event type" value={booking.eventType} /><InfoItem label="Event date" value={formatDate(booking.eventDate)} /><InfoItem label="Event location" value={booking.eventLocation} /><InfoItem label="Guest count" value={`${booking.guestCount ?? "—"} guests`} /></div><div className="mt-2 rounded-lg bg-[#f0f8f5] px-3 py-2.5 dark:bg-[#0d3935]"><p className="text-[8px] font-bold uppercase tracking-[.08em] text-[#78918c] dark:text-[#a9c9c0]">Special requirements</p><p className="mt-1 text-[10px] leading-5 text-[#173f3a] dark:text-white">{booking.specialRequirements}</p></div></section></div><aside className="space-y-4"><section className="rounded-xl border border-[#dce8e3] bg-white p-4 shadow-sm dark:border-[#285951] dark:bg-[#103b37]"><div className="flex items-center justify-between"><h2 className="text-sm font-bold">Booking Price Summary</h2><WalletCards size={14} className="text-[#0d766a]" /></div><div className="mt-4 space-y-3 text-[10px]"><div className="flex justify-between gap-3"><span className="text-[#78918c]">Price per person</span><strong>{formatMoney(booking.pricePerPerson)}</strong></div><div className="flex justify-between gap-3"><span className="text-[#78918c]">Number of guests</span><strong>{booking.guestCount ?? "—"}</strong></div><div className="border-t border-[#edf3f1] pt-3 dark:border-[#285951]"><div className="flex justify-between gap-3"><span className="font-bold">Total booking amount</span><strong className="text-base text-[#0d766a] dark:text-[#9de5cc]">{formatMoney(booking.totalAmount)}</strong></div></div><div className="flex items-center justify-between gap-3"><span className="text-[#78918c]">Payment status</span><span className={`rounded-full border px-2 py-1 text-[8px] font-bold ${paymentBadgeClass(booking.bookingStatus, booking.paymentStatus)}`}>{paymentBadgeLabel(booking.bookingStatus, booking.paymentStatus)}</span></div></div><p className="mt-4 rounded-lg bg-[#f0f8f5] px-3 py-2.5 text-[9px] leading-4 text-[#78918c] dark:bg-[#0d3935] dark:text-[#afd0c6]">Total amount is calculated from the saved package price and guest count. It cannot be edited here.</p></section><section className="rounded-xl border border-[#dce8e3] bg-white p-4 shadow-sm dark:border-[#285951] dark:bg-[#103b37]"><h2 className="text-sm font-bold">Catering Manager</h2><div className="mt-4 flex items-center gap-3"><AccountAvatar image={booking.manager.image} name={booking.manager.name} /><div><p className="text-[10px] font-bold">{booking.manager.name}</p><p className="mt-1 text-[9px] text-[#78918c] dark:text-[#afd0c6]">{booking.manager.businessName}</p></div></div><div className="mt-4 space-y-2 text-[9px] text-[#78918c] dark:text-[#afd0c6]"><p>☎ {booking.manager.contactPhone || "Contact number not available"}</p><p>✉ {booking.manager.contactEmail || "Contact email not available"}</p></div></section><section className="rounded-xl border border-[#dce8e3] bg-white p-4 shadow-sm dark:border-[#285951] dark:bg-[#103b37]">        <h2 className="text-sm font-bold">Booking Actions</h2><button type="button" onClick={() => void downloadInvoice(booking._id, booking.bookingNumber)} className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-lg border border-[#b9ddd3] px-4 py-2.5 text-[10px] font-bold text-[#267267] transition hover:bg-[#eaf8f3] dark:border-[#39766c] dark:text-[#9de5cc]"><Download size={13} /> Download Invoice</button><button type="button" disabled title="Event tracking will be available when the tracking flow is implemented." className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#145b59] px-4 py-2.5 text-[10px] font-bold text-white opacity-70"><ShieldCheck size={13} /> Track progress</button><p className="mt-2 text-center text-[9px] text-[#8aa39d]">Last updated: {formatDateTime(booking.updatedAt)}</p></section></aside>        </div></>}
                </section>
              </div>
    </div>
  </main>;
}
