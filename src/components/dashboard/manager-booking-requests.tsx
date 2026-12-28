"use client";

import {
  Building2,
  CalendarDays,
  ChevronRight,
  ClipboardList,
  CreditCard,
  Eye,
  LayoutDashboard,
  Menu,
  Moon,
  PackageCheck,
  Search,
  Sun,
  X,
} from "lucide-react/dist/cjs/lucide-react.js";
import Link from "next/link";
import { useEffect, useState } from "react";
import BrandLogo from "@/components/shared/brand-logo";
import { DashboardAccount, DashboardBackToHome } from "@/components/dashboard/dashboard-account";
import { useAuthSession } from "@/lib/auth-session";
import { fetchManagerBookings, updateManagerBookingStatus, type ManagerBooking, type ManagerBookingQuery, type ManagerBookingStats } from "@/lib/manager-dashboard-api";
import { useRouter } from "next/navigation";
import { getUserFacingError, showError, showSuccess } from "@/lib/notifications/toast";

const inputClass = "h-9 w-full rounded-lg border border-[#dce8e3] bg-[#f8fcfb] px-3 text-[10px] text-[#193936] outline-none transition placeholder:text-[#9bb2ad] focus:border-[#62c6a5] focus:ring-2 focus:ring-[#d9f4eb] dark:border-[#285951] dark:bg-[#103b37] dark:text-[#eaf5f0] dark:placeholder:text-[#789f96] dark:focus:border-[#62c6a5] dark:focus:ring-[#1d665c]";
const labelClass = "mb-1.5 block text-[9px] font-bold text-[#526d67] dark:text-[#b8d0c7]";

function formatMoney(amount: number) {
  return `৳${amount.toLocaleString("en-BD", { maximumFractionDigits: 0 })}`;
}

function formatDate(value: string | null) {
  if (!value) return "Not scheduled";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

function statusLabel(status: string) {
  return status.replaceAll("_", " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function statusClass(status: string) {
  if (["confirmed", "completed"].includes(status)) return "border-[#b9e6d7] bg-[#e9faf3] text-[#267267] dark:border-[#2d665c] dark:bg-[#164c46] dark:text-[#9de5cc]";
  if (["pending", "preparation", "in_progress"].includes(status)) return "border-[#f0dfb9] bg-[#fff8e9] text-[#a4772b] dark:border-[#755b2b] dark:bg-[#493c20] dark:text-[#f2ce7d]";
  return "border-[#efc7c7] bg-[#fff3f3] text-[#a44747] dark:border-[#754646] dark:bg-[#3d2424] dark:text-[#f2a9a9]";
}

function SidebarLink({ href, label, icon: Icon, active, onClick }: { href: string; label: string; icon: typeof LayoutDashboard; active?: boolean; onClick: () => void }) {
  return <Link href={href} onClick={onClick} className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-[11px] font-semibold transition ${active ? "bg-[#145b59] text-white" : "text-[#526d67] hover:bg-[#eaf8f3] hover:text-[#0d766a] dark:text-[#afd0c6] dark:hover:bg-[#164c46] dark:hover:text-[#a9ead5]"}`}>
    <Icon size={14} /><span>{label}</span>{!active && <ChevronRight className="ml-auto" size={13} />}
  </Link>;
}

function StatCard({ label, value, tone = "default" }: { label: string; value: number; tone?: "default" | "warning" | "success" | "danger" }) {
  const iconClass = tone === "warning" ? "bg-[#fff5dd] text-[#a4772b] dark:bg-[#493c20] dark:text-[#f2ce7d]" : tone === "success" ? "bg-[#e8f7f1] text-[#0d766a] dark:bg-[#1d665c] dark:text-[#a9ead5]" : tone === "danger" ? "bg-[#fff0f0] text-[#a44747] dark:bg-[#3d2424] dark:text-[#f2a9a9]" : "bg-[#e8f7f1] text-[#0d766a] dark:bg-[#1d665c] dark:text-[#a9ead5]";
  return <article className="rounded-xl border border-[#dce8e3] bg-white p-4 shadow-[0_8px_24px_rgba(20,91,89,.05)] dark:border-[#285951] dark:bg-[#16443f]"><div className="flex items-start justify-between gap-3"><span className={`grid size-8 place-items-center rounded-lg ${iconClass}`}><ClipboardList size={15} /></span><span className="rounded-full bg-[#effaf6] px-2 py-1 text-[8px] font-bold text-[#3b9b83] dark:bg-[#1b574f] dark:text-[#9de5cc]">All time</span></div><p className="mt-4 text-2xl font-bold tracking-[-.04em]">{value}</p><p className="mt-1 text-[10px] font-bold">{label}</p></article>;
}

function BookingActions({ booking, updatingId, onDetails, onStatus }: { booking: ManagerBooking; updatingId: string; onDetails: () => void; onStatus: (status: "confirmed" | "rejected") => void }) {
  if (booking.bookingStatus !== "pending") return <button type="button" onClick={onDetails} className="inline-flex items-center gap-1 rounded-lg border border-[#dce8e3] px-2.5 py-2 text-[9px] font-bold text-[#526d67] dark:border-[#31544b] dark:text-[#b8d0c7]"><Eye size={11} /> Details</button>;
  return <div className="flex flex-wrap justify-end gap-1.5"><button type="button" onClick={onDetails} className="inline-flex items-center gap-1 rounded-lg border border-[#dce8e3] px-2.5 py-2 text-[9px] font-bold text-[#526d67] dark:border-[#31544b] dark:text-[#b8d0c7]"><Eye size={11} /> Details</button><button type="button" onClick={() => onStatus("confirmed")} disabled={Boolean(updatingId)} className="rounded-lg bg-[#145b59] px-2.5 py-2 text-[9px] font-bold text-white disabled:opacity-50 dark:bg-[#62c6a5] dark:text-[#102625]">{updatingId === "confirmed" ? "Saving..." : "Accept"}</button><button type="button" onClick={() => onStatus("rejected")} disabled={Boolean(updatingId)} className="rounded-lg border border-[#efc7c7] px-2.5 py-2 text-[9px] font-bold text-[#a44747] disabled:opacity-50 dark:border-[#754646] dark:text-[#f2a9a9]">{updatingId === "rejected" ? "Saving..." : "Reject"}</button></div>;
}

export default function ManagerBookingRequests() {
  const router = useRouter();
  const { user, signOut } = useAuthSession();
  const [dark, setDark] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [bookings, setBookings] = useState<ManagerBooking[]>([]);
  const [stats, setStats] = useState<ManagerBookingStats>({ totalRequests: 0, pendingRequests: 0, acceptedRequests: 0, rejectedRequests: 0 });
  const [pagination, setPagination] = useState({ totalBookings: 0, currentPage: 1, totalPages: 0, limit: 12 });
  const [filters, setFilters] = useState<ManagerBookingQuery>({ search: "", bookingStatus: "", eventDate: "", sort: "newest" });
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [updating, setUpdating] = useState("");
  const [selectedBooking, setSelectedBooking] = useState<ManagerBooking | null>(null);
  const [rejectBooking, setRejectBooking] = useState<ManagerBooking | null>(null);

  useEffect(() => {
    let active = true;
    const timeout = window.setTimeout(() => {
      setIsLoading(true);
      setError("");
      fetchManagerBookings({ ...filters, page, limit: 12 }).then((response) => {
        if (!active) return;
        setBookings(response.data);
        setStats(response.stats);
        setPagination(response.pagination);
      }).catch((requestError: unknown) => {
        if (active) {
          const message = getUserFacingError(requestError, "Unable to load booking requests.");
          setError(message);
          showError(message);
        }
      }).finally(() => {
        if (active) setIsLoading(false);
      });
    }, 200);

    return () => {
      active = false;
      window.clearTimeout(timeout);
    };
  }, [filters, page]);

  async function handleSignOut() {
    await signOut();
    router.push("/");
    router.refresh();
  }

  function updateFilter(field: keyof ManagerBookingQuery, value: string) {
    setPage(1);
    setFilters((current) => ({ ...current, [field]: value }));
  }

  function clearFilters() {
    setPage(1);
    setFilters({ search: "", bookingStatus: "", eventDate: "", sort: "newest" });
  }

  async function handleStatus(booking: ManagerBooking, nextStatus: "confirmed" | "rejected") {
    if (nextStatus === "rejected") {
      setRejectBooking(booking);
      return;
    }
    await applyStatus(booking, nextStatus);
  }

  async function applyStatus(booking: ManagerBooking, nextStatus: "confirmed" | "rejected") {
    setRejectBooking(null);
    setUpdating(`${booking._id}:${nextStatus}`);
    setError("");
    try {
      await updateManagerBookingStatus(booking._id, nextStatus);
      setBookings((current) => current.map((item) => item._id === booking._id ? { ...item, bookingStatus: nextStatus } : item));
      setStats((current) => ({ ...current, pendingRequests: Math.max(current.pendingRequests - 1, 0), ...(nextStatus === "confirmed" ? { acceptedRequests: current.acceptedRequests + 1 } : { rejectedRequests: current.rejectedRequests + 1 }) }));
      setSelectedBooking((current) => current?._id === booking._id ? { ...current, bookingStatus: nextStatus } : current);
      showSuccess(nextStatus === "confirmed" ? "Booking request accepted." : "Booking request rejected.");
    } catch (requestError: unknown) {
      const message = getUserFacingError(requestError, "Unable to update this booking request.");
      setError(message);
      showError(message);
    } finally {
      setUpdating("");
    }
  }

  return <main className={`caterza-dashboard ${dark ? "dark min-h-screen bg-[#102625] text-[#eaf5f0]" : "min-h-screen bg-[#f2f8f7] text-[#193936]"}`}>
    <div className="flex min-h-screen">
      {mobileOpen && <button type="button" aria-label="Close manager menu" onClick={() => setMobileOpen(false)} className="fixed inset-0 z-30 bg-[#062f2b]/40 lg:hidden" />}
      <aside className={`fixed inset-y-0 left-0 z-40 flex w-64 shrink-0 flex-col border-r border-[#dce8e3] bg-white px-4 py-5 transition-transform dark:border-[#285951] dark:bg-[#103b37] lg:static lg:translate-x-0 ${mobileOpen ? "translate-x-0" : "-translate-x-full"}`}>
        <div className="flex items-center justify-between px-2"><div><BrandLogo dark={dark} priority /><p className="ml-10 mt-0.5 text-[9px] font-bold uppercase tracking-[.14em] text-[#0d766a] dark:text-[#62c6a5]">Manager portal</p></div><button type="button" onClick={() => setMobileOpen(false)} aria-label="Close manager menu" className="rounded-lg p-1.5 text-[#6f9189] lg:hidden"><X size={18} /></button></div>
        <nav className="mt-8 space-y-1" aria-label="Manager dashboard navigation"><SidebarLink href="/dashboard/manager" label="Dashboard" icon={LayoutDashboard} onClick={() => setMobileOpen(false)} /><SidebarLink href="/dashboard/manager/packages" label="My Packages" icon={PackageCheck} onClick={() => setMobileOpen(false)} /><SidebarLink href="/dashboard/manager/booking-requests" label="Booking Requests" icon={ClipboardList} active onClick={() => setMobileOpen(false)} /><SidebarLink href="/dashboard/manager/events" label="Events" icon={CalendarDays} onClick={() => setMobileOpen(false)} /><SidebarLink href="/dashboard/manager/payments" label="Payments" icon={CreditCard} onClick={() => setMobileOpen(false)} /><SidebarLink href="/dashboard/manager/profile" label="Business Profile" icon={Building2} onClick={() => setMobileOpen(false)} /></nav>
        <div className="mt-auto space-y-1"><DashboardBackToHome dark={dark} /><button type="button" onClick={handleSignOut} className="flex items-center gap-3 px-3 py-2.5 text-[11px] font-semibold text-[#b14f4f] transition hover:text-[#8e3030]"><ChevronRight className="rotate-180" size={14} /> Logout</button></div>
      </aside>
      <div className="min-w-0 flex-1">
        <header className="relative z-20 border-b border-[#dce8e3] bg-white/95 px-5 py-3 dark:border-[#285951] dark:bg-[#092f2c]/95 lg:px-8"><div className="flex items-center justify-between gap-4"><button type="button" onClick={() => setMobileOpen(true)} aria-label="Open manager menu" className="rounded-lg p-2 text-[#0d766a] lg:hidden"><Menu size={20} /></button><div className="min-w-0"><h1 className="truncate text-base font-bold tracking-[-.02em] sm:text-lg">Booking Requests</h1><p className="truncate text-[10px] text-[#78918c] dark:text-[#afd0c6]">Review and manage customer catering booking requests.</p></div><div className="ml-auto flex items-center gap-2"><button type="button" onClick={() => setDark(!dark)} aria-label="Toggle color theme" className="grid size-8 place-items-center rounded-lg border border-[#d7ebe5] text-[#0d766a] dark:border-[#2d625b] dark:text-[#a9ead5]">{dark ? <Sun size={14} /> : <Moon size={14} />}</button><DashboardAccount name={user?.name || "Manager"} email={user?.email} image={user?.image} role={user?.role || "manager"} dark={dark} /></div></div></header>
        <section className="px-5 py-6 lg:px-8 lg:py-8"><div><p className="text-[9px] font-bold uppercase tracking-[.15em] text-[#0d766a] dark:text-[#62c6a5]">Manager portal</p><h2 className="mt-1 text-2xl font-bold tracking-[-.04em] sm:text-3xl">Booking Requests</h2><p className="mt-2 text-[11px] text-[#78918c] dark:text-[#afd0c6]">Review and manage customer catering booking requests.</p></div>
          <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4"><StatCard label="Total Requests" value={stats.totalRequests} /><StatCard label="Pending Requests" value={stats.pendingRequests} tone="warning" /><StatCard label="Accepted Requests" value={stats.acceptedRequests} tone="success" /><StatCard label="Rejected Requests" value={stats.rejectedRequests} tone="danger" /></div>
          <section className="mt-6 rounded-xl border border-[#dce8e3] bg-white p-4 shadow-[0_8px_24px_rgba(20,91,89,.05)] dark:border-[#285951] dark:bg-[#103b37]"><div className="flex items-center justify-between gap-3"><div><h3 className="text-[11px] font-bold">Search and filter requests</h3><p className="mt-1 text-[9px] text-[#78918c] dark:text-[#afd0c6]">Find requests by booking ID, customer, package, or event date.</p></div><button type="button" onClick={clearFilters} className="text-[9px] font-bold text-[#0d766a] dark:text-[#62c6a5]">Clear filters</button></div><div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-[1.35fr_1fr_1fr_1fr]"><label><span className={labelClass}>Search request</span><span className="flex h-9 items-center gap-2 rounded-lg border border-[#dce8e3] bg-[#f8fcfb] px-3 dark:border-[#285951] dark:bg-[#103b37]"><Search size={13} className="text-[#78918c]" /><input value={filters.search || ""} onChange={(event) => updateFilter("search", event.target.value)} className="min-w-0 flex-1 bg-transparent text-[10px] outline-none placeholder:text-[#9bb2ad] dark:text-[#eaf5f0]" placeholder="Booking ID or customer name..." /></span></label><label><span className={labelClass}>Booking status</span><select value={filters.bookingStatus || ""} onChange={(event) => updateFilter("bookingStatus", event.target.value)} className={inputClass}><option value="">All status</option><option value="pending">Pending</option><option value="confirmed">Confirmed</option><option value="rejected">Rejected</option><option value="preparation">Preparation</option><option value="in_progress">In progress</option><option value="completed">Completed</option><option value="cancelled">Cancelled</option></select></label><label><span className={labelClass}>Event date</span><input type="date" value={filters.eventDate || ""} onChange={(event) => updateFilter("eventDate", event.target.value)} className={inputClass} /></label><label><span className={labelClass}>Sort by</span><select value={filters.sort || "newest"} onChange={(event) => updateFilter("sort", event.target.value)} className={inputClass}><option value="newest">Newest first</option><option value="oldest">Oldest first</option><option value="eventSoonest">Event soonest</option><option value="eventLatest">Event latest</option></select></label></div></section>
          <div className="mt-5 flex flex-wrap items-center justify-between gap-2 text-[10px] text-[#78918c] dark:text-[#afd0c6]"><span>Showing {bookings.length} of {pagination.totalBookings} requests</span></div>
          {error && <div className="mt-3 rounded-lg border border-[#efc7c7] bg-[#fff3f3] px-3 py-2 text-[10px] font-semibold text-[#a44747] dark:border-[#754646] dark:bg-[#3d2424] dark:text-[#f2a9a9]">{error}</div>}
          {!error && isLoading && <div className="mt-4 rounded-xl border border-[#dce8e3] bg-white px-6 py-16 text-center dark:border-[#285951] dark:bg-[#103b37]"><p className="text-sm font-semibold">Loading booking requests...</p></div>}
          {!error && !isLoading && bookings.length === 0 && <div className="mt-4 rounded-xl border border-dashed border-[#b9ddd3] bg-white px-6 py-16 text-center dark:border-[#39766c] dark:bg-[#103b37]"><ClipboardList size={24} className="mx-auto text-[#0d766a] dark:text-[#62c6a5]" /><p className="mt-3 text-sm font-bold">No booking requests found</p><p className="mt-1 text-[11px] text-[#78918c] dark:text-[#afd0c6]">New customer booking requests will appear here.</p></div>}
          {!error && !isLoading && bookings.length > 0 && <section className="mt-4 overflow-hidden rounded-xl border border-[#dce8e3] bg-white shadow-[0_8px_24px_rgba(20,91,89,.05)] dark:border-[#285951] dark:bg-[#103b37]"><div className="hidden overflow-x-auto md:block"><table className="w-full min-w-[980px] text-left text-[10px]"><thead className="bg-[#f8fcfb] text-[8px] font-bold uppercase tracking-[.08em] text-[#8aa39d] dark:bg-[#16443f]"><tr><th className="px-3 py-3">Booking ID</th><th className="px-3 py-3">Customer</th><th className="px-3 py-3">Event type</th><th className="px-3 py-3">Package name</th><th className="px-3 py-3">Event date</th><th className="px-3 py-3">Guests</th><th className="px-3 py-3">Total amount</th><th className="px-3 py-3">Status</th><th className="px-3 py-3 text-right">Actions</th></tr></thead><tbody>{bookings.map((booking) => <tr key={booking._id} className="border-t border-[#edf3f1] dark:border-[#285951]"><td className="px-3 py-3 font-semibold">{booking.bookingNumber}</td><td className="px-3 py-3"><p className="font-semibold">{booking.customer.name}</p><p className="mt-1 text-[9px] text-[#8aa39d]">{booking.customer.email || "Customer"}</p></td><td className="px-3 py-3 text-[#56756e] dark:text-[#afd0c6]">{booking.eventType}</td><td className="max-w-36 px-3 py-3 font-semibold">{booking.packageName}</td><td className="px-3 py-3 text-[#56756e] dark:text-[#afd0c6]">{formatDate(booking.eventDate)}</td><td className="px-3 py-3">{booking.guestCount ?? "—"}</td><td className="px-3 py-3 font-semibold">{formatMoney(booking.totalAmount)}</td><td className="px-3 py-3"><span className={`inline-flex rounded-full border px-2 py-1 text-[8px] font-bold ${statusClass(booking.bookingStatus)}`}>{statusLabel(booking.bookingStatus)}</span></td><td className="px-3 py-3"><div className="flex justify-end"><BookingActions booking={booking} updatingId={updating.startsWith(`${booking._id}:`) ? updating.split(":")[1] : ""} onDetails={() => setSelectedBooking(booking)} onStatus={(status) => void handleStatus(booking, status)} /></div></td></tr>)}</tbody></table></div><div className="space-y-3 p-3 md:hidden">{bookings.map((booking) => <article key={booking._id} className="rounded-xl border border-[#dce8e3] p-3 dark:border-[#285951]"><div className="flex items-start justify-between gap-3"><div><p className="text-[10px] font-bold">{booking.customer.name}</p><p className="mt-1 text-[9px] text-[#78918c]">#{booking.bookingNumber} · {booking.packageName}</p></div><span className={`rounded-full border px-2 py-1 text-[8px] font-bold ${statusClass(booking.bookingStatus)}`}>{statusLabel(booking.bookingStatus)}</span></div><div className="mt-3 grid grid-cols-3 gap-2 text-[9px] text-[#718f89] dark:text-[#afd0c6]"><span><strong className="block text-[8px] uppercase">Event</strong>{formatDate(booking.eventDate)}</span><span><strong className="block text-[8px] uppercase">Guests</strong>{booking.guestCount ?? "—"}</span><span><strong className="block text-[8px] uppercase">Amount</strong>{formatMoney(booking.totalAmount)}</span></div><div className="mt-3 flex justify-end"><BookingActions booking={booking} updatingId={updating.startsWith(`${booking._id}:`) ? updating.split(":")[1] : ""} onDetails={() => setSelectedBooking(booking)} onStatus={(status) => void handleStatus(booking, status)} /></div></article>)}</div></section>}
          <div className="mt-5 flex flex-col items-center justify-center gap-3 pb-28 text-[10px] text-[#78918c] dark:text-[#afd0c6]"><span>Page {pagination.currentPage} of {Math.max(pagination.totalPages, 1)}</span><div className="flex items-center justify-center gap-2"><button type="button" disabled={pagination.currentPage <= 1 || isLoading} onClick={() => setPage((current) => Math.max(current - 1, 1))} className="rounded-lg border border-[#c6ddd5] px-3 py-2 text-[10px] font-bold text-[#526d67] disabled:cursor-not-allowed disabled:opacity-40 dark:border-[#31544b] dark:text-[#b8d0c7]">Previous</button><button type="button" disabled={pagination.currentPage >= pagination.totalPages || isLoading} onClick={() => setPage((current) => current + 1)} className="rounded-lg bg-[#145b59] px-3 py-2 text-[10px] font-bold text-white disabled:cursor-not-allowed disabled:opacity-40 dark:bg-[#1d665c]">Next</button></div></div>
        </section>
      </div>
    </div>
    {rejectBooking && <div className="fixed inset-0 z-[60] flex items-center justify-center bg-[#062f2b]/50 p-4" role="dialog" aria-modal="true" aria-labelledby="booking-reject-confirm-title"><div className="w-full max-w-sm rounded-xl border border-[#dce8e3] bg-white p-5 shadow-2xl dark:border-[#285951] dark:bg-[#103b37]"><h2 id="booking-reject-confirm-title" className="text-base font-bold">Reject booking #{rejectBooking.bookingNumber}?</h2><p className="mt-2 text-[10px] leading-5 text-[#78918c] dark:text-[#afd0c6]">The customer will be notified that this booking request was rejected.</p><div className="mt-5 flex justify-end gap-2"><button type="button" onClick={() => setRejectBooking(null)} className="rounded-lg border border-[#c6ddd5] px-4 py-2.5 text-[10px] font-bold text-[#526d67] dark:border-[#31544b] dark:text-[#b8d0c7]">Cancel</button><button type="button" onClick={() => void applyStatus(rejectBooking, "rejected")} disabled={Boolean(updating)} className="rounded-lg border border-[#efc7c7] bg-[#fff3f3] px-4 py-2.5 text-[10px] font-bold text-[#a44747] disabled:opacity-50 dark:border-[#754646] dark:bg-[#3d2424] dark:text-[#f2a9a9]">{updating ? "Rejecting..." : "Reject booking"}</button></div></div></div>}
    {selectedBooking && <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#062f2b]/50 p-4" role="dialog" aria-modal="true" aria-labelledby="booking-request-details-title"><div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl border border-[#dce8e3] bg-white p-5 shadow-2xl dark:border-[#285951] dark:bg-[#103b37]"><div className="flex items-start justify-between gap-4"><div><p className="text-[9px] font-bold uppercase tracking-[.12em] text-[#0d766a] dark:text-[#62c6a5]">Booking #{selectedBooking.bookingNumber}</p><h2 id="booking-request-details-title" className="mt-1 text-lg font-bold">Booking request details</h2></div><button type="button" onClick={() => setSelectedBooking(null)} aria-label="Close booking details" className="rounded-lg p-1.5 text-[#78918c] hover:bg-[#eaf8f3] dark:hover:bg-[#164c46]"><X size={17} /></button></div><div className="mt-5 grid gap-3 sm:grid-cols-2"><div className="rounded-lg bg-[#f8fcfb] p-3 dark:bg-[#16443f]"><p className="text-[8px] font-bold uppercase text-[#78918c]">Customer</p><p className="mt-1 text-[11px] font-bold">{selectedBooking.customer.name}</p><p className="mt-1 text-[9px] text-[#78918c]">{selectedBooking.customer.email || "Email not available"}</p></div><div className="rounded-lg bg-[#f8fcfb] p-3 dark:bg-[#16443f]"><p className="text-[8px] font-bold uppercase text-[#78918c]">Status</p><span className={`mt-1 inline-flex rounded-full border px-2 py-1 text-[8px] font-bold ${statusClass(selectedBooking.bookingStatus)}`}>{statusLabel(selectedBooking.bookingStatus)}</span></div><div className="rounded-lg bg-[#f8fcfb] p-3 dark:bg-[#16443f]"><p className="text-[8px] font-bold uppercase text-[#78918c]">Package</p><p className="mt-1 text-[11px] font-bold">{selectedBooking.packageName}</p><p className="mt-1 text-[9px] text-[#78918c]">{selectedBooking.category}</p></div><div className="rounded-lg bg-[#f8fcfb] p-3 dark:bg-[#16443f]"><p className="text-[8px] font-bold uppercase text-[#78918c]">Event</p><p className="mt-1 text-[11px] font-bold">{selectedBooking.eventType}</p><p className="mt-1 text-[9px] text-[#78918c]">{formatDate(selectedBooking.eventDate)} · {selectedBooking.guestCount ?? "—"} guests</p></div></div><div className="mt-3 rounded-lg bg-[#f8fcfb] p-3 dark:bg-[#16443f]"><p className="text-[8px] font-bold uppercase text-[#78918c]">Location</p><p className="mt-1 text-[10px]">{selectedBooking.eventLocation}</p><p className="mt-3 text-[8px] font-bold uppercase text-[#78918c]">Total amount</p><p className="mt-1 text-lg font-bold text-[#0d766a] dark:text-[#62c6a5]">{formatMoney(selectedBooking.totalAmount)}</p></div><div className="mt-5 flex justify-end gap-2"><button type="button" onClick={() => setSelectedBooking(null)} className="rounded-lg border border-[#c6ddd5] px-4 py-2.5 text-[10px] font-bold text-[#526d67] dark:border-[#31544b] dark:text-[#b8d0c7]">Close</button>{selectedBooking.bookingStatus === "pending" && <><button type="button" onClick={() => void handleStatus(selectedBooking, "rejected")} className="rounded-lg border border-[#efc7c7] px-4 py-2.5 text-[10px] font-bold text-[#a44747]">Reject</button><button type="button" onClick={() => void handleStatus(selectedBooking, "confirmed")} className="rounded-lg bg-[#145b59] px-4 py-2.5 text-[10px] font-bold text-white">Accept</button></>}</div></div></div>}
  </main>;
}
