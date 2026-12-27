"use client";

import {
  BadgeCheck,
  Building2,
  CalendarDays,
  ChevronRight,
  ClipboardList,
  CreditCard,
  Eye,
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
import { DashboardAccount, DashboardBackToHome } from "@/components/dashboard/dashboard-account";
import { useAuthSession } from "@/lib/auth-session";
import { fetchAdminBooking, fetchAdminBookings, markAdminBookingReportReviewed, type AdminBooking, type AdminBookingsResponse } from "@/lib/admin-bookings-api";
import { getUserFacingError, showError, showSuccess } from "@/lib/notifications/toast";

function formatMoney(value: number) {
  return `৳${value.toLocaleString("en-BD", { maximumFractionDigits: 0 })}`;
}

function formatDate(value: string | null) {
  if (!value) return "Not scheduled";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString("en-US", { day: "2-digit", month: "short", year: "numeric" });
}

function statusLabel(status: string) {
  return status.replaceAll("_", " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function statusClass(status: string) {
  if (["confirmed", "completed", "paid"].includes(status)) return "border-[#b9e6d7] bg-[#e9faf3] text-[#267267] dark:border-[#2d665c] dark:bg-[#164c46] dark:text-[#9de5cc]";
  if (["pending", "preparation", "in_progress", "unpaid"].includes(status)) return "border-[#f0dfb9] bg-[#fff8e9] text-[#a4772b] dark:border-[#755b2b] dark:bg-[#493c20] dark:text-[#f2ce7d]";
  if (["rejected", "cancelled", "failed"].includes(status)) return "border-[#efc7c7] bg-[#fff3f3] text-[#a44747] dark:border-[#754646] dark:bg-[#3d2424] dark:text-[#f2a9a9]";
  return "border-[#dcebe7] bg-[#f5fbf9] text-[#708c87] dark:border-[#31544b] dark:bg-[#16433f] dark:text-[#b8d0c7]";
}

function paymentLabel(status: string) {
  if (status === "unpaid") return "Awaiting";
  return statusLabel(status);
}

function Avatar({ booking, kind }: { booking: AdminBooking; kind: "customer" | "manager" }) {
  const person = booking[kind];
  return <span className="grid size-8 shrink-0 place-items-center overflow-hidden rounded-full border border-[#b9ddd3] bg-[#e0f4ed] text-[#0d766a] dark:border-[#39766c] dark:bg-[#1b574f] dark:text-[#9de5cc]">{person.image ? (
    // Profile images are hosted by ImgBB and arrive as runtime URLs.
    // eslint-disable-next-line @next/next/no-img-element
    <img src={person.image} alt={`${person.name} profile`} className="size-full object-cover" />
  ) : <UsersRound size={14} />}</span>;
}

function PackageImage({ booking }: { booking: AdminBooking }) {
  if (!booking.packageImage) return <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-[#e8f7f1] text-[#0d766a] dark:bg-[#164c46] dark:text-[#9de5cc]"><PackageCheck size={16} /></span>;
  return (
    // Package images are runtime URLs returned by the backend.
    // eslint-disable-next-line @next/next/no-img-element
    <img src={booking.packageImage} alt={booking.packageName} className="size-10 shrink-0 rounded-lg object-cover" />
  );
}

function SidebarItem({ label, icon: Icon, active = false, href, onClick }: { label: string; icon: typeof LayoutDashboard; active?: boolean; href?: string; onClick: () => void }) {
  const className = `flex items-center gap-3 rounded-lg px-3 py-2.5 text-[11px] font-semibold transition ${active ? "bg-[#145b59] text-white" : "text-[#526d67] hover:bg-[#eaf8f3] hover:text-[#0d766a] dark:text-[#afd0c6] dark:hover:bg-[#164c46] dark:hover:text-[#a9ead5]"}`;
  const content = <><Icon size={14} /><span>{label}</span>{!active && <ChevronRight className="ml-auto" size={13} />}</>;
  const resolvedHref = href || (label === "Manage Transactions" ? "/dashboard/admin/transactions" : undefined);
  if (resolvedHref) return <Link href={resolvedHref} onClick={onClick} className={className}>{content}</Link>;
  return <span aria-disabled="true" title="This admin module is not available yet" className={`${className} cursor-not-allowed opacity-80`}>{content}</span>;
}

function StatCard({ icon: Icon, label, value, helper }: { icon: typeof LayoutDashboard; label: string; value: number; helper: string }) {
  return <article className="rounded-xl border border-[#dce8e3] bg-white p-4 shadow-[0_8px_24px_rgba(20,91,89,.05)] dark:border-[#285951] dark:bg-[#16443f]"><div className="flex items-start justify-between gap-3"><span className="grid size-8 place-items-center rounded-lg bg-[#e8f7f1] text-[#0d766a] dark:bg-[#1d665c] dark:text-[#a9ead5]"><Icon size={15} /></span><span className="rounded-full bg-[#effaf6] px-2 py-1 text-[8px] font-bold text-[#3b9b83] dark:bg-[#1b574f] dark:text-[#9de5cc]">Live data</span></div><p className="mt-4 text-2xl font-bold tracking-[-.04em]">{value.toLocaleString()}</p><p className="mt-1 text-[10px] font-bold">{label}</p><p className="mt-1 text-[9px] text-[#78918c] dark:text-[#afd0c6]">{helper}</p></article>;
}

function BookingDetails({ booking, onClose }: { booking: AdminBooking; onClose: () => void }) {
  return <div className="fixed inset-0 z-50 grid place-items-center bg-[#062f2b]/45 p-4" role="dialog" aria-modal="true" aria-labelledby="admin-booking-details-title"><section className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-[#dce8e3] bg-white shadow-2xl dark:border-[#285951] dark:bg-[#103b37]"><div className="flex items-start justify-between gap-4 border-b border-[#edf3f1] p-5 dark:border-[#285951]"><div><p className="text-[9px] font-bold uppercase tracking-[.14em] text-[#0d766a] dark:text-[#62c6a5]">Booking details</p><h2 id="admin-booking-details-title" className="mt-1 text-lg font-bold">#{booking.bookingNumber}</h2><p className="mt-1 text-[10px] text-[#78918c] dark:text-[#afd0c6]">Created {formatDate(booking.createdAt)}</p></div><button type="button" onClick={onClose} aria-label="Close booking details" className="rounded-lg p-1.5 text-[#78918c] hover:bg-[#eaf8f3] dark:hover:bg-[#164c46]"><X size={18} /></button></div><div className="space-y-4 p-5"><div className="flex flex-wrap items-center gap-2"><span className={`rounded-full border px-2 py-1 text-[8px] font-bold ${statusClass(booking.bookingStatus)}`}>{statusLabel(booking.bookingStatus)}</span><span className={`rounded-full border px-2 py-1 text-[8px] font-bold ${statusClass(booking.paymentStatus)}`}>{paymentLabel(booking.paymentStatus)}</span></div><section className="rounded-xl border border-[#dce8e3] p-4 dark:border-[#285951]"><div className="flex items-center gap-3"><PackageImage booking={booking} /><div><h3 className="text-sm font-bold">{booking.packageName}</h3><p className="mt-1 text-[9px] text-[#78918c] dark:text-[#afd0c6]">{booking.category} · {booking.manager.businessName}</p></div></div><p className="mt-3 text-[10px] leading-5 text-[#526d67] dark:text-[#b8d0c7]">{booking.description || "No package description available."}</p>{booking.menuItems.length ? <div className="mt-3 grid gap-2 sm:grid-cols-2">{booking.menuItems.map((item, index) => <div key={`${item.name}-${index}`} className="rounded-lg bg-[#f0f8f5] p-2.5 dark:bg-[#0d3935]"><p className="text-[9px] font-bold">{item.name || "Menu item"}</p><p className="mt-1 text-[8px] text-[#78918c] dark:text-[#afd0c6]">{item.description || item.category || "Included item"}</p></div>)}</div> : null}</section><div className="grid gap-3 md:grid-cols-2"><section className="rounded-xl bg-[#f0f8f5] p-4 dark:bg-[#0d3935]"><h3 className="text-[10px] font-bold">Customer</h3><p className="mt-2 text-[10px] font-bold">{booking.customer.name}</p><p className="mt-1 break-all text-[9px] text-[#78918c] dark:text-[#afd0c6]">{booking.customer.email || "No email"}</p></section><section className="rounded-xl bg-[#f0f8f5] p-4 dark:bg-[#0d3935]"><h3 className="text-[10px] font-bold">Catering manager</h3><p className="mt-2 text-[10px] font-bold">{booking.manager.businessName}</p><p className="mt-1 text-[9px] text-[#78918c] dark:text-[#afd0c6]">{booking.manager.name} · {booking.manager.email || "No email"}</p></section></div><section className="rounded-xl border border-[#dce8e3] p-4 dark:border-[#285951]"><h3 className="text-[10px] font-bold">Event information</h3><div className="mt-3 grid gap-3 sm:grid-cols-2"><p className="text-[9px] text-[#78918c] dark:text-[#afd0c6]">Event type<strong className="mt-1 block text-[10px] text-[#193936] dark:text-[#eaf5f0]">{booking.eventType}</strong></p><p className="text-[9px] text-[#78918c] dark:text-[#afd0c6]">Event date<strong className="mt-1 block text-[10px] text-[#193936] dark:text-[#eaf5f0]">{formatDate(booking.eventDate)}</strong></p><p className="text-[9px] text-[#78918c] dark:text-[#afd0c6]">Location<strong className="mt-1 block text-[10px] text-[#193936] dark:text-[#eaf5f0]">{booking.eventLocation}</strong></p><p className="text-[9px] text-[#78918c] dark:text-[#afd0c6]">Guests<strong className="mt-1 block text-[10px] text-[#193936] dark:text-[#eaf5f0]">{booking.guestCount ?? "Not specified"}</strong></p></div><p className="mt-3 text-[9px] text-[#78918c] dark:text-[#afd0c6]">Special requirements<strong className="mt-1 block text-[10px] text-[#193936] dark:text-[#eaf5f0]">{booking.specialRequirements}</strong></p></section><section className="rounded-xl bg-[#f0f8f5] p-4 dark:bg-[#0d3935]"><div className="flex items-center justify-between gap-3"><span className="text-[10px] font-bold">Booking amount</span><strong className="text-base">{formatMoney(booking.totalAmount)}</strong></div><p className="mt-2 text-[9px] text-[#78918c] dark:text-[#afd0c6]">{formatMoney(booking.pricePerPerson)} per person × {booking.guestCount ?? 0} guests</p>{booking.payment && <p className="mt-2 text-[9px] text-[#78918c] dark:text-[#afd0c6]">Transaction: {booking.payment.transactionId || "Not available"} · {booking.payment.method || "Payment method not available"}</p>}</section></div></section></div>;
}

export default function AdminBookings() {
  const router = useRouter();
  const { user, signOut } = useAuthSession();
  const [dark, setDark] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [bookingNumber, setBookingNumber] = useState("");
  const [customerSearch, setCustomerSearch] = useState("");
  const [manager, setManager] = useState("all");
  const [bookingStatus, setBookingStatus] = useState("all");
  const [paymentStatus, setPaymentStatus] = useState("all");
  const [eventDate, setEventDate] = useState("");
  const [page, setPage] = useState(1);
  const [reloadToken, setReloadToken] = useState(0);
  const [response, setResponse] = useState<AdminBookingsResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [selectedBooking, setSelectedBooking] = useState<AdminBooking | null>(null);
  const [isDetailsLoading, setIsDetailsLoading] = useState(false);
  const [reviewingId, setReviewingId] = useState("");

  useEffect(() => {
    let active = true;
    const timer = window.setTimeout(() => {
      setIsLoading(true);
      setError("");
      fetchAdminBookings({ page, limit: 6, bookingNumber, customerSearch, manager, bookingStatus, paymentStatus, eventDate }).then((result) => {
        if (active) setResponse(result);
      }).catch((requestError: unknown) => {
        if (active) {
          const message = getUserFacingError(requestError, "Unable to load platform bookings.");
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
  }, [bookingNumber, bookingStatus, customerSearch, eventDate, manager, page, paymentStatus, reloadToken]);

  async function openBooking(booking: AdminBooking) {
    setIsDetailsLoading(true);
    try {
      const result = await fetchAdminBooking(booking.id);
      setSelectedBooking(result.data);
    } catch (requestError: unknown) {
      const message = getUserFacingError(requestError, "Unable to load booking details.");
      setError(message);
      showError(message);
    } finally {
      setIsDetailsLoading(false);
    }
  }

  async function markReviewed(bookingId: string) {
    setReviewingId(bookingId);
    try {
      const result = await markAdminBookingReportReviewed(bookingId);
      setNotice(result.message);
      showSuccess(result.message || "Booking report marked as reviewed.");
      setReloadToken((current) => current + 1);
    } catch (requestError: unknown) {
      const message = getUserFacingError(requestError, "Unable to mark the report as reviewed.");
      setError(message);
      showError(message);
    } finally {
      setReviewingId("");
    }
  }

  async function handleSignOut() {
    await signOut();
    router.push("/");
    router.refresh();
  }

  function clearFilters() {
    setBookingNumber("");
    setCustomerSearch("");
    setManager("all");
    setBookingStatus("all");
    setPaymentStatus("all");
    setEventDate("");
    setPage(1);
  }

  const bookings = response?.data || [];
  const pagination = response?.pagination || { totalBookings: 0, currentPage: 1, totalPages: 0, limit: 6 };
  const firstRecord = bookings.length ? ((pagination.currentPage - 1) * pagination.limit) + 1 : 0;
  const lastRecord = bookings.length ? firstRecord + bookings.length - 1 : 0;
  const filters = response?.filters || { managers: [] };

  return <main className={`caterza-dashboard ${dark ? "dark min-h-screen bg-[#102625] text-[#eaf5f0]" : "min-h-screen bg-[#f2f8f7] text-[#193936]"}`}><div className="flex min-h-screen">
    {mobileOpen && <button type="button" aria-label="Close admin menu" onClick={() => setMobileOpen(false)} className="fixed inset-0 z-30 bg-[#062f2b]/40 lg:hidden" />}
    <aside className={`fixed inset-y-0 left-0 z-40 flex w-64 shrink-0 flex-col border-r border-[#dce8e3] bg-white px-4 py-5 transition-transform dark:border-[#285951] dark:bg-[#103b37] lg:static lg:translate-x-0 ${mobileOpen ? "translate-x-0" : "-translate-x-full"}`}><div className="flex items-center justify-between px-2"><div><BrandLogo dark={dark} priority /><p className="ml-10 mt-0.5 text-[9px] font-bold uppercase tracking-[.14em] text-[#0d766a] dark:text-[#62c6a5]">Admin portal</p></div><button type="button" onClick={() => setMobileOpen(false)} aria-label="Close admin menu" className="rounded-lg p-1.5 text-[#6f9189] lg:hidden"><X size={18} /></button></div><nav className="mt-8 space-y-1" aria-label="Admin dashboard navigation"><SidebarItem href="/dashboard/admin" label="Dashboard" icon={LayoutDashboard} onClick={() => setMobileOpen(false)} /><SidebarItem href="/dashboard/admin/managers" label="Manage Managers" icon={UsersRound} onClick={() => setMobileOpen(false)} /><SidebarItem href="/dashboard/admin/customers" label="Manage Customers" icon={UsersRound} onClick={() => setMobileOpen(false)} /><SidebarItem href="/dashboard/admin/packages" label="Manage Packages" icon={PackageCheck} onClick={() => setMobileOpen(false)} /><SidebarItem href="/dashboard/admin/categories" label="Manage Categories" icon={Building2} onClick={() => setMobileOpen(false)} /><SidebarItem href="/dashboard/admin/bookings" label="Manage Bookings" icon={CalendarDays} active onClick={() => setMobileOpen(false)} /><SidebarItem label="Manage Transactions" icon={CreditCard} onClick={() => setMobileOpen(false)} /></nav><div className="mt-auto space-y-1"><DashboardBackToHome dark={dark} /><button type="button" onClick={handleSignOut} className="flex items-center gap-3 px-3 py-2.5 text-[11px] font-semibold text-[#b14f4f] transition hover:text-[#8e3030]"><ChevronRight className="rotate-180" size={14} /> Logout</button></div></aside>
    <div className="min-w-0 flex-1"><header className="relative z-20 border-b border-[#dce8e3] bg-white/95 px-5 py-3 dark:border-[#285951] dark:bg-[#092f2c]/95 lg:px-8"><div className="flex items-center justify-between gap-4"><button type="button" onClick={() => setMobileOpen(true)} aria-label="Open admin menu" className="rounded-lg p-2 text-[#0d766a] lg:hidden"><Menu size={20} /></button><div className="min-w-0"><h1 className="truncate text-base font-bold tracking-[-.02em] sm:text-lg">Manage All Bookings</h1><p className="truncate text-[10px] text-[#78918c] dark:text-[#afd0c6]">Monitor customer bookings and catering events across the platform.</p></div><div className="ml-auto flex items-center gap-2"><button type="button" onClick={() => setDark(!dark)} aria-label="Toggle color theme" className="grid size-8 place-items-center rounded-lg border border-[#d7ebe5] text-[#0d766a] dark:border-[#2d625b] dark:text-[#a9ead5]">{dark ? <Sun size={14} /> : <Moon size={14} />}</button><DashboardAccount name={user?.name || "Admin"} email={user?.email} image={user?.image} role={user?.role || "admin"} dark={dark} /></div></div></header><section className="px-5 py-6 lg:px-8 lg:py-8"><p className="text-[9px] font-bold uppercase tracking-[.15em] text-[#0d766a] dark:text-[#62c6a5]">Platform operations</p><h2 className="mt-1 text-2xl font-bold tracking-[-.04em] sm:text-3xl">Manage All Bookings</h2><p className="mt-2 text-[11px] text-[#78918c] dark:text-[#afd0c6]">Monitor customer bookings and catering events across the platform.</p>{notice && <div className="mt-4 flex items-center justify-between gap-3 rounded-lg border border-[#b9e6d7] bg-[#e9faf3] px-3 py-2 text-[10px] font-semibold text-[#267267] dark:border-[#2d665c] dark:bg-[#164c46] dark:text-[#9de5cc]"><span>{notice}</span><button type="button" onClick={() => setNotice("")} aria-label="Dismiss notification"><X size={14} /></button></div>}<div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4"><StatCard icon={CalendarDays} label="Total Bookings" value={response?.stats.totalBookings || 0} helper="All platform orders" /><StatCard icon={ClipboardList} label="Pending Bookings" value={response?.stats.pendingBookings || 0} helper="Awaiting manager review" /><StatCard icon={BadgeCheck} label="Confirmed Bookings" value={response?.stats.confirmedBookings || 0} helper="Scheduled and active" /><StatCard icon={ShieldCheck} label="Completed Events" value={response?.stats.completedEvents || 0} helper="Delivered across platform" /></div><section className="mt-6 rounded-xl border border-[#dce8e3] bg-white p-3 shadow-[0_8px_24px_rgba(20,91,89,.05)] dark:border-[#285951] dark:bg-[#16443f]"><div className="grid gap-2 lg:grid-cols-3"><label className="relative"><span className="sr-only">Booking number</span><Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#86a49d]" /><input value={bookingNumber} onChange={(event) => { setBookingNumber(event.target.value); setPage(1); }} placeholder="Booking number..." className="w-full rounded-lg border border-[#dce8e3] bg-[#f8fcfb] py-2.5 pl-9 pr-3 text-[10px] outline-none focus:border-[#62c6a5] dark:border-[#285951] dark:bg-[#0d3935]" /></label><label className="relative"><span className="sr-only">Customer name</span><UsersRound size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#86a49d]" /><input value={customerSearch} onChange={(event) => { setCustomerSearch(event.target.value); setPage(1); }} placeholder="Search customer..." className="w-full rounded-lg border border-[#dce8e3] bg-[#f8fcfb] py-2.5 pl-9 pr-3 text-[10px] outline-none focus:border-[#62c6a5] dark:border-[#285951] dark:bg-[#0d3935]" /></label><label className="relative"><span className="sr-only">Catering manager</span><select value={manager} onChange={(event) => { setManager(event.target.value); setPage(1); }} className="w-full appearance-none rounded-lg border border-[#dce8e3] bg-[#f8fcfb] px-3 py-2.5 pr-8 text-[10px] outline-none focus:border-[#62c6a5] dark:border-[#285951] dark:bg-[#0d3935]"><option value="all">All managers</option>{filters.managers.map((item) => <option key={item.id} value={item.id}>{item.businessName}</option>)}</select><Filter size={13} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#78918c]" /></label><label className="relative"><span className="sr-only">Booking status</span><select value={bookingStatus} onChange={(event) => { setBookingStatus(event.target.value); setPage(1); }} className="w-full appearance-none rounded-lg border border-[#dce8e3] bg-[#f8fcfb] px-3 py-2.5 pr-8 text-[10px] outline-none focus:border-[#62c6a5] dark:border-[#285951] dark:bg-[#0d3935]"><option value="all">All statuses</option>{["pending", "confirmed", "preparation", "in_progress", "completed", "rejected", "cancelled"].map((item) => <option key={item} value={item}>{statusLabel(item)}</option>)}</select><Filter size={13} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#78918c]" /></label><label className="relative"><span className="sr-only">Payment status</span><select value={paymentStatus} onChange={(event) => { setPaymentStatus(event.target.value); setPage(1); }} className="w-full appearance-none rounded-lg border border-[#dce8e3] bg-[#f8fcfb] px-3 py-2.5 pr-8 text-[10px] outline-none focus:border-[#62c6a5] dark:border-[#285951] dark:bg-[#0d3935]"><option value="all">All payments</option>{["unpaid", "pending", "paid", "failed", "refunded"].map((item) => <option key={item} value={item}>{paymentLabel(item)}</option>)}</select><Filter size={13} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#78918c]" /></label><label className="relative"><span className="sr-only">Event date</span><CalendarDays size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#86a49d]" /><input type="date" value={eventDate} onChange={(event) => { setEventDate(event.target.value); setPage(1); }} className="w-full rounded-lg border border-[#dce8e3] bg-[#f8fcfb] py-2.5 pl-9 pr-3 text-[10px] outline-none focus:border-[#62c6a5] dark:border-[#285951] dark:bg-[#0d3935]" /></label><button type="button" onClick={clearFilters} className="rounded-lg border border-[#c6ddd5] px-3 py-2.5 text-[10px] font-bold text-[#526d67] dark:border-[#31544b] dark:text-[#b8d0c7]">Clear filters</button></div></section>{error && <div className="mt-4 flex items-center justify-between gap-3 rounded-lg border border-[#efc7c7] bg-[#fff3f3] px-3 py-2 text-[10px] font-semibold text-[#a44747] dark:border-[#754646] dark:bg-[#3d2424] dark:text-[#f2a9a9]"><span>{error}</span><button type="button" onClick={() => setReloadToken((current) => current + 1)} className="font-bold underline">Retry</button></div>}<div className="mt-5 flex flex-wrap items-center justify-between gap-2 text-[10px] text-[#78918c] dark:text-[#afd0c6]"><span>Showing {firstRecord}-{lastRecord} of {pagination.totalBookings} bookings</span><span>Page {pagination.currentPage} of {Math.max(pagination.totalPages, 1)}</span></div>{isLoading ? <div className="mt-3 overflow-hidden rounded-xl border border-[#dce8e3] bg-white dark:border-[#285951] dark:bg-[#103b37]"><div className="h-12 animate-pulse bg-[#edf5f2] dark:bg-[#16443f]" /><div className="space-y-2 p-4">{[1, 2, 3, 4, 5, 6].map((item) => <div key={item} className="h-14 animate-pulse rounded-lg bg-[#edf5f2] dark:bg-[#16443f]" />)}</div></div> : bookings.length ? <section className="overflow-hidden rounded-xl border border-[#dce8e3] bg-white shadow-[0_8px_24px_rgba(20,91,89,.05)] dark:border-[#285951] dark:bg-[#103b37]"><div className="overflow-x-auto"><table className="w-full min-w-[1080px] text-left text-[9px]"><thead className="bg-[#f8fcfb] text-[8px] font-bold uppercase tracking-[.08em] text-[#8aa39d] dark:bg-[#16443f]"><tr><th className="px-4 py-3">Booking #</th><th className="px-4 py-3">Customer</th><th className="px-4 py-3">Manager</th><th className="px-4 py-3">Package</th><th className="px-4 py-3">Date</th><th className="px-4 py-3">Guests</th><th className="px-4 py-3">Total</th><th className="px-4 py-3">Booking</th><th className="px-4 py-3">Payment</th><th className="px-4 py-3">Actions</th></tr></thead><tbody>{bookings.map((booking) => <tr key={booking.id} className="border-t border-[#edf3f1] align-middle dark:border-[#285951]"><td className="px-4 py-3 font-bold text-[#0d766a] dark:text-[#62c6a5]">{booking.bookingNumber}</td><td className="px-4 py-3"><div className="flex items-center gap-2"><Avatar booking={booking} kind="customer" /><span className="max-w-[110px] font-bold">{booking.customer.name}</span></div></td><td className="px-4 py-3"><div className="flex items-center gap-2"><Avatar booking={booking} kind="manager" /><span className="max-w-[120px]">{booking.manager.businessName}</span></div></td><td className="px-4 py-3"><div className="flex items-center gap-2"><PackageImage booking={booking} /><span className="max-w-[130px] font-semibold">{booking.packageName}</span></div></td><td className="px-4 py-3">{formatDate(booking.eventDate)}</td><td className="px-4 py-3">{booking.guestCount ?? "—"}</td><td className="px-4 py-3 font-bold">{formatMoney(booking.totalAmount)}</td><td className="px-4 py-3"><span className={`rounded-full border px-2 py-1 text-[8px] font-bold ${statusClass(booking.bookingStatus)}`}>{statusLabel(booking.bookingStatus)}</span></td><td className="px-4 py-3"><span className={`rounded-full border px-2 py-1 text-[8px] font-bold ${statusClass(booking.paymentStatus)}`}>{paymentLabel(booking.paymentStatus)}</span></td><td className="px-4 py-3"><button type="button" onClick={() => void openBooking(booking)} disabled={isDetailsLoading} className="inline-flex items-center gap-1 rounded-md border border-[#c6ddd5] px-2 py-1.5 text-[8px] font-bold text-[#0d766a] disabled:opacity-50 dark:border-[#31544b] dark:text-[#9de5cc]"><Eye size={11} /> View</button></td></tr>)}</tbody></table></div><div className="space-y-3 p-3 md:hidden">{bookings.map((booking) => <article key={booking.id} className="rounded-lg border border-[#dce8e3] p-3 dark:border-[#285951]"><div className="flex items-start justify-between gap-2"><div><p className="text-[10px] font-bold text-[#0d766a] dark:text-[#62c6a5]">{booking.bookingNumber}</p><p className="mt-1 text-[10px] font-bold">{booking.customer.name}</p></div><span className={`rounded-full border px-2 py-1 text-[8px] font-bold ${statusClass(booking.bookingStatus)}`}>{statusLabel(booking.bookingStatus)}</span></div><div className="mt-3 flex items-center gap-2"><PackageImage booking={booking} /><div><p className="text-[10px] font-semibold">{booking.packageName}</p><p className="mt-1 text-[9px] text-[#78918c] dark:text-[#afd0c6]">{booking.manager.businessName} · {formatDate(booking.eventDate)}</p></div></div><div className="mt-3 flex items-center justify-between text-[10px]"><strong>{formatMoney(booking.totalAmount)}</strong><span className={`rounded-full border px-2 py-1 text-[8px] font-bold ${statusClass(booking.paymentStatus)}`}>{paymentLabel(booking.paymentStatus)}</span></div><button type="button" onClick={() => void openBooking(booking)} className="mt-3 w-full rounded-md border border-[#c6ddd5] px-2 py-2 text-[9px] font-bold text-[#0d766a] dark:border-[#31544b] dark:text-[#9de5cc]">View details</button></article>)}</div></section> : <section className="rounded-xl border border-dashed border-[#b9ddd3] bg-white px-6 py-16 text-center dark:border-[#39766c] dark:bg-[#103b37]"><CalendarDays size={26} className="mx-auto text-[#0d766a] dark:text-[#62c6a5]" /><p className="mt-3 text-sm font-bold">No bookings found</p><p className="mt-1 text-[11px] text-[#78918c] dark:text-[#afd0c6]">Try clearing the filters or choose another booking status.</p></section>}<div className="mt-4 flex items-center justify-end gap-2"><button type="button" disabled={pagination.currentPage <= 1 || isLoading} onClick={() => setPage((current) => current - 1)} className="rounded-lg border border-[#c6ddd5] px-3 py-2 text-[10px] font-bold text-[#526d67] disabled:cursor-not-allowed disabled:opacity-40 dark:border-[#31544b] dark:text-[#b8d0c7]">Previous</button><button type="button" disabled={pagination.currentPage >= pagination.totalPages || isLoading} onClick={() => setPage((current) => current + 1)} className="rounded-lg bg-[#145b59] px-3 py-2 text-[10px] font-bold text-white disabled:cursor-not-allowed disabled:opacity-40">Next</button></div><section className="mt-5 overflow-hidden rounded-xl border border-[#eadfbd] bg-[#fffdf7] dark:border-[#6b572b] dark:bg-[#3a321f]"><div className="flex items-center justify-between gap-3 border-b border-[#f1e9ce] px-4 py-3 dark:border-[#6b572b]"><div><h2 className="text-[12px] font-bold">Reported Issues &amp; Suspicious Activities</h2><p className="mt-1 text-[9px] text-[#78918c] dark:text-[#d7c89c]">Review booking reports stored by the platform.</p></div><span className="text-[9px] font-bold text-[#a4772b]">{response?.reportedIssues.length || 0} active reports</span></div>{response?.reportedIssues.length ? <div className="divide-y divide-[#f1e9ce] dark:divide-[#6b572b]">{response.reportedIssues.map((report) => <div key={report.id} className="flex flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between"><div><p className="text-[10px] font-bold">{report.bookingNumber} <span className="ml-1 font-normal text-[#78918c] dark:text-[#d7c89c]">reported by {report.reportedBy}</span></p><p className="mt-1 text-[9px] text-[#526d67] dark:text-[#e4d8b5]">{report.reason}</p></div><div className="flex gap-2"><button type="button" onClick={() => { const booking = bookings.find((item) => item.id === report.bookingId); if (booking) void openBooking(booking); }} className="rounded-md border border-[#d9c994] px-2 py-1.5 text-[8px] font-bold text-[#7c6326] dark:border-[#8b7131] dark:text-[#f0d995]">Inspect</button><button type="button" onClick={() => void markReviewed(report.bookingId)} disabled={reviewingId === report.bookingId} className="rounded-md bg-[#145b59] px-2 py-1.5 text-[8px] font-bold text-white disabled:opacity-50">{reviewingId === report.bookingId ? "Saving" : "Mark reviewed"}</button></div></div>)}</div> : <div className="px-4 py-8 text-center text-[10px] text-[#78918c] dark:text-[#d7c89c]">No active reports or suspicious activities.</div>}</section></section></div>
  </div>{selectedBooking && <BookingDetails booking={selectedBooking} onClose={() => setSelectedBooking(null)} />}</main>;
}
