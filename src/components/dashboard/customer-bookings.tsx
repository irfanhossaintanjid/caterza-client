"use client";

import { CalendarDays, CheckCircle2, ChefHat, ChevronDown, ChevronRight, Filter, Heart, Menu, Moon, Search, ShieldCheck, Sun, UsersRound, WalletCards, X } from "lucide-react/dist/cjs/lucide-react.js";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { type FormEvent, type ReactNode, useEffect, useState } from "react";
import BrandLogo from "@/components/shared/brand-logo";
import ConfirmationDialog from "@/components/shared/confirmation-dialog";
import { DashboardAccount, DashboardBackToHome } from "@/components/dashboard/dashboard-account";
import { useAuthSession } from "@/lib/auth-session";
import { cancelCustomerBooking, fetchCustomerBookings, type CustomerBooking, type CustomerBookingStats, type CustomerBookingsPagination, type CustomerBookingsResponse } from "@/lib/customer-bookings-api";
import { initializeCustomerPayment } from "@/lib/customer-payments-api";
import { dismissToast, getUserFacingError, showError, showInfo, showLoading, showSuccess } from "@/lib/notifications/toast";

const pageSize = 8;

const initialPagination: CustomerBookingsPagination = {
  totalBookings: 0,
  currentPage: 1,
  totalPages: 0,
  limit: pageSize,
};

const emptyStats: CustomerBookingStats = {
  totalBookings: 0,
  pendingRequests: 0,
  confirmedBookings: 0,
  completedEvents: 0,
  cancelledBookings: 0,
  totalAmountPaid: 0,
};

function getDisplayName(name?: string | null, email?: string | null) {
  const trimmedName = name?.trim();
  if (trimmedName) return trimmedName;
  return email?.split("@")[0]?.trim() || "Customer";
}

function formatMoney(amount: number) {
  return `৳${amount.toLocaleString("en-BD", { maximumFractionDigits: 0 })}`;
}

function formatEventDate(value: string | null) {
  if (!value) return { date: "Not scheduled", year: "" };
  const parsedDate = new Date(value);
  if (Number.isNaN(parsedDate.getTime())) return { date: value, year: "" };

  return {
    date: parsedDate.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
    year: parsedDate.toLocaleDateString("en-US", { year: "numeric" }),
  };
}

function statusClass(status: string) {
  if (["confirmed", "completed", "paid"].includes(status)) return "border-[#b9e6d7] bg-[#e9faf3] text-[#267267] dark:border-[#2d665c] dark:bg-[#164c46] dark:text-[#9de5cc]";
  if (["pending", "preparation", "in_progress"].includes(status)) return "border-[#f0dfb9] bg-[#fff8e9] text-[#a4772b] dark:border-[#755b2b] dark:bg-[#493c20] dark:text-[#f2ce7d]";
  if (["rejected", "cancelled", "failed"].includes(status)) return "border-[#efc7c7] bg-[#fff3f3] text-[#a44747] dark:border-[#754646] dark:bg-[#3d2424] dark:text-[#f2a9a9]";
  return "border-[#dcebe7] bg-[#f5fbf9] text-[#708c87] dark:border-[#31544b] dark:bg-[#16433f] dark:text-[#b8d0c7]";
}

function statusLabel(status: string) {
  return status.replaceAll("_", " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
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

function SelectField({ label, value, onChange, children }: { label: string; value: string; onChange: (value: string) => void; children: ReactNode }) {
  return <label className="relative block">
    <span className="mb-1.5 block text-[9px] font-bold uppercase tracking-[.06em] text-[#78918c] dark:text-[#a9c9c0]">{label}</span>
    <select value={value} onChange={(event) => onChange(event.target.value)} className="h-10 w-full appearance-none rounded-lg border border-[#e2efeb] bg-[#f8fcfb] px-3 pr-8 text-[10px] outline-none transition focus:border-[#72cbb0] dark:border-[#285951] dark:bg-[#0d3935] dark:text-[#e4fff7]">
      {children}
    </select>
    <ChevronDown size={13} className="pointer-events-none absolute right-3 bottom-3 text-[#0b766a]" />
  </label>;
}

function PackageThumbnail({ booking }: { booking: CustomerBooking }) {
  return <span className="block size-9 shrink-0 overflow-hidden rounded-lg bg-[#e8f7f1] dark:bg-[#1d665c]">
    {booking.packageImage ? (
      // Package images are supplied by the package snapshot stored with the booking.
      // eslint-disable-next-line @next/next/no-img-element
      <img src={booking.packageImage} alt="" className="size-full object-cover" />
    ) : <span className="grid size-full place-items-center text-[#0d766a]"><UsersRound size={14} /></span>}
  </span>;
}

function BookingActions({ booking, onCancel, onPay, isCancelling, isPaying }: { booking: CustomerBooking; onCancel: (booking: CustomerBooking) => void; onPay?: (booking: CustomerBooking) => void; isCancelling: boolean; isPaying?: boolean }) {
  const canCancel = booking.bookingStatus === "pending";
  const canTrack = ["preparation", "in_progress"].includes(booking.bookingStatus);
  const canPay = booking.bookingStatus === "completed" && ["unpaid", "pending", "failed"].includes(booking.paymentStatus);

  return <div className="flex flex-wrap items-center gap-1.5">
    <Link href={`/dashboard/bookings/${booking._id}`} className="rounded-lg bg-[#eff8f5] px-2.5 py-2 text-[9px] font-bold text-[#0d766a] transition hover:bg-[#dff5ed] dark:bg-[#1d665c] dark:text-[#a9ead5]">View details</Link>
    {canCancel && <button type="button" onClick={() => onCancel(booking)} disabled={isCancelling} className="rounded-lg border border-[#efc7c7] px-2.5 py-2 text-[9px] font-bold text-[#a44747] transition hover:bg-[#fff3f3] disabled:cursor-wait disabled:opacity-60 dark:border-[#754646] dark:text-[#f2a9a9]">{isCancelling ? "Cancelling..." : "Cancel booking"}</button>}
    {canTrack && <button type="button" disabled title="Event tracking will be available when the tracking flow is implemented." className="cursor-not-allowed rounded-lg bg-[#dcebe7] px-2.5 py-2 text-[9px] font-bold text-[#78918c] dark:bg-[#285951] dark:text-[#a9c9c0]">Track event</button>}
    {canPay && <button type="button" onClick={() => onPay?.(booking)} disabled={isPaying} className="rounded-lg bg-[#145b59] px-2.5 py-2 text-[9px] font-bold text-white disabled:cursor-wait disabled:opacity-60">{isPaying ? "Starting..." : booking.paymentStatus === "pending" ? "Continue payment" : "Pay now"}</button>}
  </div>;
}

function BookingRow({ booking, onCancel, onPay, isCancelling, isPaying }: { booking: CustomerBooking; onCancel: (booking: CustomerBooking) => void; onPay?: (booking: CustomerBooking) => void; isCancelling: boolean; isPaying?: boolean }) {
  const eventDate = formatEventDate(booking.eventDate);

  return <tr className="border-t border-[#edf3f1] align-middle dark:border-[#285951]">
    <td className="px-3 py-3.5"><span className="font-semibold text-[#173f3a] dark:text-white">#{booking.bookingNumber}</span></td>
    <td className="px-3 py-3.5"><div className="flex min-w-40 items-center gap-2"><PackageThumbnail booking={booking} /><span className="font-semibold text-[#173f3a] dark:text-white">{booking.packageName}</span></div></td>
    <td className="px-3 py-3.5 text-[#56756e]"><span className="block">{eventDate.date}</span><span className="text-[9px] text-[#8aa39d]">{eventDate.year}</span></td>
    <td className="px-3 py-3.5 text-[#56756e]">{booking.guestCount ?? "—"}<span className="ml-1 text-[9px] text-[#8aa39d]">guests</span></td>
    <td className="px-3 py-3.5 font-semibold text-[#173f3a] dark:text-white">{formatMoney(booking.totalAmount)}</td>
    <td className="px-3 py-3.5"><span className={`inline-flex rounded-full border px-2 py-1 text-[8px] font-bold ${statusClass(booking.bookingStatus)}`}>{statusLabel(booking.bookingStatus)}</span></td>
    <td className="px-3 py-3.5"><span className={`inline-flex rounded-full border px-2 py-1 text-[8px] font-bold ${paymentBadgeClass(booking.bookingStatus, booking.paymentStatus)}`}>{paymentBadgeLabel(booking.bookingStatus, booking.paymentStatus)}</span></td>
    <td className="px-3 py-3.5"><BookingActions booking={booking} onCancel={onCancel} onPay={onPay} isCancelling={isCancelling} isPaying={isPaying} /></td>
  </tr>;
}

function BookingCard({ booking, onCancel, onPay, isCancelling, isPaying }: { booking: CustomerBooking; onCancel: (booking: CustomerBooking) => void; onPay?: (booking: CustomerBooking) => void; isCancelling: boolean; isPaying?: boolean }) {
  const eventDate = formatEventDate(booking.eventDate);

  return <article className="rounded-xl border border-[#dce8e3] bg-white p-3 dark:border-[#285951] dark:bg-[#16443f]"><div className="flex items-start justify-between gap-3"><div className="flex min-w-0 items-center gap-2"><PackageThumbnail booking={booking} /><div className="min-w-0"><p className="truncate text-[11px] font-bold">{booking.packageName}</p><p className="mt-1 text-[9px] text-[#8aa39d]">#{booking.bookingNumber}</p></div></div><span className={`shrink-0 rounded-full border px-2 py-1 text-[8px] font-bold ${statusClass(booking.bookingStatus)}`}>{statusLabel(booking.bookingStatus)}</span></div><div className="mt-3 grid grid-cols-3 gap-2 text-[9px] text-[#718f89] dark:text-[#afd0c6]"><span><strong className="block text-[8px] uppercase tracking-wide text-[#9ab1ac]">Event</strong>{eventDate.date}</span><span><strong className="block text-[8px] uppercase tracking-wide text-[#9ab1ac]">Guests</strong>{booking.guestCount ?? "—"}</span><span><strong className="block text-[8px] uppercase tracking-wide text-[#9ab1ac]">Amount</strong>{formatMoney(booking.totalAmount)}</span></div><p className="mt-3 text-[9px] text-[#718f89] dark:text-[#afd0c6]">Payment: <span className={`rounded-full border px-1.5 py-0.5 font-bold ${paymentBadgeClass(booking.bookingStatus, booking.paymentStatus)}`}>{paymentBadgeLabel(booking.bookingStatus, booking.paymentStatus)}</span></p><div className="mt-3"><BookingActions booking={booking} onCancel={onCancel} onPay={onPay} isCancelling={isCancelling} isPaying={isPaying} /></div></article>;
}

export default function CustomerBookings() {
  const router = useRouter();
  const { user: authUser, signOut } = useAuthSession();
  const [dark, setDark] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [bookings, setBookings] = useState<CustomerBooking[]>([]);
  const [stats, setStats] = useState<CustomerBookingStats>(emptyStats);
  const [pagination, setPagination] = useState(initialPagination);
  const [account, setAccount] = useState<CustomerBookingsResponse["user"] | null>(null);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [bookingStatus, setBookingStatus] = useState("");
  const [paymentStatus, setPaymentStatus] = useState("");
  const [eventDate, setEventDate] = useState("");
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [cancellingId, setCancellingId] = useState("");
  const [payingId, setPayingId] = useState("");
  const [cancelTarget, setCancelTarget] = useState<CustomerBooking | null>(null);

  const displayName = getDisplayName(account?.name || authUser?.name, account?.email || authUser?.email);

  useEffect(() => {
    let active = true;

    fetchCustomerBookings({ page, limit: pageSize, search, bookingStatus, paymentStatus, eventDate })
      .then((response) => {
        if (!active) return;
        setBookings(response.data);
        setStats(response.stats);
        setPagination(response.pagination);
        setAccount(response.user);
        setError("");
      })
      .catch((requestError: unknown) => {
        if (!active) return;
        setBookings([]);
        const message = getUserFacingError(requestError, "Unable to load your bookings.");
        setError(message);
        showError(message);
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [bookingStatus, eventDate, page, paymentStatus, reloadKey, search]);

  async function handleSignOut() {
    await signOut();
    router.push("/");
    router.refresh();
  }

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
    setBookingStatus("");
    setPaymentStatus("");
    setEventDate("");
    setPage(1);
  }

  function requestCancel(booking: CustomerBooking) {
    setCancelTarget(booking);
  }

  async function handleCancel() {
    if (!cancelTarget) return;
    const booking = cancelTarget;
    setCancellingId(booking._id);
    setError("");
    try {
      await cancelCustomerBooking(booking._id);
      showSuccess(`Booking #${booking.bookingNumber} cancelled.`);
      setCancelTarget(null);
      setReloadKey((value) => value + 1);
    } catch (requestError: unknown) {
      const message = getUserFacingError(requestError, "Unable to cancel this booking.");
      setError(message);
      showError(message);
    } finally {
      setCancellingId("");
    }
  }

  async function handlePay(booking: CustomerBooking) {
    if (payingId) return;

    setPayingId(booking._id);
    const loadingToast = showLoading("Preparing secure Stripe checkout...");
    try {
      const response = await initializeCustomerPayment(booking._id);
      dismissToast(loadingToast);
      if (!response.data?.checkoutUrl) {
        throw new Error("Stripe checkout URL was not returned. Please try again.");
      }
      showInfo("Redirecting to secure Stripe checkout...");
      window.location.assign(response.data.checkoutUrl);
    } catch (requestError: unknown) {
      dismissToast(loadingToast);
      const message = getUserFacingError(requestError, "Unable to start payment.");
      setError(message);
      showError(message);
    } finally {
      setPayingId("");
    }
  }


  const pageNumbers = Array.from({ length: pagination.totalPages }, (_, index) => index + 1).slice(0, 5);
  const statCards = [
    [CalendarDays, "All bookings", stats.totalBookings, "All catering reservations"],
    [CalendarDays, "Pending", stats.pendingRequests, "Awaiting reply"],
    [CalendarDays, "Confirmed", stats.confirmedBookings, "Upcoming events"],
    [CheckCircle2, "Completed", stats.completedEvents, "Successfully hosted"],
    [WalletCards, "Cancelled", stats.cancelledBookings, "Cancelled reservations"],
  ] as const;

  return <main className={`caterza-dashboard ${dark ? "dark min-h-screen bg-[#102625] text-[#eaf5f0]" : "min-h-screen bg-[#f2f8f7] text-[#193936]"}`}>
    <div className="flex min-h-screen">
      {mobileOpen && <button type="button" aria-label="Close dashboard menu" onClick={() => setMobileOpen(false)} className="fixed inset-0 z-30 bg-[#062f2b]/40 lg:hidden" />}
      <aside className={`fixed inset-y-0 left-0 z-40 flex w-64 shrink-0 flex-col border-r border-[#dce8e3] bg-white px-4 py-5 transition-transform dark:border-[#285951] dark:bg-[#103b37] lg:static lg:translate-x-0 ${mobileOpen ? "translate-x-0" : "-translate-x-full"}`}>
        <div className="flex items-center justify-between px-2"><BrandLogo dark={dark} priority /><button type="button" onClick={() => setMobileOpen(false)} aria-label="Close dashboard menu" className="rounded-lg p-1.5 text-[#6f9189] lg:hidden"><X size={18} /></button></div>
        <nav className="mt-8 space-y-1 text-[11px] font-semibold" aria-label="Dashboard navigation">
          <Link href="/dashboard" onClick={() => setMobileOpen(false)} className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-[#526d67] transition hover:bg-[#eaf8f3] hover:text-[#0d766a] dark:text-[#afd0c6] dark:hover:bg-[#164c46] dark:hover:text-[#a9ead5]"><ShieldCheck size={14} /> Dashboard <ChevronRight className="ml-auto" size={13} /></Link>
          <Link href="/dashboard/packages" onClick={() => setMobileOpen(false)} className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-[#526d67] transition hover:bg-[#eaf8f3] hover:text-[#0d766a] dark:text-[#afd0c6] dark:hover:bg-[#164c46] dark:hover:text-[#a9ead5]"><ChefHat size={14} /> Explore Packages <ChevronRight className="ml-auto" size={13} /></Link>
          <span className="flex items-center gap-3 rounded-lg bg-[#145b59] px-3 py-2.5 text-white"><CalendarDays size={14} /> My Bookings</span>
          <Link href="/dashboard/wishlist" onClick={() => setMobileOpen(false)} className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-[#526d67] transition hover:bg-[#eaf8f3] hover:text-[#0d766a] dark:text-[#afd0c6] dark:hover:bg-[#164c46] dark:hover:text-[#a9ead5]"><Heart size={14} /> My Wishlist <ChevronRight className="ml-auto" size={13} /></Link>
          <Link href="/dashboard/payments" onClick={() => setMobileOpen(false)} className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-[#526d67] transition hover:bg-[#eaf8f3] hover:text-[#0d766a] dark:text-[#afd0c6] dark:hover:bg-[#164c46] dark:hover:text-[#a9ead5]"><WalletCards size={14} /> Payment History <ChevronRight className="ml-auto" size={13} /></Link>
          <Link href="/dashboard/profile" onClick={() => setMobileOpen(false)} className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-[#526d67] transition hover:bg-[#eaf8f3] hover:text-[#0d766a] dark:text-[#afd0c6] dark:hover:bg-[#164c46] dark:hover:text-[#a9ead5]"><UsersRound size={14} /> My Profile <ChevronRight className="ml-auto" size={13} /></Link>
        </nav>
<div className="mt-auto space-y-1"><DashboardBackToHome dark={dark} /><button type="button" onClick={handleSignOut} className="flex items-center gap-3 px-3 py-2.5 text-[11px] font-semibold text-[#b14f4f] transition hover:text-[#8e3030]"><ChevronRight className="rotate-180" size={14} /> Logout</button></div>
      </aside>

      <div className="min-w-0 flex-1">
<header className="relative z-20 border-b border-[#dce8e3] bg-white/90 px-5 py-3 backdrop-blur dark:border-[#285951] dark:bg-[#092f2c]/90 lg:px-8"><div className="flex items-center justify-between gap-4"><button type="button" onClick={() => setMobileOpen(true)} aria-label="Open dashboard menu" className="rounded-lg p-2 text-[#0d766a] lg:hidden"><Menu size={20} /></button><div className="min-w-0"><h1 className="truncate text-base font-bold tracking-[-.02em] sm:text-lg">My Bookings</h1><p className="truncate text-[10px] text-[#78918c] dark:text-[#afd0c6]">Welcome back, {displayName}!</p></div><div className="ml-auto flex items-center gap-2"><button type="button" onClick={() => setDark(!dark)} aria-label="Toggle color theme" className="grid size-8 place-items-center rounded-lg border border-[#d7ebe5] text-[#0d766a] dark:border-[#2d625b] dark:text-[#a9ead5]">{dark ? <Sun size={14} /> : <Moon size={14} />}</button><DashboardAccount name={account?.name || authUser?.name} email={account?.email || authUser?.email} image={account?.image || authUser?.image} role={account?.role || authUser?.role} dark={dark} /></div></div></header>

        <section className="px-5 py-6 lg:px-8 lg:py-8"><div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><h2 className="text-2xl font-bold tracking-[-.04em] sm:text-3xl">My Bookings</h2><p className="mt-2 text-xs text-[#78918c] dark:text-[#afd0c6]">Manage your catering reservations and track your upcoming events.</p></div><Link href="/dashboard/packages" className="inline-flex items-center justify-center gap-2 self-start rounded-lg bg-[#145b59] px-4 py-2.5 text-[10px] font-bold text-white transition hover:bg-[#0c4947] sm:self-auto">+ Explore packages</Link></div>
          <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-5">{statCards.map(([Icon, label, value, helper]) => <article key={label} className="rounded-xl border border-[#dce8e3] bg-white p-4 shadow-sm dark:border-[#285951] dark:bg-[#16443f]"><div className="flex items-start justify-between gap-3"><span className="grid size-8 place-items-center rounded-lg bg-[#e8f7f1] text-[#0d766a] dark:bg-[#1d665c] dark:text-[#a9ead5]"><Icon size={15} /></span><span className="rounded-full bg-[#effaf6] px-2 py-1 text-[8px] font-bold text-[#3b9b83] dark:bg-[#1b574f] dark:text-[#9de5cc]">All time</span></div><p className="mt-4 text-2xl font-bold tracking-[-.04em]">{value}</p><p className="mt-1 text-[10px] font-bold">{label}</p><p className="mt-1 text-[9px] text-[#78918c] dark:text-[#afd0c6]">{helper}</p></article>)}</div>

          <form onSubmit={handleSearch} className="mt-5 rounded-2xl border border-[#dce8e3] bg-white p-4 shadow-sm dark:border-[#285951] dark:bg-[#103b37]"><div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center"><div><h2 className="text-sm font-bold">Filter Reservations</h2><p className="mt-1 text-[10px] text-[#78918c] dark:text-[#afd0c6]">Search and filter your booking requests.</p></div><button type="button" onClick={clearFilters} className="self-start rounded-full border border-[#cfe5de] px-3 py-1.5 text-[9px] font-bold text-[#0d766a] transition hover:bg-[#eaf8f3] sm:self-auto dark:border-[#2d625b] dark:text-[#9de5cc]">Clear filters</button></div><div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_1fr_auto]"><label className="block"><span className="mb-1.5 block text-[9px] font-bold uppercase tracking-[.06em] text-[#78918c] dark:text-[#a9c9c0]">Search package or booking #</span><span className="flex h-10 items-center gap-2 rounded-lg border border-[#e2efeb] bg-[#f8fcfb] px-3 focus-within:border-[#72cbb0] dark:border-[#285951] dark:bg-[#0d3935]"><Search size={13} className="shrink-0 text-[#0b8a77]" /><span className="sr-only">Search package or booking number</span><input value={searchInput} onChange={(event) => setSearchInput(event.target.value)} placeholder="Package name or booking number..." className="min-w-0 flex-1 bg-transparent text-[10px] outline-none placeholder:text-[#8ca59f]" /></span></label><SelectField label="Booking status" value={bookingStatus} onChange={(value) => { setIsLoading(true); setBookingStatus(value); setPage(1); }}><option value="">All statuses</option><option value="pending">Pending</option><option value="confirmed">Confirmed</option><option value="preparation">Preparation</option><option value="in_progress">In progress</option><option value="completed">Completed</option><option value="rejected">Rejected</option><option value="cancelled">Cancelled</option></SelectField><SelectField label="Payment status" value={paymentStatus} onChange={(value) => { setIsLoading(true); setPaymentStatus(value); setPage(1); }}><option value="">All payment statuses</option><option value="unpaid">Unpaid</option><option value="pending">Pending</option><option value="paid">Paid</option><option value="failed">Failed</option><option value="refunded">Refunded</option></SelectField><label className="block"><span className="mb-1.5 block text-[9px] font-bold uppercase tracking-[.06em] text-[#78918c] dark:text-[#a9c9c0]">Event date</span><input type="date" value={eventDate} onChange={(event) => { setIsLoading(true); setEventDate(event.target.value); setPage(1); }} className="h-10 w-full rounded-lg border border-[#e2efeb] bg-[#f8fcfb] px-3 text-[10px] outline-none focus:border-[#72cbb0] dark:border-[#285951] dark:bg-[#0d3935]" /></label><button type="submit" className="inline-flex h-10 items-center justify-center gap-2 self-end rounded-lg bg-[#0e766a] px-4 text-[10px] font-bold text-white transition hover:bg-[#095d54]"><Filter size={13} /> List</button></div></form>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-2"><p className="text-[10px] text-[#78918c] dark:text-[#afd0c6]">{isLoading ? "Loading reservations..." : `Showing ${pagination.totalBookings} reservations`}</p><span className="text-[10px] text-[#8aa39d] dark:text-[#a9c9c0]">Page {pagination.currentPage} of {pagination.totalPages || 1}</span></div>
          {error && !isLoading && <div className="mt-4 rounded-2xl border border-dashed border-[#e4b8b8] bg-white px-6 py-16 text-center dark:bg-[#103b37]"><p className="text-sm font-bold text-[#a44747]">{error}</p>{error.toLowerCase().includes("signed in") ? <Link href="/login" className="mt-4 inline-flex rounded-full bg-[#145b59] px-4 py-2.5 text-xs font-semibold text-white">Sign in to continue</Link> : <button type="button" onClick={() => { setIsLoading(true); setReloadKey((value) => value + 1); }} className="mt-3 text-xs font-semibold text-[#0b766a]">Try again</button>}</div>}
          {isLoading && <div className="mt-4 rounded-2xl border border-[#dce8e3] bg-white px-6 py-16 text-center dark:border-[#285951] dark:bg-[#103b37]"><p className="text-sm font-semibold">Loading your reservations...</p></div>}
          {!isLoading && !error && bookings.length === 0 && <div className="mt-4 rounded-2xl border border-dashed border-[#b9ddd3] bg-white px-6 py-16 text-center dark:border-[#34736b] dark:bg-[#103f3b]"><CalendarDays size={22} className="mx-auto text-[#0b8a77]" /><p className="mt-3 text-sm font-bold">No reservations found.</p><p className="mt-1 text-[11px] text-[#78918c] dark:text-[#afd0c6]">Your booking requests will appear here once you submit one.</p>{(search || bookingStatus || paymentStatus || eventDate) && <button type="button" onClick={clearFilters} className="mt-3 text-xs font-semibold text-[#0b766a]">Clear filters</button>}</div>}
          {!isLoading && !error && bookings.length > 0 && <><div className="mt-4 overflow-hidden rounded-xl border border-[#dce8e3] bg-white shadow-sm dark:border-[#285951] dark:bg-[#103b37]"><div className="hidden overflow-x-auto lg:block"><table className="w-full min-w-[1100px] text-left text-[10px]"><thead className="bg-[#f8fcfb] text-[8px] font-bold uppercase tracking-[.08em] text-[#8aa39d] dark:bg-[#16443f]"><tr><th className="px-3 py-3">Booking ID</th><th className="px-3 py-3">Package</th><th className="px-3 py-3">Event date</th><th className="px-3 py-3">Guests</th><th className="px-3 py-3">Total amount</th><th className="px-3 py-3">Booking status</th><th className="px-3 py-3">Payment status</th><th className="px-3 py-3">Actions</th></tr></thead><tbody>{bookings.map((booking) => <BookingRow key={booking._id} booking={booking} onCancel={requestCancel} onPay={handlePay} isCancelling={cancellingId === booking._id} isPaying={payingId === booking._id} />)}</tbody></table></div><div className="space-y-3 p-3 lg:hidden">{bookings.map((booking) => <BookingCard key={booking._id} booking={booking} onCancel={requestCancel} onPay={handlePay} isCancelling={cancellingId === booking._id} isPaying={payingId === booking._id} />)}</div></div><div className="mt-8 flex items-center justify-center gap-2"><button type="button" aria-label="Previous page" disabled={pagination.currentPage <= 1} onClick={() => { setIsLoading(true); setPage(pagination.currentPage - 1); }} className="grid size-8 place-items-center rounded-full border border-[#d8ebe5] text-[#78918c] disabled:cursor-not-allowed disabled:opacity-40 dark:border-[#2b6159]"><ChevronRight className="rotate-180" size={14} /></button>{pageNumbers.map((pageNumber) => <button type="button" key={pageNumber} onClick={() => { setIsLoading(true); setPage(pageNumber); }} className={`grid size-8 place-items-center rounded-full text-[11px] font-bold ${pageNumber === pagination.currentPage ? "bg-[#0e766a] text-white" : "text-[#78918c] hover:bg-[#e7f7f1] dark:text-[#b4d6cb]"}`}>{pageNumber}</button>)}<button type="button" aria-label="Next page" disabled={pagination.currentPage >= pagination.totalPages} onClick={() => { setIsLoading(true); setPage(pagination.currentPage + 1); }} className="grid size-8 place-items-center rounded-full border border-[#d8ebe5] text-[#78918c] disabled:cursor-not-allowed disabled:opacity-40 dark:border-[#2b6159]"><ChevronRight size={14} /></button></div></>}
        </section>
      </div>
    </div>
    <ConfirmationDialog
      open={Boolean(cancelTarget)}
      title="Cancel this booking?"
      description={cancelTarget ? `Booking #${cancelTarget.bookingNumber} for ${cancelTarget.packageName} will be cancelled. This action cannot be undone.` : ""}
      confirmLabel="Cancel booking"
      cancelLabel="Keep booking"
      isPending={Boolean(cancellingId)}
      onCancel={() => setCancelTarget(null)}
      onConfirm={handleCancel}
    />
  </main>;
}
