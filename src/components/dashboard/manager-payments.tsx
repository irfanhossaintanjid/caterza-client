"use client";

import {
  Building2,
  CalendarDays,
  CheckCircle2,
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
  WalletCards,
  X,
} from "lucide-react/dist/cjs/lucide-react.js";
import Link from "next/link";
import { useEffect, useState } from "react";
import BrandLogo from "@/components/shared/brand-logo";
import { DashboardAccount, DashboardBackToHome } from "@/components/dashboard/dashboard-account";
import { useAuthSession } from "@/lib/auth-session";
import { getUserFacingError, showError } from "@/lib/notifications/toast";
import { fetchManagerPayments, type ManagerBooking, type ManagerPayment, type ManagerPaymentStats, type ManagerPaymentsQuery } from "@/lib/manager-dashboard-api";
import { useRouter } from "next/navigation";

const inputClass = "h-9 w-full rounded-lg border border-[#dce8e3] bg-[#f8fcfb] px-3 text-[10px] text-[#193936] outline-none transition placeholder:text-[#9bb2ad] focus:border-[#62c6a5] focus:ring-2 focus:ring-[#d9f4eb] dark:border-[#285951] dark:bg-[#103b37] dark:text-[#eaf5f0] dark:placeholder:text-[#789f96] dark:focus:border-[#62c6a5] dark:focus:ring-[#1d665c]";
const labelClass = "mb-1.5 block text-[9px] font-bold text-[#526d67] dark:text-[#b8d0c7]";

function formatMoney(amount: number) {
  return `৳${amount.toLocaleString("en-BD", { maximumFractionDigits: 0 })}`;
}

function formatDate(value: string | null) {
  if (!value) return "Not available";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

function statusLabel(status: string) {
  return status.replaceAll("_", " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function statusClass(status: string) {
  if (["paid", "refunded"].includes(status)) return "border-[#b9e6d7] bg-[#e9faf3] text-[#267267] dark:border-[#2d665c] dark:bg-[#164c46] dark:text-[#9de5cc]";
  if (status === "pending") return "border-[#f0dfb9] bg-[#fff8e9] text-[#a4772b] dark:border-[#755b2b] dark:bg-[#493c20] dark:text-[#f2ce7d]";
  return "border-[#efc7c7] bg-[#fff3f3] text-[#a44747] dark:border-[#754646] dark:bg-[#3d2424] dark:text-[#f2a9a9]";
}

function SidebarLink({ href, label, icon: Icon, active, onClick }: { href: string; label: string; icon: typeof LayoutDashboard; active?: boolean; onClick: () => void }) {
  return <Link href={href} onClick={onClick} className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-[11px] font-semibold transition ${active ? "bg-[#145b59] text-white" : "text-[#526d67] hover:bg-[#eaf8f3] hover:text-[#0d766a] dark:text-[#afd0c6] dark:hover:bg-[#164c46] dark:hover:text-[#a9ead5]"}`}>
    <Icon size={14} /><span>{label}</span>{!active && <ChevronRight className="ml-auto" size={13} />}
  </Link>;
}

function StatCard({ label, value, icon: Icon, tone = "default" }: { label: string; value: string | number; icon: typeof WalletCards; tone?: "default" | "warning" }) {
  const iconClass = tone === "warning" ? "bg-[#fff5dd] text-[#a4772b] dark:bg-[#493c20] dark:text-[#f2ce7d]" : "bg-[#e8f7f1] text-[#0d766a] dark:bg-[#1d665c] dark:text-[#a9ead5]";
  return <article className="rounded-xl border border-[#dce8e3] bg-white p-4 shadow-[0_8px_24px_rgba(20,91,89,.05)] dark:border-[#285951] dark:bg-[#16443f]"><div className="flex items-start justify-between gap-3"><span className={`grid size-8 place-items-center rounded-lg ${iconClass}`}><Icon size={15} /></span><span className="rounded-full bg-[#effaf6] px-2 py-1 text-[8px] font-bold text-[#3b9b83] dark:bg-[#1b574f] dark:text-[#9de5cc]">All time</span></div><p className="mt-4 text-xl font-bold tracking-[-.04em]">{value}</p><p className="mt-1 text-[10px] font-bold">{label}</p></article>;
}

function AwaitingPaymentSection({ events }: { events: ManagerBooking[] }) {
  return <section className="overflow-hidden rounded-xl border border-[#dce8e3] bg-white shadow-[0_8px_24px_rgba(20,91,89,.05)] dark:border-[#285951] dark:bg-[#103b37]"><div className="border-b border-[#edf3f1] px-4 py-4 dark:border-[#285951]"><h2 className="text-sm font-bold">Completed Events Awaiting Payment</h2><p className="mt-1 text-[10px] text-[#78918c] dark:text-[#afd0c6]">Excluded from received revenue until customer payment verification completes.</p></div>{events.length === 0 ? <div className="px-6 py-10 text-center text-[10px] text-[#78918c] dark:text-[#afd0c6]">No completed events are awaiting payment.</div> : <><div className="hidden overflow-x-auto md:block"><table className="w-full min-w-[720px] text-left text-[9px]"><thead className="bg-[#f8fcfb] text-[8px] font-bold uppercase tracking-[.08em] text-[#8aa39d] dark:bg-[#16443f]"><tr><th className="px-3 py-3">Booking ID</th><th className="px-3 py-3">Customer name</th><th className="px-3 py-3">Package name</th><th className="px-3 py-3">Event date</th><th className="px-3 py-3">Total booking amount</th><th className="px-3 py-3">Payment status</th></tr></thead><tbody>{events.map((event) => <tr key={event._id} className="border-t border-[#edf3f1] dark:border-[#285951]"><td className="px-3 py-3 font-semibold">{event.bookingNumber}</td><td className="px-3 py-3 font-semibold">{event.customer.name}</td><td className="px-3 py-3">{event.packageName}</td><td className="px-3 py-3">{formatDate(event.eventDate)}</td><td className="px-3 py-3 font-semibold">{formatMoney(event.totalAmount)}</td><td className="px-3 py-3"><span className="rounded-full border border-[#f0dfb9] bg-[#fff8e9] px-2 py-1 text-[8px] font-bold text-[#a4772b] dark:border-[#755b2b] dark:bg-[#493c20] dark:text-[#f2ce7d]">Awaiting Payment</span></td></tr>)}</tbody></table></div><div className="space-y-3 p-3 md:hidden">{events.map((event) => <article key={event._id} className="rounded-lg border border-[#dce8e3] p-3 dark:border-[#285951]"><div className="flex items-start justify-between gap-2"><div><p className="text-[10px] font-bold">{event.bookingNumber}</p><p className="mt-1 text-[9px] text-[#78918c]">{event.customer.name} · {event.packageName}</p></div><span className="rounded-full border border-[#f0dfb9] bg-[#fff8e9] px-2 py-1 text-[8px] font-bold text-[#a4772b]">Awaiting</span></div><div className="mt-3 flex items-center justify-between text-[9px] text-[#78918c]"><span>{formatDate(event.eventDate)}</span><strong className="text-[#193936] dark:text-[#eaf5f0]">{formatMoney(event.totalAmount)}</strong></div></article>)}</div></>}</section>;
}

function PaymentTransactions({ payments, onDetails }: { payments: ManagerPayment[]; onDetails: (payment: ManagerPayment) => void }) {
  if (payments.length === 0) return <section className="mt-5 rounded-xl border border-dashed border-[#b9ddd3] bg-white px-6 py-16 text-center dark:border-[#39766c] dark:bg-[#103b37]"><CreditCard size={24} className="mx-auto text-[#0d766a] dark:text-[#62c6a5]" /><p className="mt-3 text-sm font-bold">No payment transactions found</p><p className="mt-1 text-[11px] text-[#78918c] dark:text-[#afd0c6]">Verified payment records will appear here.</p></section>;
  return <section className="mt-5 overflow-hidden rounded-xl border border-[#dce8e3] bg-white shadow-[0_8px_24px_rgba(20,91,89,.05)] dark:border-[#285951] dark:bg-[#103b37]"><div className="border-b border-[#edf3f1] px-4 py-4 dark:border-[#285951]"><h2 className="text-sm font-bold">Payment Transactions</h2></div><div className="hidden overflow-x-auto md:block"><table className="w-full min-w-[900px] text-left text-[9px]"><thead className="bg-[#f8fcfb] text-[8px] font-bold uppercase tracking-[.08em] text-[#8aa39d] dark:bg-[#16443f]"><tr><th className="px-3 py-3">Transaction ID</th><th className="px-3 py-3">Booking ID</th><th className="px-3 py-3">Customer</th><th className="px-3 py-3">Amount</th><th className="px-3 py-3">Method</th><th className="px-3 py-3">Date</th><th className="px-3 py-3">Status</th><th className="px-3 py-3 text-right">Action</th></tr></thead><tbody>{payments.map((payment) => <tr key={payment._id} className="border-t border-[#edf3f1] dark:border-[#285951]"><td className="px-3 py-3 font-semibold">{payment.transactionId}</td><td className="px-3 py-3">{payment.bookingNumber}</td><td className="px-3 py-3 font-semibold">{payment.customer.name}</td><td className="px-3 py-3 font-semibold">{formatMoney(payment.amount)}</td><td className="px-3 py-3">{payment.paymentMethod}</td><td className="px-3 py-3">{formatDate(payment.paymentDate)}</td><td className="px-3 py-3"><span className={`rounded-full border px-2 py-1 text-[8px] font-bold ${statusClass(payment.status)}`}>{statusLabel(payment.status)}</span></td><td className="px-3 py-3 text-right"><button type="button" onClick={() => onDetails(payment)} className="inline-flex items-center gap-1 rounded-lg border border-[#dce8e3] px-2.5 py-2 text-[9px] font-bold text-[#526d67] dark:border-[#31544b] dark:text-[#b8d0c7]"><Eye size={11} /> View Details</button></td></tr>)}</tbody></table></div><div className="space-y-3 p-3 md:hidden">{payments.map((payment) => <article key={payment._id} className="rounded-lg border border-[#dce8e3] p-3 dark:border-[#285951]"><div className="flex items-start justify-between gap-2"><div><p className="text-[10px] font-bold">{payment.transactionId}</p><p className="mt-1 text-[9px] text-[#78918c]">{payment.bookingNumber} · {payment.customer.name}</p></div><span className={`rounded-full border px-2 py-1 text-[8px] font-bold ${statusClass(payment.status)}`}>{statusLabel(payment.status)}</span></div><div className="mt-3 grid grid-cols-3 gap-2 text-[9px] text-[#78918c]"><span><strong className="block text-[8px] uppercase">Amount</strong>{formatMoney(payment.amount)}</span><span><strong className="block text-[8px] uppercase">Method</strong>{payment.paymentMethod}</span><span><strong className="block text-[8px] uppercase">Date</strong>{formatDate(payment.paymentDate)}</span></div><button type="button" onClick={() => onDetails(payment)} className="mt-3 w-full rounded-lg border border-[#dce8e3] py-2 text-[9px] font-bold text-[#526d67] dark:border-[#31544b] dark:text-[#b8d0c7]">View Details</button></article>)}</div></section>;
}

export default function ManagerPayments() {
  const router = useRouter();
  const { user, signOut } = useAuthSession();
  const [dark, setDark] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [payments, setPayments] = useState<ManagerPayment[]>([]);
  const [awaitingEvents, setAwaitingEvents] = useState<ManagerBooking[]>([]);
  const [stats, setStats] = useState<ManagerPaymentStats>({ totalRevenueReceived: 0, successfulTransactions: 0, pendingPayments: 0, completedEventsAwaitingPayment: 0 });
  const [pagination, setPagination] = useState({ totalPayments: 0, currentPage: 1, totalPages: 0, limit: 10 });
  const [filters, setFilters] = useState<ManagerPaymentsQuery>({ search: "", status: "", paymentDate: "", sort: "newest" });
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedPayment, setSelectedPayment] = useState<ManagerPayment | null>(null);

  useEffect(() => {
    let active = true;
    const timeout = window.setTimeout(() => {
      setIsLoading(true);
      setError("");
      fetchManagerPayments({ ...filters, page, limit: 10 }).then((response) => {
        if (!active) return;
        setPayments(response.data);
        setAwaitingEvents(response.awaitingPaymentEvents);
        setStats(response.stats);
        setPagination(response.pagination);
      }).catch((requestError: unknown) => {
        if (active) {
          const message = getUserFacingError(requestError, "Unable to load manager payments.");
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

  function updateFilter(field: keyof ManagerPaymentsQuery, value: string) {
    setPage(1);
    setFilters((current) => ({ ...current, [field]: value }));
  }

  function clearFilters() {
    setPage(1);
    setFilters({ search: "", status: "", paymentDate: "", sort: "newest" });
  }

  return <main className={`caterza-dashboard ${dark ? "dark min-h-screen bg-[#102625] text-[#eaf5f0]" : "min-h-screen bg-[#f2f8f7] text-[#193936]"}`}>
    <div className="flex min-h-screen">
      {mobileOpen && <button type="button" aria-label="Close manager menu" onClick={() => setMobileOpen(false)} className="fixed inset-0 z-30 bg-[#062f2b]/40 lg:hidden" />}
      <aside className={`fixed inset-y-0 left-0 z-40 flex w-64 shrink-0 flex-col border-r border-[#dce8e3] bg-white px-4 py-5 transition-transform dark:border-[#285951] dark:bg-[#103b37] lg:static lg:translate-x-0 ${mobileOpen ? "translate-x-0" : "-translate-x-full"}`}><div className="flex items-center justify-between px-2"><div><BrandLogo dark={dark} priority /><p className="ml-10 mt-0.5 text-[9px] font-bold uppercase tracking-[.14em] text-[#0d766a] dark:text-[#62c6a5]">Manager portal</p></div><button type="button" onClick={() => setMobileOpen(false)} aria-label="Close menu" className="rounded-lg p-1.5 text-[#6f9189] lg:hidden"><X size={18} /></button></div><nav className="mt-8 space-y-1" aria-label="Manager dashboard navigation"><SidebarLink href="/dashboard/manager" label="Dashboard" icon={LayoutDashboard} onClick={() => setMobileOpen(false)} /><SidebarLink href="/dashboard/manager/packages" label="My Packages" icon={PackageCheck} onClick={() => setMobileOpen(false)} /><SidebarLink href="/dashboard/manager/booking-requests" label="Booking Requests" icon={ClipboardList} onClick={() => setMobileOpen(false)} /><SidebarLink href="/dashboard/manager/events" label="Events" icon={CalendarDays} onClick={() => setMobileOpen(false)} /><SidebarLink href="/dashboard/manager/payments" label="Payments" icon={CreditCard} active onClick={() => setMobileOpen(false)} /><SidebarLink href="/dashboard/manager/profile" label="Business Profile" icon={Building2} onClick={() => setMobileOpen(false)} /></nav><div className="mt-auto space-y-1"><DashboardBackToHome dark={dark} /><button type="button" onClick={handleSignOut} className="flex items-center gap-3 px-3 py-2.5 text-[11px] font-semibold text-[#b14f4f] transition hover:text-[#8e3030]"><ChevronRight className="rotate-180" size={14} /> Logout</button></div></aside>
      <div className="min-w-0 flex-1"><header className="relative z-20 border-b border-[#dce8e3] bg-white/95 px-5 py-3 dark:border-[#285951] dark:bg-[#092f2c]/95 lg:px-8"><div className="flex items-center justify-between gap-4"><button type="button" onClick={() => setMobileOpen(true)} aria-label="Open manager menu" className="rounded-lg p-2 text-[#0d766a] lg:hidden"><Menu size={20} /></button><div className="min-w-0"><h1 className="truncate text-base font-bold tracking-[-.02em] sm:text-lg">Payments &amp; Revenue</h1><p className="truncate text-[10px] text-[#78918c] dark:text-[#afd0c6]">{user?.name || "Manager"} · Manager Portal</p></div><div className="ml-auto flex items-center gap-2"><button type="button" onClick={() => setDark(!dark)} aria-label="Toggle color theme" className="grid size-8 place-items-center rounded-lg border border-[#d7ebe5] text-[#0d766a] dark:border-[#2d625b] dark:text-[#a9ead5]">{dark ? <Sun size={14} /> : <Moon size={14} />}</button><DashboardAccount name={user?.name || "Manager"} email={user?.email} image={user?.image} role={user?.role || "manager"} dark={dark} /></div></div></header><section className="px-5 py-6 lg:px-8 lg:py-8"><div><p className="text-[9px] font-bold uppercase tracking-[.15em] text-[#0d766a] dark:text-[#62c6a5]">Manager portal</p><h2 className="mt-1 text-2xl font-bold tracking-[-.04em] sm:text-3xl">Payments &amp; Revenue</h2><p className="mt-2 text-[11px] text-[#78918c] dark:text-[#afd0c6]">Monitor received payments and completed bookings awaiting customer payment.</p></div><div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4"><StatCard label="Total Revenue Received" value={formatMoney(stats.totalRevenueReceived)} icon={WalletCards} /><StatCard label="Successful Transactions" value={stats.successfulTransactions} icon={CheckCircle2} /><StatCard label="Pending Payments" value={stats.pendingPayments} icon={CreditCard} tone="warning" /><StatCard label="Completed Events Awaiting Payment" value={stats.completedEventsAwaitingPayment} icon={ClipboardList} /></div><section className="mt-6"><AwaitingPaymentSection events={awaitingEvents} /></section><section className="mt-6 rounded-xl border border-[#dce8e3] bg-white p-4 shadow-[0_8px_24px_rgba(20,91,89,.05)] dark:border-[#285951] dark:bg-[#103b37]"><div className="grid gap-3 sm:grid-cols-[1.35fr_1fr_1fr_1fr_auto]"><label><span className={labelClass}>Search transaction</span><span className="flex h-9 items-center gap-2 rounded-lg border border-[#dce8e3] bg-[#f8fcfb] px-3 dark:border-[#285951] dark:bg-[#103b37]"><Search size={13} className="text-[#78918c]" /><input value={filters.search || ""} onChange={(event) => updateFilter("search", event.target.value)} className="min-w-0 flex-1 bg-transparent text-[10px] outline-none placeholder:text-[#9bb2ad] dark:text-[#eaf5f0]" placeholder="Transaction ID or customer..." /></span></label><label><span className={labelClass}>Transaction status</span><select value={filters.status || ""} onChange={(event) => updateFilter("status", event.target.value)} className={inputClass}><option value="">All statuses</option><option value="paid">Paid</option><option value="pending">Pending</option><option value="failed">Failed</option><option value="refunded">Refunded</option><option value="unpaid">Unpaid</option></select></label><label><span className={labelClass}>Payment date</span><input type="date" value={filters.paymentDate || ""} onChange={(event) => updateFilter("paymentDate", event.target.value)} className={inputClass} /></label><label><span className={labelClass}>Sort by</span><select value={filters.sort || "newest"} onChange={(event) => updateFilter("sort", event.target.value)} className={inputClass}><option value="newest">Newest first</option><option value="oldest">Oldest first</option></select></label><button type="button" onClick={clearFilters} className="self-end rounded-lg border border-[#dce8e3] px-4 py-2.5 text-[9px] font-bold text-[#526d67] dark:border-[#31544b] dark:text-[#b8d0c7]">Clear</button></div></section><div className="mt-5 flex flex-wrap items-center justify-between gap-2 text-[10px] text-[#78918c] dark:text-[#afd0c6]"><span>Showing {payments.length} of {pagination.totalPayments} transactions</span></div>{error && <div className="mt-3 rounded-lg border border-[#efc7c7] bg-[#fff3f3] px-3 py-2 text-[10px] font-semibold text-[#a44747] dark:border-[#754646] dark:bg-[#3d2424] dark:text-[#f2a9a9]">{error}</div>}{!error && isLoading && <div className="mt-5 rounded-xl border border-[#dce8e3] bg-white px-6 py-16 text-center dark:border-[#285951] dark:bg-[#103b37]"><p className="text-sm font-semibold">Loading payment records...</p></div>}{!error && !isLoading && <PaymentTransactions payments={payments} onDetails={setSelectedPayment} />}<div className="mt-5 flex flex-col items-center justify-center gap-3 pb-28 text-[10px] text-[#78918c] dark:text-[#afd0c6]"><span>Page {pagination.currentPage} of {Math.max(pagination.totalPages, 1)}</span><div className="flex items-center justify-center gap-2"><button type="button" disabled={pagination.currentPage <= 1 || isLoading} onClick={() => setPage((current) => Math.max(current - 1, 1))} className="rounded-lg border border-[#c6ddd5] px-3 py-2 text-[10px] font-bold text-[#526d67] disabled:cursor-not-allowed disabled:opacity-40 dark:border-[#31544b] dark:text-[#b8d0c7]">Previous</button><button type="button" disabled={pagination.currentPage >= pagination.totalPages || isLoading} onClick={() => setPage((current) => current + 1)} className="rounded-lg bg-[#145b59] px-3 py-2 text-[10px] font-bold text-white disabled:cursor-not-allowed disabled:opacity-40 dark:bg-[#1d665c]">Next</button></div></div></section></div>
    </div>
    {selectedPayment && <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#062f2b]/50 p-4" role="dialog" aria-modal="true" aria-labelledby="payment-details-title"><div className="w-full max-w-md rounded-xl border border-[#dce8e3] bg-white p-5 shadow-2xl dark:border-[#285951] dark:bg-[#103b37]"><div className="flex items-start justify-between gap-4"><div><p className="text-[9px] font-bold uppercase tracking-[.12em] text-[#0d766a] dark:text-[#62c6a5]">{selectedPayment.transactionId}</p><h2 id="payment-details-title" className="mt-1 text-lg font-bold">Payment details</h2></div><button type="button" onClick={() => setSelectedPayment(null)} aria-label="Close payment details" className="rounded-lg p-1.5 text-[#78918c] hover:bg-[#eaf8f3] dark:hover:bg-[#164c46]"><X size={17} /></button></div><div className="mt-5 space-y-3 text-[10px]"><div className="flex justify-between gap-4"><span className="text-[#78918c]">Booking</span><strong>{selectedPayment.bookingNumber}</strong></div><div className="flex justify-between gap-4"><span className="text-[#78918c]">Customer</span><strong>{selectedPayment.customer.name}</strong></div><div className="flex justify-between gap-4"><span className="text-[#78918c]">Package</span><strong className="text-right">{selectedPayment.packageName}</strong></div><div className="flex justify-between gap-4"><span className="text-[#78918c]">Amount</span><strong>{formatMoney(selectedPayment.amount)}</strong></div><div className="flex justify-between gap-4"><span className="text-[#78918c]">Method</span><strong>{selectedPayment.paymentMethod}</strong></div><div className="flex justify-between gap-4"><span className="text-[#78918c]">Date</span><strong>{formatDate(selectedPayment.paymentDate)}</strong></div><div className="flex justify-between gap-4"><span className="text-[#78918c]">Status</span><span className={`rounded-full border px-2 py-1 text-[8px] font-bold ${statusClass(selectedPayment.status)}`}>{statusLabel(selectedPayment.status)}</span></div></div><button type="button" onClick={() => setSelectedPayment(null)} className="mt-5 w-full rounded-lg bg-[#145b59] py-2.5 text-[10px] font-bold text-white dark:bg-[#62c6a5] dark:text-[#102625]">Close</button></div></div>}
  </main>;
}
