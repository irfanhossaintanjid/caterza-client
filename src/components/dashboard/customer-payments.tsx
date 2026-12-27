"use client";

import { CalendarDays, CheckCircle2, ChefHat, ChevronDown, ChevronRight, Download, Filter, Menu, Moon, Search, Sun, UsersRound, WalletCards, X } from "lucide-react/dist/cjs/lucide-react.js";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { type FormEvent, type ReactNode, useEffect, useState } from "react";
import BrandLogo from "@/components/shared/brand-logo";
import { DashboardAccount, DashboardBackToHome } from "@/components/dashboard/dashboard-account";
import { useAuthSession } from "@/lib/auth-session";
import { fetchCustomerPayments, type CustomerPayment, type CustomerPaymentsPagination, type CustomerPaymentStats, type CustomerPaymentsResponse } from "@/lib/customer-payments-api";
import { getUserFacingError, showError, showSuccess } from "@/lib/notifications/toast";
import { API_BASE_URL, authenticatedFetch, readApiError } from "@/lib/authenticated-api";

const pageSize = 8;

const initialPagination: CustomerPaymentsPagination = {
  totalPayments: 0,
  currentPage: 1,
  totalPages: 0,
  limit: pageSize,
};

const emptyStats: CustomerPaymentStats = {
  totalAmountPaid: 0,
  successfulTransactions: 0,
  pendingPayments: 0,
  failedTransactions: 0,
};

function getDisplayName(name?: string | null, email?: string | null) {
  const trimmedName = name?.trim();
  if (trimmedName) return trimmedName;
  return email?.split("@")[0]?.trim() || "Customer";
}

function formatMoney(amount: number) {
  return `৳${amount.toLocaleString("en-BD", { maximumFractionDigits: 0 })}`;
}

function formatPaymentDate(value: string | null) {
  if (!value) return "Not specified";
  const parsedDate = new Date(value);
  return Number.isNaN(parsedDate.getTime()) ? value : parsedDate.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

function statusClass(status: string) {
  if (["paid", "refunded"].includes(status)) return "border-[#b9e6d7] bg-[#e9faf3] text-[#267267] dark:border-[#2d665c] dark:bg-[#164c46] dark:text-[#9de5cc]";
  if (status === "pending") return "border-[#f0dfb9] bg-[#fff8e9] text-[#a4772b] dark:border-[#755b2b] dark:bg-[#493c20] dark:text-[#f2ce7d]";
  if (status === "failed") return "border-[#efc7c7] bg-[#fff3f3] text-[#a44747] dark:border-[#754646] dark:bg-[#3d2424] dark:text-[#f2a9a9]";
  return "border-[#dcebe7] bg-[#f5fbf9] text-[#708c87] dark:border-[#31544b] dark:bg-[#16433f] dark:text-[#b8d0c7]";
}

function statusLabel(status: string) {
  return status.replaceAll("_", " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function SelectField({ label, value, onChange, children }: { label: string; value: string; onChange: (value: string) => void; children: ReactNode }) {
  return <label className="relative block"><span className="mb-1.5 block text-[9px] font-bold uppercase tracking-[.06em] text-[#78918c] dark:text-[#a9c9c0]">{label}</span><select value={value} onChange={(event) => onChange(event.target.value)} className="h-10 w-full appearance-none rounded-lg border border-[#e2efeb] bg-[#f8fcfb] px-3 pr-8 text-[10px] outline-none transition focus:border-[#72cbb0] dark:border-[#285951] dark:bg-[#0d3935] dark:text-[#e4fff7]">{children}</select><ChevronDown size={13} className="pointer-events-none absolute right-3 bottom-3 text-[#0b766a]" /></label>;
}

async function downloadReceipt(paymentId: string, transactionId: string) {
  try {
    const response = await authenticatedFetch(`${API_BASE_URL}/api/customer/payments/${encodeURIComponent(paymentId)}/receipt`, {
      credentials: "include",
    });
    if (!response.ok) {
      throw new Error(await readApiError(response, "Unable to download this payment receipt."));
    }
    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `Caterza-Receipt-${transactionId.replace(/[^A-Za-z0-9_-]/g, "") || paymentId}.pdf`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
    showSuccess("Payment receipt downloaded.");
  } catch (requestError) {
    showError(requestError instanceof Error ? requestError.message : "Unable to download this payment receipt.");
  }
}

function PaymentRow({ payment }: { payment: CustomerPayment }) {
  const canDownload = ["paid", "refunded"].includes(payment.status);
  return <tr className="border-t border-[#edf3f1] align-middle dark:border-[#285951]">
    <td className="px-3 py-3.5 font-semibold text-[#173f3a] dark:text-white">#{payment.transactionId}</td>
    <td className="px-3 py-3.5 font-semibold text-[#0d766a] dark:text-[#9de5cc]">#{payment.bookingNumber}</td>
    <td className="px-3 py-3.5 font-semibold text-[#173f3a] dark:text-white">{payment.packageName}</td>
    <td className="px-3 py-3.5 text-[#56756e]">{formatPaymentDate(payment.paymentDate)}</td>
    <td className="px-3 py-3.5 text-[#56756e]">{payment.paymentMethod}</td>
    <td className="px-3 py-3.5 font-semibold text-[#173f3a] dark:text-white">{formatMoney(payment.amount)}</td>
    <td className="px-3 py-3.5"><span className={`inline-flex rounded-full border px-2 py-1 text-[8px] font-bold ${statusClass(payment.status)}`}>{statusLabel(payment.status)}</span></td>
    <td className="px-3 py-3.5"><div className="flex gap-2"><Link href={`/dashboard/bookings/${payment.bookingId}`} className="rounded-lg bg-[#eff8f5] px-2.5 py-2 text-[9px] font-bold text-[#0d766a] transition hover:bg-[#dff5ed] dark:bg-[#1d665c] dark:text-[#a9ead5]">View</Link>{canDownload && <button type="button" onClick={() => void downloadReceipt(payment._id, payment.transactionId)} className="inline-flex items-center gap-1 rounded-lg border border-[#b9ddd3] px-2.5 py-2 text-[9px] font-bold text-[#267267] dark:border-[#39766c] dark:text-[#9de5cc]"><Download size={11} /> Receipt</button>}</div></td>
  </tr>;
}

function PaymentCard({ payment }: { payment: CustomerPayment }) {
  const canDownload = ["paid", "refunded"].includes(payment.status);
  return <article className="rounded-xl border border-[#dce8e3] bg-white p-3 dark:border-[#285951] dark:bg-[#16443f]"><div className="flex items-start justify-between gap-3"><div><p className="text-[10px] font-bold text-[#0d766a] dark:text-[#9de5cc]">#{payment.transactionId}</p><p className="mt-1 text-[11px] font-bold">{payment.packageName}</p></div><span className={`shrink-0 rounded-full border px-2 py-1 text-[8px] font-bold ${statusClass(payment.status)}`}>{statusLabel(payment.status)}</span></div><div className="mt-3 grid grid-cols-2 gap-2 text-[9px] text-[#718f89] dark:text-[#afd0c6]"><span><strong className="block text-[8px] uppercase tracking-wide text-[#9ab1ac]">Booking</strong>#{payment.bookingNumber}</span><span><strong className="block text-[8px] uppercase tracking-wide text-[#9ab1ac]">Date</strong>{formatPaymentDate(payment.paymentDate)}</span><span><strong className="block text-[8px] uppercase tracking-wide text-[#9ab1ac]">Method</strong>{payment.paymentMethod}</span><span><strong className="block text-[8px] uppercase tracking-wide text-[#9ab1ac]">Amount</strong>{formatMoney(payment.amount)}</span></div><div className="mt-3 flex gap-2"><Link href={`/dashboard/bookings/${payment.bookingId}`} className="inline-flex rounded-lg bg-[#eff8f5] px-2.5 py-2 text-[9px] font-bold text-[#0d766a] dark:bg-[#1d665c] dark:text-[#a9ead5]">View details</Link>{canDownload && <button type="button" onClick={() => void downloadReceipt(payment._id, payment.transactionId)} className="inline-flex items-center gap-1 rounded-lg border border-[#b9ddd3] px-2.5 py-2 text-[9px] font-bold text-[#267267] dark:border-[#39766c] dark:text-[#9de5cc]"><Download size={11} /> Receipt</button>}</div></article>;
}

export default function CustomerPayments() {
  const router = useRouter();
  const { user: authUser, signOut } = useAuthSession();
  const [dark, setDark] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [payments, setPayments] = useState<CustomerPayment[]>([]);
  const [stats, setStats] = useState<CustomerPaymentStats>(emptyStats);
  const [pagination, setPagination] = useState(initialPagination);
  const [account, setAccount] = useState<CustomerPaymentsResponse["user"] | null>(null);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [paymentDate, setPaymentDate] = useState("");
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  const displayName = getDisplayName(account?.name || authUser?.name, account?.email || authUser?.email);

  useEffect(() => {
    let active = true;
    fetchCustomerPayments({ page, limit: pageSize, search, status, paymentDate })
      .then((response) => {
        if (!active) return;
        setPayments(response.data);
        setStats(response.stats);
        setPagination(response.pagination);
        setAccount(response.user);
        setError("");
      })
      .catch((requestError: unknown) => {
        if (!active) return;
        setPayments([]);
        const message = getUserFacingError(requestError, "Unable to load your payment history.");
        setError(message);
        showError(message);
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [page, paymentDate, reloadKey, search, status]);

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
    setStatus("");
    setPaymentDate("");
    setPage(1);
  }

  const pageNumbers = Array.from({ length: pagination.totalPages }, (_, index) => index + 1).slice(0, 5);
  const statCards = [
    [WalletCards, "Total amount paid", formatMoney(stats.totalAmountPaid), "Across settled bookings"],
    [CheckCircle2, "Successful transactions", stats.successfulTransactions, "Completed payments"],
    [CalendarDays, "Pending payments", stats.pendingPayments, "Awaiting confirmation"],
    [X, "Failed transactions", stats.failedTransactions, "Payment attempts failed"],
  ] as const;

  return <main className={dark ? "dark min-h-screen bg-[#092f2c] text-[#effff9]" : "min-h-screen bg-[#f5fbf9] text-[#193936]"}><div className="flex min-h-screen">{mobileOpen && <button type="button" aria-label="Close dashboard menu" onClick={() => setMobileOpen(false)} className="fixed inset-0 z-30 bg-[#062f2b]/40 lg:hidden" />}<aside className={`fixed inset-y-0 left-0 z-40 flex w-64 shrink-0 flex-col border-r border-[#dce8e3] bg-white px-4 py-5 transition-transform dark:border-[#285951] dark:bg-[#103b37] lg:static lg:translate-x-0 ${mobileOpen ? "translate-x-0" : "-translate-x-full"}`}><div className="flex items-center justify-between px-2"><BrandLogo dark={dark} priority /><button type="button" onClick={() => setMobileOpen(false)} aria-label="Close dashboard menu" className="rounded-lg p-1.5 text-[#6f9189] lg:hidden"><X size={18} /></button></div><nav className="mt-8 space-y-1 text-[11px] font-semibold" aria-label="Dashboard navigation"><Link href="/dashboard" onClick={() => setMobileOpen(false)} className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-[#526d67] transition hover:bg-[#eaf8f3] hover:text-[#0d766a] dark:text-[#afd0c6] dark:hover:bg-[#164c46] dark:hover:text-[#a9ead5]"><ChefHat size={14} /> Dashboard <ChevronRight className="ml-auto" size={13} /></Link><Link href="/dashboard/packages" onClick={() => setMobileOpen(false)} className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-[#526d67] transition hover:bg-[#eaf8f3] hover:text-[#0d766a] dark:text-[#afd0c6] dark:hover:bg-[#164c46] dark:hover:text-[#a9ead5]"><ChefHat size={14} /> Explore Packages <ChevronRight className="ml-auto" size={13} /></Link><Link href="/dashboard/bookings" onClick={() => setMobileOpen(false)} className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-[#526d67] transition hover:bg-[#eaf8f3] hover:text-[#0d766a] dark:text-[#afd0c6] dark:hover:bg-[#164c46] dark:hover:text-[#a9ead5]"><CalendarDays size={14} /> My Bookings <ChevronRight className="ml-auto" size={13} /></Link><span className="flex items-center gap-3 rounded-lg bg-[#145b59] px-3 py-2.5 text-white"><WalletCards size={14} /> Payment History</span><Link href="/dashboard/profile" onClick={() => setMobileOpen(false)} className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-[#526d67] transition hover:bg-[#eaf8f3] hover:text-[#0d766a] dark:text-[#afd0c6] dark:hover:bg-[#164c46] dark:hover:text-[#a9ead5]"><UsersRound size={14} /> My Profile <ChevronRight className="ml-auto" size={13} /></Link></nav><div className="mt-auto space-y-1"><DashboardBackToHome dark={dark} /><button type="button" onClick={handleSignOut} className="flex items-center gap-3 px-3 py-2.5 text-[11px] font-semibold text-[#b14f4f] transition hover:text-[#8e3030]"><ChevronRight className="rotate-180" size={14} /> Logout</button></div></aside><div className="min-w-0 flex-1"><header className="relative z-20 border-b border-[#dce8e3] bg-white/90 px-5 py-3 backdrop-blur dark:border-[#285951] dark:bg-[#092f2c]/90 lg:px-8"><div className="flex items-center justify-between gap-4"><button type="button" onClick={() => setMobileOpen(true)} aria-label="Open dashboard menu" className="rounded-lg p-2 text-[#0d766a] lg:hidden"><Menu size={20} /></button><div className="min-w-0"><h1 className="truncate text-base font-bold tracking-[-.02em] sm:text-lg">Payment History</h1><p className="truncate text-[10px] text-[#78918c] dark:text-[#afd0c6]">Welcome back, {displayName}!</p></div><div className="ml-auto flex items-center gap-2"><button type="button" onClick={() => setDark(!dark)} aria-label="Toggle color theme" className="grid size-8 place-items-center rounded-lg border border-[#d7ebe5] text-[#0d766a] dark:border-[#2d625b] dark:text-[#a9ead5]">{dark ? <Sun size={14} /> : <Moon size={14} />}</button><DashboardAccount name={account?.name || authUser?.name} email={account?.email || authUser?.email} image={account?.image || authUser?.image} role={account?.role || authUser?.role} dark={dark} /></div></div></header><section className="px-5 py-6 lg:px-8 lg:py-8"><div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><h2 className="text-2xl font-bold tracking-[-.04em] sm:text-3xl">Payment History</h2><p className="mt-2 text-xs text-[#78918c] dark:text-[#afd0c6]">View and manage your catering payment records.</p></div><Link href="/dashboard/bookings" className="inline-flex items-center justify-center gap-2 self-start rounded-lg border border-[#cfe5de] px-4 py-2.5 text-[10px] font-bold text-[#0d766a] transition hover:bg-[#eaf8f3] sm:self-auto dark:border-[#2d625b] dark:text-[#9de5cc]"><CalendarDays size={13} /> My Bookings</Link></div><div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{statCards.map(([Icon, label, value, helper]) => <article key={label} className="rounded-xl border border-[#dce8e3] bg-white p-4 shadow-sm dark:border-[#285951] dark:bg-[#16443f]"><div className="flex items-start justify-between gap-3"><span className="grid size-8 place-items-center rounded-lg bg-[#e8f7f1] text-[#0d766a] dark:bg-[#1d665c] dark:text-[#a9ead5]"><Icon size={15} /></span><span className="rounded-full bg-[#effaf6] px-2 py-1 text-[8px] font-bold text-[#3b9b83] dark:bg-[#1b574f] dark:text-[#9de5cc]">All time</span></div><p className="mt-4 text-xl font-bold tracking-[-.04em] sm:text-2xl">{value}</p><p className="mt-1 text-[10px] font-bold">{label}</p><p className="mt-1 text-[9px] text-[#78918c] dark:text-[#afd0c6]">{helper}</p></article>)}</div><form onSubmit={handleSearch} className="mt-5 rounded-2xl border border-[#dce8e3] bg-white p-4 shadow-sm dark:border-[#285951] dark:bg-[#103b37]"><div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center"><div><h2 className="text-sm font-bold">Filter Payment Records</h2><p className="mt-1 text-[10px] text-[#78918c] dark:text-[#afd0c6]">Search transactions by ID, status, or payment date.</p></div><button type="button" onClick={clearFilters} className="self-start rounded-full border border-[#cfe5de] px-3 py-1.5 text-[9px] font-bold text-[#0d766a] transition hover:bg-[#eaf8f3] sm:self-auto dark:border-[#2d625b] dark:text-[#9de5cc]">Clear filters</button></div><div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_auto]"><label className="block"><span className="mb-1.5 block text-[9px] font-bold uppercase tracking-[.06em] text-[#78918c] dark:text-[#a9c9c0]">Search by transaction ID</span><span className="flex h-10 items-center gap-2 rounded-lg border border-[#e2efeb] bg-[#f8fcfb] px-3 focus-within:border-[#72cbb0] dark:border-[#285951] dark:bg-[#0d3935]"><Search size={13} className="shrink-0 text-[#0b8a77]" /><span className="sr-only">Search transaction ID</span><input value={searchInput} onChange={(event) => setSearchInput(event.target.value)} placeholder="Enter transaction ID..." className="min-w-0 flex-1 bg-transparent text-[10px] outline-none placeholder:text-[#8ca59f]" /></span></label><SelectField label="Payment status" value={status} onChange={(value) => { setIsLoading(true); setStatus(value); setPage(1); }}><option value="">All statuses</option><option value="paid">Paid</option><option value="pending">Pending</option><option value="failed">Failed</option><option value="refunded">Refunded</option><option value="unpaid">Unpaid</option></SelectField><label className="block"><span className="mb-1.5 block text-[9px] font-bold uppercase tracking-[.06em] text-[#78918c] dark:text-[#a9c9c0]">Payment date</span><input type="date" value={paymentDate} onChange={(event) => { setIsLoading(true); setPaymentDate(event.target.value); setPage(1); }} className="h-10 w-full rounded-lg border border-[#e2efeb] bg-[#f8fcfb] px-3 text-[10px] outline-none focus:border-[#72cbb0] dark:border-[#285951] dark:bg-[#0d3935]" /></label><button type="submit" className="inline-flex h-10 items-center justify-center gap-2 self-end rounded-lg bg-[#0e766a] px-4 text-[10px] font-bold text-white transition hover:bg-[#095d54]"><Filter size={13} /> List</button></div></form><div className="mt-5 flex flex-wrap items-center justify-between gap-2"><p className="text-[10px] text-[#78918c] dark:text-[#afd0c6]">{isLoading ? "Loading transactions..." : `Showing ${pagination.totalPayments} transactions`}</p><span className="text-[10px] text-[#8aa39d] dark:text-[#a9c9c0]">Page {pagination.currentPage} of {pagination.totalPages || 1}</span></div>{error && !isLoading && <div className="mt-4 rounded-2xl border border-dashed border-[#e4b8b8] bg-white px-6 py-16 text-center dark:bg-[#103b37]"><p className="text-sm font-bold text-[#a44747]">{error}</p>{error.toLowerCase().includes("signed in") ? <Link href="/login" className="mt-4 inline-flex rounded-full bg-[#145b59] px-4 py-2.5 text-xs font-semibold text-white">Sign in to continue</Link> : <button type="button" onClick={() => { setIsLoading(true); setReloadKey((value) => value + 1); }} className="mt-3 text-xs font-semibold text-[#0b766a]">Try again</button>}</div>}{isLoading && <div className="mt-4 rounded-2xl border border-[#dce8e3] bg-white px-6 py-16 text-center dark:border-[#285951] dark:bg-[#103b37]"><p className="text-sm font-semibold">Loading your payment records...</p></div>}{!isLoading && !error && payments.length === 0 && <div className="mt-4 rounded-2xl border border-dashed border-[#b9ddd3] bg-white px-6 py-16 text-center dark:border-[#34736b] dark:bg-[#103f3b]"><WalletCards size={22} className="mx-auto text-[#0b8a77]" /><p className="mt-3 text-sm font-bold">No payment records found.</p><p className="mt-1 text-[11px] text-[#78918c] dark:text-[#afd0c6]">Payment records will appear here after a payment is processed.</p>{(search || status || paymentDate) && <button type="button" onClick={clearFilters} className="mt-3 text-xs font-semibold text-[#0b766a]">Clear filters</button>}</div>}{!isLoading && !error && payments.length > 0 && <><div className="mt-4 overflow-hidden rounded-xl border border-[#dce8e3] bg-white shadow-sm dark:border-[#285951] dark:bg-[#103b37]"><div className="hidden overflow-x-auto lg:block"><table className="w-full min-w-[1040px] text-left text-[10px]"><thead className="bg-[#f8fcfb] text-[8px] font-bold uppercase tracking-[.08em] text-[#8aa39d] dark:bg-[#16443f]"><tr><th className="px-3 py-3">Transaction ID</th><th className="px-3 py-3">Booking ref</th><th className="px-3 py-3">Package name</th><th className="px-3 py-3">Payment date</th><th className="px-3 py-3">Method</th><th className="px-3 py-3">Amount</th><th className="px-3 py-3">Status</th><th className="px-3 py-3">Action</th></tr></thead><tbody>{payments.map((payment) => <PaymentRow key={payment._id} payment={payment} />)}</tbody></table></div><div className="space-y-3 p-3 lg:hidden">{payments.map((payment) => <PaymentCard key={payment._id} payment={payment} />)}</div></div><div className="mt-8 flex items-center justify-center gap-2"><button type="button" aria-label="Previous page" disabled={pagination.currentPage <= 1} onClick={() => { setIsLoading(true); setPage(pagination.currentPage - 1); }} className="grid size-8 place-items-center rounded-full border border-[#d8ebe5] text-[#78918c] disabled:cursor-not-allowed disabled:opacity-40 dark:border-[#2b6159]"><ChevronRight className="rotate-180" size={14} /></button>{pageNumbers.map((pageNumber) => <button type="button" key={pageNumber} onClick={() => { setIsLoading(true); setPage(pageNumber); }} className={`grid size-8 place-items-center rounded-full text-[11px] font-bold ${pageNumber === pagination.currentPage ? "bg-[#0e766a] text-white" : "text-[#78918c] hover:bg-[#e7f7f1] dark:text-[#b4d6cb]"}`}>{pageNumber}</button>)}<button type="button" aria-label="Next page" disabled={pagination.currentPage >= pagination.totalPages} onClick={() => { setIsLoading(true); setPage(pagination.currentPage + 1); }} className="grid size-8 place-items-center rounded-full border border-[#d8ebe5] text-[#78918c] disabled:cursor-not-allowed disabled:opacity-40 dark:border-[#2b6159]"><ChevronRight size={14} /></button></div></>}</section></div></div></main>;
}
