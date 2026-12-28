"use client";

import {
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  CreditCard,
  Eye,
  LayoutDashboard,
  Menu,
  Moon,
  PackageCheck,
  Search,
  Sun,
  UsersRound,
  WalletCards,
  X,
} from "lucide-react/dist/cjs/lucide-react.js";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import BrandLogo from "@/components/shared/brand-logo";
import { DashboardAccount, DashboardBackToHome } from "@/components/dashboard/dashboard-account";
import { useAuthSession } from "@/lib/auth-session";
import {
  fetchAdminTransactions,
  type AdminAwaitingPayment,
  type AdminTransaction,
  type AdminTransactionResponse,
} from "@/lib/admin-transactions-api";
import { getUserFacingError, showError } from "@/lib/notifications/toast";

const CircleX = X;
const Clock3 = CalendarDays;
const ReceiptText = CreditCard;
const RotateCcw = WalletCards;

function formatMoney(amount: number) {
  return `৳${amount.toLocaleString("en-BD", { maximumFractionDigits: 0 })}`;
}

function formatDate(value: string | null) {
  if (!value) return "Not available";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleDateString("en-US", { day: "2-digit", month: "short", year: "numeric" });
}

function formatLabel(value: string) {
  return value.replaceAll("_", " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function statusClass(status: string) {
  if (status === "paid") return "border-[#b9e6d7] bg-[#e9faf3] text-[#267267] dark:border-[#2d665c] dark:bg-[#164c46] dark:text-[#9de5cc]";
  if (status === "pending") return "border-[#f0dfb9] bg-[#fff8e9] text-[#a4772b] dark:border-[#755b2b] dark:bg-[#493c20] dark:text-[#f2ce7d]";
  if (status === "failed") return "border-[#efc7c7] bg-[#fff3f3] text-[#a44747] dark:border-[#754646] dark:bg-[#3d2424] dark:text-[#f2a9a9]";
  if (status === "refunded") return "border-[#cbd8f1] bg-[#f2f6ff] text-[#536fa8] dark:border-[#475d8a] dark:bg-[#253654] dark:text-[#b8c9f1]";
  return "border-[#dcebe7] bg-[#f5fbf9] text-[#708c87] dark:border-[#31544b] dark:bg-[#16433f] dark:text-[#b8d0c7]";
}

function Avatar({ name, image }: { name: string; image?: string | null }) {
  if (image) return (
    // Profile images are runtime URLs returned by the backend.
    // eslint-disable-next-line @next/next/no-img-element
    <img src={image} alt="" className="size-7 shrink-0 rounded-full object-cover" />
  );
  return <span className="grid size-7 shrink-0 place-items-center rounded-full bg-[#e8f7f1] text-[9px] font-bold text-[#0d766a] dark:bg-[#1d665c] dark:text-[#a9ead5]">{name.trim().charAt(0).toUpperCase() || "C"}</span>;
}

function SidebarItem({ label, icon: Icon, active = false, href, onClick }: { label: string; icon: typeof LayoutDashboard; active?: boolean; href?: string; onClick: () => void }) {
  const className = `flex items-center gap-3 rounded-lg px-3 py-2.5 text-[11px] font-semibold transition ${active ? "bg-[#145b59] text-white" : "text-[#526d67] hover:bg-[#eaf8f3] hover:text-[#0d766a] dark:text-[#afd0c6] dark:hover:bg-[#164c46] dark:hover:text-[#a9ead5]"}`;
  const content = <><Icon size={14} /><span>{label}</span>{!active && <ChevronRight className="ml-auto" size={13} />}</>;

  if (href) return <Link href={href} onClick={onClick} className={className}>{content}</Link>;
  return <span aria-disabled="true" className={`${className} cursor-not-allowed opacity-80`}>{content}</span>;
}

function StatCard({ icon: Icon, label, value, helper, tone = "default" }: { icon: typeof WalletCards; label: string; value: string | number; helper: string; tone?: "default" | "warning" | "danger" }) {
  const iconClass = tone === "warning"
    ? "bg-[#fff5df] text-[#b7791f] dark:bg-[#493c20] dark:text-[#f2ce7d]"
    : tone === "danger"
      ? "bg-[#fff0f0] text-[#b14f4f] dark:bg-[#3d2424] dark:text-[#f2a9a9]"
      : "bg-[#e8f7f1] text-[#0d766a] dark:bg-[#1d665c] dark:text-[#a9ead5]";

  return <article className="rounded-xl border border-[#dce8e3] bg-white p-4 shadow-[0_8px_24px_rgba(20,91,89,.05)] dark:border-[#285951] dark:bg-[#16443f]"><div className="flex items-start justify-between gap-3"><span className={`grid size-8 place-items-center rounded-lg ${iconClass}`}><Icon size={15} /></span><span className="rounded-full bg-[#effaf6] px-2 py-1 text-[8px] font-bold text-[#3b9b83] dark:bg-[#1b574f] dark:text-[#9de5cc]">All time</span></div><p className="mt-4 text-2xl font-bold tracking-[-.04em]">{value}</p><p className="mt-1 text-[10px] font-bold">{label}</p><p className="mt-1 text-[9px] text-[#78918c] dark:text-[#afd0c6]">{helper}</p></article>;
}

function TransactionTable({ transactions }: { transactions: AdminTransaction[] }) {
  return <section className="overflow-hidden rounded-xl border border-[#dce8e3] bg-white shadow-[0_8px_24px_rgba(20,91,89,.05)] dark:border-[#285951] dark:bg-[#103b37]"><div className="overflow-x-auto"><table className="w-full min-w-[1060px] text-left text-[9px]"><thead className="bg-[#f8fcfb] text-[8px] font-bold uppercase tracking-[.08em] text-[#8aa39d] dark:bg-[#16443f]"><tr><th className="px-4 py-3">Transaction ID</th><th className="px-4 py-3">Booking #</th><th className="px-4 py-3">Customer</th><th className="px-4 py-3">Manager</th><th className="px-4 py-3">Package</th><th className="px-4 py-3">Amount</th><th className="px-4 py-3">Method</th><th className="px-4 py-3">Date</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Actions</th></tr></thead><tbody>{transactions.map((transaction) => <tr key={transaction.id} className="border-t border-[#edf3f1] align-middle dark:border-[#285951]"><td className="px-4 py-3 font-bold text-[#0d766a] dark:text-[#62c6a5]">{transaction.transactionId}</td><td className="px-4 py-3 font-semibold">{transaction.bookingNumber}</td><td className="px-4 py-3"><div className="flex items-center gap-2"><Avatar name={transaction.customer.name} image={transaction.customer.image} /><div className="min-w-0"><p className="max-w-[120px] truncate font-bold">{transaction.customer.name}</p><p className="max-w-[130px] truncate text-[8px] text-[#78918c] dark:text-[#afd0c6]">{transaction.customer.email || "No email"}</p></div></div></td><td className="px-4 py-3"><p className="max-w-[130px] truncate font-semibold">{transaction.manager.businessName}</p><p className="mt-0.5 max-w-[130px] truncate text-[8px] text-[#78918c] dark:text-[#afd0c6]">{transaction.manager.name}</p></td><td className="px-4 py-3 font-semibold"><span className="block max-w-[145px] truncate">{transaction.packageName}</span></td><td className="px-4 py-3 font-bold">{formatMoney(transaction.amount)}</td><td className="px-4 py-3">{transaction.method}</td><td className="px-4 py-3 whitespace-nowrap">{formatDate(transaction.paymentDate)}</td><td className="px-4 py-3"><span className={`rounded-full border px-2 py-1 text-[8px] font-bold ${statusClass(transaction.status)}`}>{formatLabel(transaction.status)}</span></td><td className="px-4 py-3"><Link href="/dashboard/admin/bookings" className="inline-flex items-center gap-1 rounded-md border border-[#c6ddd5] px-2 py-1.5 text-[8px] font-bold text-[#0d766a] dark:border-[#31544b] dark:text-[#9de5cc]"><Eye size={11} /> View</Link></td></tr>)}</tbody></table></div><div className="space-y-3 p-3 md:hidden">{transactions.map((transaction) => <article key={transaction.id} className="rounded-lg border border-[#dce8e3] p-3 dark:border-[#285951]"><div className="flex items-start justify-between gap-2"><div><p className="text-[10px] font-bold text-[#0d766a] dark:text-[#62c6a5]">{transaction.transactionId}</p><p className="mt-1 text-[9px] text-[#78918c] dark:text-[#afd0c6]">{transaction.bookingNumber} · {formatDate(transaction.paymentDate)}</p></div><span className={`rounded-full border px-2 py-1 text-[8px] font-bold ${statusClass(transaction.status)}`}>{formatLabel(transaction.status)}</span></div><div className="mt-3 flex items-center gap-2"><Avatar name={transaction.customer.name} image={transaction.customer.image} /><div className="min-w-0"><p className="truncate text-[10px] font-bold">{transaction.customer.name}</p><p className="truncate text-[9px] text-[#78918c] dark:text-[#afd0c6]">{transaction.manager.businessName}</p></div></div><div className="mt-3 grid grid-cols-2 gap-2 text-[9px]"><span><b className="block text-[8px] uppercase tracking-wide text-[#8aa39d]">Package</b><span className="mt-1 block truncate">{transaction.packageName}</span></span><span><b className="block text-[8px] uppercase tracking-wide text-[#8aa39d]">Amount</b><span className="mt-1 block font-bold">{formatMoney(transaction.amount)}</span></span></div><Link href="/dashboard/admin/bookings" className="mt-3 flex items-center justify-center gap-1 rounded-md border border-[#c6ddd5] px-2 py-2 text-[9px] font-bold text-[#0d766a] dark:border-[#31544b] dark:text-[#9de5cc]"><Eye size={12} /> View details</Link></article>)}</div></section>;
}

function MonthlyRevenue({ months }: { months: AdminTransactionResponse["monthlyRevenue"] }) {
  const maxAmount = Math.max(...months.map((month) => month.amount), 1);
  return <section className="rounded-xl border border-[#dce8e3] bg-white p-4 shadow-[0_8px_24px_rgba(20,91,89,.05)] dark:border-[#285951] dark:bg-[#16443f]"><div className="flex items-start justify-between gap-3"><div><h2 className="text-sm font-bold">Monthly Paid Revenue</h2><p className="mt-1 text-[9px] text-[#78918c] dark:text-[#afd0c6]">Verified paid transactions</p></div><span className="rounded-md bg-[#e8f7f1] px-2 py-1 text-[8px] font-bold text-[#267267] dark:bg-[#1d665c] dark:text-[#9de5cc]">6 months</span></div><div className="mt-5 flex h-40 items-end gap-2 border-b border-[#edf3f1] pb-5 dark:border-[#285951]">{months.map((month) => <div key={month.key} className="flex min-w-0 flex-1 flex-col items-center justify-end gap-2"><span className="text-[8px] text-[#78918c] dark:text-[#afd0c6]">{month.amount ? `${Math.round(month.amount / 1000)}k` : "0"}</span><div className="w-full max-w-8 rounded-t-md bg-[#62c6a5] transition-all" style={{ height: `${month.amount ? Math.max((month.amount / maxAmount) * 100, 8) : 4}%` }} /><span className="text-[8px] text-[#78918c] dark:text-[#afd0c6]">{month.month}</span></div>)}</div></section>;
}

function AwaitingPayment({ bookings }: { bookings: AdminAwaitingPayment[] }) {
  return <section className="overflow-hidden rounded-xl border border-[#dce8e3] bg-white shadow-[0_8px_24px_rgba(20,91,89,.05)] dark:border-[#285951] dark:bg-[#16443f]"><div className="flex items-center justify-between gap-3 border-b border-[#edf3f1] px-4 py-4 dark:border-[#285951]"><div><h2 className="text-sm font-bold">Completed Events Awaiting Payment</h2><p className="mt-1 text-[9px] text-[#78918c] dark:text-[#afd0c6]">Completed services that have not been paid yet.</p></div><span className="text-[9px] font-bold text-[#a4772b]">{bookings.length} unpaid events</span></div>{bookings.length ? <div className="overflow-x-auto"><table className="w-full min-w-[660px] text-left text-[9px]"><thead className="bg-[#f8fcfb] text-[8px] font-bold uppercase tracking-[.08em] text-[#8aa39d] dark:bg-[#143a36]"><tr><th className="px-4 py-3">Booking #</th><th className="px-4 py-3">Customer</th><th className="px-4 py-3">Manager</th><th className="px-4 py-3">Package</th><th className="px-4 py-3">Event date</th><th className="px-4 py-3">Amount</th><th className="px-4 py-3">Payment</th><th className="px-4 py-3">Action</th></tr></thead><tbody>{bookings.map((booking) => <tr key={booking.id} className="border-t border-[#edf3f1] dark:border-[#285951]"><td className="px-4 py-3 font-bold text-[#0d766a] dark:text-[#62c6a5]">{booking.bookingNumber}</td><td className="px-4 py-3 font-semibold">{booking.customerName}</td><td className="px-4 py-3">{booking.managerName}</td><td className="px-4 py-3">{booking.packageName}</td><td className="px-4 py-3 whitespace-nowrap">{formatDate(booking.eventDate)}</td><td className="px-4 py-3 font-bold">{formatMoney(booking.amount)}</td><td className="px-4 py-3"><span className={`rounded-full border px-2 py-1 text-[8px] font-bold ${statusClass(booking.paymentStatus)}`}>{formatLabel(booking.paymentStatus)}</span></td><td className="px-4 py-3"><Link href={`/dashboard/admin/bookings/${booking.id}`} className="inline-flex items-center gap-1 rounded-md border border-[#c6ddd5] px-2 py-1.5 text-[8px] font-bold text-[#0d766a] dark:border-[#31544b] dark:text-[#9de5cc]"><Eye size={11} /> View</Link></td></tr>)}</tbody></table></div> : <div className="px-5 py-10 text-center"><CheckCircle2 size={24} className="mx-auto text-[#0d766a] dark:text-[#62c6a5]" /><p className="mt-3 text-sm font-bold">All completed events are settled</p><p className="mt-1 text-[10px] text-[#78918c] dark:text-[#afd0c6]">There are no completed bookings awaiting payment.</p></div>}</section>;
}

export default function AdminTransactions() {
  const router = useRouter();
  const { user, signOut } = useAuthSession();
  const [dark, setDark] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [response, setResponse] = useState<AdminTransactionResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);
  const [reloadToken, setReloadToken] = useState(0);
  const [search, setSearch] = useState("");
  const [transactionId, setTransactionId] = useState("");
  const [bookingNumber, setBookingNumber] = useState("");
  const [customerSearch, setCustomerSearch] = useState("");
  const [manager, setManager] = useState("all");
  const [status, setStatus] = useState("all");
  const [method, setMethod] = useState("all");
  const [paymentDate, setPaymentDate] = useState("");

  useEffect(() => {
    let active = true;
    const timer = window.setTimeout(() => {
      setIsLoading(true);
      setError("");
      fetchAdminTransactions({ page, limit: 6, search, transactionId, bookingNumber, customerSearch, manager, status, method, paymentDate }).then((result) => {
        if (active) setResponse(result);
      }).catch((requestError: unknown) => {
        if (active) {
          const message = getUserFacingError(requestError, "Unable to load platform transactions.");
          setError(message);
          showError(message);
        }
      }).finally(() => {
        if (active) setIsLoading(false);
      });
    }, 180);

    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [bookingNumber, customerSearch, manager, method, page, paymentDate, reloadToken, search, status, transactionId]);

  async function handleSignOut() {
    await signOut();
    router.push("/");
    router.refresh();
  }

  function updateFilter(setter: (value: string) => void, value: string) {
    setter(value);
    setPage(1);
  }

  function clearFilters() {
    setSearch("");
    setTransactionId("");
    setBookingNumber("");
    setCustomerSearch("");
    setManager("all");
    setStatus("all");
    setMethod("all");
    setPaymentDate("");
    setPage(1);
  }

  const transactions = response?.data || [];
  const pagination = response?.pagination || { totalTransactions: 0, currentPage: 1, totalPages: 0, limit: 6 };
  const firstRecord = transactions.length ? ((pagination.currentPage - 1) * pagination.limit) + 1 : 0;
  const lastRecord = transactions.length ? firstRecord + transactions.length - 1 : 0;
  const stats = response?.stats || { totalRevenueReceived: 0, successfulTransactions: 0, pendingTransactions: 0, failedTransactions: 0, refundedTransactions: 0 };
  const filters = response?.filters || { managers: [], methods: [] };

  return <main className={`caterza-dashboard ${dark ? "dark min-h-screen bg-[#102625] text-[#eaf5f0]" : "min-h-screen bg-[#f2f8f7] text-[#193936]"}`}><div className="flex min-h-screen">
    {mobileOpen && <button type="button" aria-label="Close admin menu" onClick={() => setMobileOpen(false)} className="fixed inset-0 z-30 bg-[#062f2b]/40 lg:hidden" />}
    <aside className={`fixed inset-y-0 left-0 z-40 flex w-64 shrink-0 flex-col border-r border-[#dce8e3] bg-white px-4 py-5 transition-transform dark:border-[#285951] dark:bg-[#103b37] lg:static lg:translate-x-0 ${mobileOpen ? "translate-x-0" : "-translate-x-full"}`}><div className="flex items-center justify-between px-2"><div><BrandLogo dark={dark} priority /><p className="ml-10 mt-0.5 text-[9px] font-bold uppercase tracking-[.14em] text-[#0d766a] dark:text-[#62c6a5]">Admin portal</p></div><button type="button" onClick={() => setMobileOpen(false)} aria-label="Close admin menu" className="rounded-lg p-1.5 text-[#6f9189] lg:hidden"><X size={18} /></button></div><nav className="mt-8 space-y-1" aria-label="Admin dashboard navigation"><SidebarItem href="/dashboard/admin" label="Dashboard" icon={LayoutDashboard} onClick={() => setMobileOpen(false)} /><SidebarItem href="/dashboard/admin/managers" label="Manage Managers" icon={UsersRound} onClick={() => setMobileOpen(false)} /><SidebarItem href="/dashboard/admin/customers" label="Manage Users" icon={UsersRound} onClick={() => setMobileOpen(false)} /><SidebarItem href="/dashboard/admin/packages" label="Manage Packages" icon={PackageCheck} onClick={() => setMobileOpen(false)} /><SidebarItem href="/dashboard/admin/categories" label="Manage Categories" icon={ReceiptText} onClick={() => setMobileOpen(false)} /><SidebarItem href="/dashboard/admin/bookings" label="Manage Bookings" icon={CalendarDays} onClick={() => setMobileOpen(false)} /><SidebarItem href="/dashboard/admin/transactions" label="Manage Transactions" icon={CreditCard} active onClick={() => setMobileOpen(false)} /></nav><div className="mt-auto space-y-1"><DashboardBackToHome dark={dark} /><button type="button" onClick={handleSignOut} className="flex items-center gap-3 px-3 py-2.5 text-[11px] font-semibold text-[#b14f4f] transition hover:text-[#8e3030]"><ChevronRight className="rotate-180" size={14} /> Logout</button></div></aside>
    <div className="min-w-0 flex-1"><header className="relative z-20 border-b border-[#dce8e3] bg-white/95 px-5 py-3 dark:border-[#285951] dark:bg-[#092f2c]/95 lg:px-8"><div className="flex items-center justify-between gap-4"><button type="button" onClick={() => setMobileOpen(true)} aria-label="Open admin menu" className="rounded-lg p-2 text-[#0d766a] lg:hidden"><Menu size={20} /></button><div className="min-w-0"><h1 className="truncate text-base font-bold tracking-[-.02em] sm:text-lg">Manage Transactions</h1><p className="truncate text-[10px] text-[#78918c] dark:text-[#afd0c6]">Monitor payment activities and transaction records across Caterza.</p></div><div className="ml-auto flex items-center gap-2"><button type="button" onClick={() => setDark(!dark)} aria-label="Toggle color theme" className="grid size-8 place-items-center rounded-lg border border-[#d7ebe5] text-[#0d766a] dark:border-[#2d625b] dark:text-[#a9ead5]">{dark ? <Sun size={14} /> : <Moon size={14} />}</button><DashboardAccount name={user?.name || "Admin"} email={user?.email} image={user?.image} role={user?.role || "admin"} dark={dark} /></div></div></header><section className="px-5 py-6 lg:px-8 lg:py-8"><p className="text-[9px] font-bold uppercase tracking-[.15em] text-[#0d766a] dark:text-[#62c6a5]">Financial operations</p><h2 className="mt-1 text-2xl font-bold tracking-[-.04em] sm:text-3xl">Manage Transactions</h2><p className="mt-2 text-[11px] text-[#78918c] dark:text-[#afd0c6]">Monitor verified payments and completed bookings awaiting customer payment.</p><div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-5"><StatCard icon={WalletCards} label="Total Revenue Received" value={formatMoney(stats.totalRevenueReceived)} helper="Verified paid transactions" /><StatCard icon={CheckCircle2} label="Successful Transactions" value={stats.successfulTransactions} helper="Gateway verified" /><StatCard icon={Clock3} label="Pending Transactions" value={stats.pendingTransactions} helper="Awaiting confirmation" tone="warning" /><StatCard icon={CircleX} label="Failed Transactions" value={stats.failedTransactions} helper="Declined or errored" tone="danger" /><StatCard icon={RotateCcw} label="Refunded Transactions" value={stats.refundedTransactions} helper="Returned to customer" /></div><section className="mb-4 mt-6 rounded-xl border border-[#dce8e3] bg-white p-4 shadow-[0_8px_24px_rgba(20,91,89,.05)] dark:border-[#285951] dark:bg-[#16443f]"><div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"><label className="flex min-w-0 flex-col gap-1.5 lg:col-span-2"><span className="text-xs font-semibold text-[#526d67] dark:text-[#b8d0c7]">Search transaction</span><span className="flex h-10 items-center gap-2 rounded-lg border border-[#dce8e3] bg-[#f8fcfb] px-3 transition focus-within:border-[#62c6a5] focus-within:ring-2 focus-within:ring-[#62c6a5]/20 dark:border-[#285951] dark:bg-[#0d3935]"><Search size={14} className="shrink-0 text-[#86a49d]" /><input value={search} onChange={(event) => updateFilter(setSearch, event.target.value)} placeholder="Search transaction..." className="min-w-0 flex-1 bg-transparent text-sm text-[#193936] outline-none placeholder:text-[#86a49d] dark:text-[#eaf5f0]" /></span></label><label className="flex min-w-0 flex-col gap-1.5"><span className="text-xs font-semibold text-[#526d67] dark:text-[#b8d0c7]">Transaction ID</span><input value={transactionId} onChange={(event) => updateFilter(setTransactionId, event.target.value)} placeholder="TXN-..." className="h-10 w-full rounded-lg border border-[#dce8e3] bg-[#f8fcfb] px-3 text-sm text-[#193936] outline-none transition placeholder:text-[#86a49d] focus:border-[#62c6a5] focus:ring-2 focus:ring-[#62c6a5]/20 dark:border-[#285951] dark:bg-[#0d3935] dark:text-[#eaf5f0]" /></label><label className="flex min-w-0 flex-col gap-1.5"><span className="text-xs font-semibold text-[#526d67] dark:text-[#b8d0c7]">Booking number</span><input value={bookingNumber} onChange={(event) => updateFilter(setBookingNumber, event.target.value)} placeholder="CTZ-..." className="h-10 w-full rounded-lg border border-[#dce8e3] bg-[#f8fcfb] px-3 text-sm text-[#193936] outline-none transition placeholder:text-[#86a49d] focus:border-[#62c6a5] focus:ring-2 focus:ring-[#62c6a5]/20 dark:border-[#285951] dark:bg-[#0d3935] dark:text-[#eaf5f0]" /></label><label className="flex min-w-0 flex-col gap-1.5"><span className="text-xs font-semibold text-[#526d67] dark:text-[#b8d0c7]">Customer</span><input value={customerSearch} onChange={(event) => updateFilter(setCustomerSearch, event.target.value)} placeholder="Search customer..." className="h-10 w-full rounded-lg border border-[#dce8e3] bg-[#f8fcfb] px-3 text-sm text-[#193936] outline-none transition placeholder:text-[#86a49d] focus:border-[#62c6a5] focus:ring-2 focus:ring-[#62c6a5]/20 dark:border-[#285951] dark:bg-[#0d3935] dark:text-[#eaf5f0]" /></label><label className="flex min-w-0 flex-col gap-1.5"><span className="text-xs font-semibold text-[#526d67] dark:text-[#b8d0c7]">Manager</span><select value={manager} onChange={(event) => updateFilter(setManager, event.target.value)} className="h-10 w-full rounded-lg border border-[#dce8e3] bg-[#f8fcfb] px-3 text-sm text-[#193936] outline-none transition focus:border-[#62c6a5] focus:ring-2 focus:ring-[#62c6a5]/20 dark:border-[#285951] dark:bg-[#0d3935] dark:text-[#eaf5f0]"><option value="all">All managers</option>{filters.managers.map((item) => <option key={item.id} value={item.id}>{item.businessName}</option>)}</select></label><label className="flex min-w-0 flex-col gap-1.5"><span className="text-xs font-semibold text-[#526d67] dark:text-[#b8d0c7]">Status</span><select value={status} onChange={(event) => updateFilter(setStatus, event.target.value)} className="h-10 w-full rounded-lg border border-[#dce8e3] bg-[#f8fcfb] px-3 text-sm text-[#193936] outline-none transition focus:border-[#62c6a5] focus:ring-2 focus:ring-[#62c6a5]/20 dark:border-[#285951] dark:bg-[#0d3935] dark:text-[#eaf5f0]"><option value="all">All statuses</option>{["paid", "pending", "failed", "refunded"].map((item) => <option key={item} value={item}>{formatLabel(item)}</option>)}</select></label><label className="flex min-w-0 flex-col gap-1.5"><span className="text-xs font-semibold text-[#526d67] dark:text-[#b8d0c7]">Method</span><select value={method} onChange={(event) => updateFilter(setMethod, event.target.value)} className="h-10 w-full rounded-lg border border-[#dce8e3] bg-[#f8fcfb] px-3 text-sm text-[#193936] outline-none transition focus:border-[#62c6a5] focus:ring-2 focus:ring-[#62c6a5]/20 dark:border-[#285951] dark:bg-[#0d3935] dark:text-[#eaf5f0]"><option value="all">All methods</option>{filters.methods.map((item) => <option key={item} value={item}>{item}</option>)}</select></label><label className="flex min-w-0 flex-col gap-1.5"><span className="text-xs font-semibold text-[#526d67] dark:text-[#b8d0c7]">Payment date</span><input type="date" value={paymentDate} onChange={(event) => updateFilter(setPaymentDate, event.target.value)} className="h-10 w-full rounded-lg border border-[#dce8e3] bg-[#f8fcfb] px-3 text-sm text-[#193936] outline-none transition focus:border-[#62c6a5] focus:ring-2 focus:ring-[#62c6a5]/20 dark:border-[#285951] dark:bg-[#0d3935] dark:text-[#eaf5f0]" /></label><button type="button" onClick={clearFilters} className="h-10 self-end rounded-lg border border-[#c6ddd5] px-3 text-sm font-semibold text-[#526d67] transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#62c6a5] dark:border-[#31544b] dark:text-[#b8d0c7]">Clear filters</button></div></section>{error && <div className="mt-4 flex items-center justify-between gap-3 rounded-lg border border-[#efc7c7] bg-[#fff3f3] px-3 py-2 text-[10px] font-semibold text-[#a44747] dark:border-[#754646] dark:bg-[#3d2424] dark:text-[#f2a9a9]"><span>{error}</span><button type="button" onClick={() => setReloadToken((current) => current + 1)} className="font-bold underline">Retry</button></div>}<div className="mt-5 flex flex-wrap items-center justify-between gap-2 text-[10px] text-[#78918c] dark:text-[#afd0c6]"><span>Showing {firstRecord}-{lastRecord} of {pagination.totalTransactions} transactions</span></div>{isLoading ? <div className="mt-3 overflow-hidden rounded-xl border border-[#dce8e3] bg-white dark:border-[#285951] dark:bg-[#103b37]"><div className="h-12 animate-pulse bg-[#edf5f2] dark:bg-[#16443f]" /><div className="space-y-2 p-4">{[1, 2, 3, 4, 5, 6].map((item) => <div key={item} className="h-14 animate-pulse rounded-lg bg-[#edf5f2] dark:bg-[#16443f]" />)}</div></div> : error ? null : transactions.length ? <TransactionTable transactions={transactions} /> : <section className="rounded-xl border border-dashed border-[#b9ddd3] bg-white px-6 py-16 text-center dark:border-[#39766c] dark:bg-[#103b37]"><ReceiptText size={26} className="mx-auto text-[#0d766a] dark:text-[#62c6a5]" /><p className="mt-3 text-sm font-bold">No transactions found</p><p className="mt-1 text-[11px] text-[#78918c] dark:text-[#afd0c6]">Try clearing the filters or choose another status.</p></section>}<div className="mt-4 flex flex-col items-center justify-center gap-3 pb-28 text-[10px] text-[#78918c] dark:text-[#afd0c6]"><span>Page {pagination.currentPage} of {Math.max(pagination.totalPages, 1)}</span><div className="flex items-center justify-center gap-2"><button type="button" disabled={pagination.currentPage <= 1 || isLoading} onClick={() => setPage((current) => current - 1)} className="rounded-lg border border-[#c6ddd5] px-3 py-2 text-[10px] font-bold text-[#526d67] disabled:cursor-not-allowed disabled:opacity-40 dark:border-[#31544b] dark:text-[#b8d0c7]">Previous</button><button type="button" disabled={pagination.currentPage >= pagination.totalPages || isLoading} onClick={() => setPage((current) => current + 1)} className="rounded-lg bg-[#145b59] px-3 py-2 text-[10px] font-bold text-white disabled:cursor-not-allowed disabled:opacity-40 dark:bg-[#1d665c]">Next</button></div></div><div className="mt-6 grid gap-4 xl:grid-cols-[minmax(260px,.7fr)_minmax(0,1.3fr)]">{response && <MonthlyRevenue months={response.monthlyRevenue} />}<AwaitingPayment bookings={response?.awaitingPayment || []} /></div></section></div>
  </div></main>;
}
