"use client";

import {
  Building2,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  ClipboardList,
  CreditCard,
  LayoutDashboard,
  Menu,
  Moon,
  PackageCheck,
  Sun,
  UsersRound,
  WalletCards,
  X,
} from "lucide-react/dist/cjs/lucide-react.js";
import Link from "next/link";
import { useEffect, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import BrandLogo from "@/components/shared/brand-logo";
import { DashboardAccount, DashboardBackToHome } from "@/components/dashboard/dashboard-account";
import { useAuthSession } from "@/lib/auth-session";
import { fetchAdminDashboard, type AdminDashboardData, type AdminStatusDistribution } from "@/lib/admin-dashboard-api";
import { useRouter } from "next/navigation";
import { getUserFacingError, showError } from "@/lib/notifications/toast";

const statusColors: Record<AdminStatusDistribution["status"], string> = {
  pending: "#d98324",
  confirmed: "#145b59",
  rejected: "#db3a34",
  completed: "#62c6a5",
  cancelled: "#a9bdb7",
};

function formatMoney(amount: number) {
  return `৳${amount.toLocaleString("en-BD", { maximumFractionDigits: 0 })}`;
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
  if (["pending", "preparation", "in_progress"].includes(status)) return "border-[#f0dfb9] bg-[#fff8e9] text-[#a4772b] dark:border-[#755b2b] dark:bg-[#493c20] dark:text-[#f2ce7d]";
  if (["rejected", "cancelled", "failed"].includes(status)) return "border-[#efc7c7] bg-[#fff3f3] text-[#a44747] dark:border-[#754646] dark:bg-[#3d2424] dark:text-[#f2a9a9]";
  return "border-[#dcebe7] bg-[#f5fbf9] text-[#708c87] dark:border-[#31544b] dark:bg-[#16433f] dark:text-[#b8d0c7]";
}

function SidebarItem({ label, icon: Icon, active = false, href, onClick }: { label: string; icon: typeof LayoutDashboard; active?: boolean; href?: string; onClick: () => void }) {
  const className = `flex items-center gap-3 rounded-lg px-3 py-2.5 text-[11px] font-semibold transition ${active ? "bg-[#145b59] text-white" : "text-[#526d67] hover:bg-[#eaf8f3] hover:text-[#0d766a] dark:text-[#afd0c6] dark:hover:bg-[#164c46] dark:hover:text-[#a9ead5]"}`;
  const content = <><Icon size={14} /><span>{label}</span>{!active && <ChevronRight className="ml-auto" size={13} />}</>;

  const resolvedHref = href || (label === "Manage Transactions" ? "/dashboard/admin/transactions" : undefined);
  if (resolvedHref) return <Link href={resolvedHref} onClick={onClick} className={className}>{content}</Link>;
  return <span aria-disabled="true" title="This admin module is not part of the overview yet" className={`${className} cursor-not-allowed opacity-80`}>{content}</span>;
}

function StatCard({ icon: Icon, label, value, helper }: { icon: typeof LayoutDashboard; label: string; value: string | number; helper: string }) {
  return <article className="rounded-xl border border-[#dce8e3] bg-white p-4 shadow-[0_8px_24px_rgba(20,91,89,.05)] dark:border-[#285951] dark:bg-[#16443f]"><div className="flex items-start justify-between gap-3"><span className="grid size-8 place-items-center rounded-lg bg-[#e8f7f1] text-[#0d766a] dark:bg-[#1d665c] dark:text-[#a9ead5]"><Icon size={15} /></span><span className="rounded-full bg-[#effaf6] px-2 py-1 text-[8px] font-bold text-[#3b9b83] dark:bg-[#1b574f] dark:text-[#9de5cc]">Live data</span></div><p className="mt-4 text-2xl font-bold tracking-[-.04em]">{value}</p><p className="mt-1 text-[10px] font-bold">{label}</p><p className="mt-1 text-[9px] text-[#78918c] dark:text-[#afd0c6]">{helper}</p></article>;
}

function BookingDistribution({ distribution }: { distribution: AdminStatusDistribution[] }) {
  const total = distribution.reduce((sum, item) => sum + item.count, 0);
  return <section className="min-w-0 rounded-xl border border-[#dce8e3] bg-white p-4 shadow-[0_8px_24px_rgba(20,91,89,.05)] dark:border-[#285951] dark:bg-[#16443f]"><div><h2 className="text-sm font-bold">Booking Status Distribution</h2><p className="mt-1 text-[9px] text-[#78918c] dark:text-[#afd0c6]">Share of all platform bookings</p></div><div className="mt-4 grid items-center gap-3 sm:grid-cols-[minmax(120px,.8fr)_1fr]"><div className="relative h-40 min-w-0" role="img" aria-label="Interactive pie chart of booking statuses"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={distribution} dataKey="count" nameKey="status" innerRadius="57%" outerRadius="82%" paddingAngle={2} stroke="none">{distribution.map((item) => <Cell key={item.status} fill={statusColors[item.status]} />)}</Pie><Tooltip formatter={(value) => [`${Number(value ?? 0).toLocaleString()} bookings`, "Bookings"]} contentStyle={{ borderRadius: 10, borderColor: "#dce8e3", fontSize: 11 }} /></PieChart></ResponsiveContainer><div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center"><strong className="text-lg">{total.toLocaleString()}</strong><span className="text-[8px] text-[#78918c] dark:text-[#afd0c6]">Bookings</span></div></div><div className="space-y-2 text-[9px]">{distribution.map((item) => <div key={item.status} className="flex items-center gap-2"><span className="size-2 shrink-0 rounded-full" style={{ backgroundColor: statusColors[item.status] }} /><span className="flex-1">{statusLabel(item.status)}</span><strong>{item.count} ({total ? Math.round((item.count / total) * 100) : 0}%)</strong></div>)}</div></div></section>;
}

function MonthlyRevenue({ months }: { months: AdminDashboardData["monthlyRevenue"] }) {
  return <section className="min-w-0 rounded-xl border border-[#dce8e3] bg-white p-4 shadow-[0_8px_24px_rgba(20,91,89,.05)] dark:border-[#285951] dark:bg-[#16443f]"><div className="flex items-start justify-between gap-3"><div><h2 className="text-sm font-bold">Monthly Revenue</h2><p className="mt-1 text-[9px] text-[#78918c] dark:text-[#afd0c6]">Verified platform settlements</p></div><span className="rounded-md bg-[#e8f7f1] px-2 py-1 text-[8px] font-bold text-[#267267] dark:bg-[#1d665c] dark:text-[#9de5cc]">BDT</span></div><div className="mt-4 h-40 min-w-0" role="img" aria-label="Interactive monthly revenue bar chart"><ResponsiveContainer width="100%" height="100%"><BarChart data={months} margin={{ top: 8, right: 4, left: 4, bottom: 0 }}><CartesianGrid vertical={false} stroke="#dce8e3" strokeDasharray="3 3" /><XAxis dataKey="month" tick={{ fill: "#78918c", fontSize: 9 }} axisLine={false} tickLine={false} /><YAxis hide /><Tooltip formatter={(value) => [formatMoney(Number(value ?? 0)), "Revenue"]} contentStyle={{ borderRadius: 10, borderColor: "#dce8e3", fontSize: 11 }} /><Bar dataKey="amount" fill="#62c6a5" radius={[4, 4, 0, 0]} activeBar={{ fill: "#145b59" }} /></BarChart></ResponsiveContainer></div></section>;
}

function PopularPackages({ packages }: { packages: AdminDashboardData["popularPackages"] }) {
  return <section className="rounded-xl border border-[#dce8e3] bg-white p-4 shadow-[0_8px_24px_rgba(20,91,89,.05)] dark:border-[#285951] dark:bg-[#16443f]"><h2 className="text-sm font-bold">Popular Packages</h2><p className="mt-1 text-[9px] text-[#78918c] dark:text-[#afd0c6]">Most booked menus</p>{packages.length ? <div className="mt-4 space-y-3">{packages.map((packageItem) => <div key={`${packageItem.name}-${packageItem.category}`} className="flex items-start gap-3 border-b border-[#edf3f1] pb-3 last:border-0 last:pb-0 dark:border-[#285951]"><span className="grid size-7 shrink-0 place-items-center rounded-md bg-[#e8f7f1] text-[#0d766a] dark:bg-[#1d665c] dark:text-[#a9ead5]"><PackageCheck size={13} /></span><div className="min-w-0 flex-1"><p className="truncate text-[10px] font-bold">{packageItem.name}</p><p className="mt-0.5 truncate text-[8px] text-[#78918c] dark:text-[#afd0c6]">{packageItem.category}</p></div><strong className="text-[10px] text-[#0d766a] dark:text-[#62c6a5]">{packageItem.count}</strong></div>)}</div> : <p className="mt-8 text-center text-[10px] text-[#78918c] dark:text-[#afd0c6]">No package bookings yet.</p>}</section>;
}

function RecentActivity({ activity }: { activity: AdminDashboardData["recentActivity"] }) {
  if (!activity.length) return <section className="rounded-xl border border-dashed border-[#b9ddd3] bg-white px-6 py-16 text-center dark:border-[#39766c] dark:bg-[#103b37]"><ClipboardList size={24} className="mx-auto text-[#0d766a] dark:text-[#62c6a5]" /><p className="mt-3 text-sm font-bold">No platform activity yet</p><p className="mt-1 text-[11px] text-[#78918c] dark:text-[#afd0c6]">New bookings will appear here.</p></section>;

  return <section className="overflow-hidden rounded-xl border border-[#dce8e3] bg-white shadow-[0_8px_24px_rgba(20,91,89,.05)] dark:border-[#285951] dark:bg-[#103b37]"><div className="flex items-center justify-between border-b border-[#edf3f1] px-4 py-4 dark:border-[#285951]"><div><h2 className="text-sm font-bold">Recent Platform Activity</h2><p className="mt-1 text-[9px] text-[#78918c] dark:text-[#afd0c6]">Latest bookings submitted across registered catering managers</p></div><span className="rounded-lg bg-[#eff8f5] px-2.5 py-2 text-[9px] font-bold text-[#0d766a] dark:bg-[#1d665c] dark:text-[#a9ead5]">View all</span></div><div className="hidden overflow-x-auto md:block"><table className="w-full min-w-[930px] text-left text-[9px]"><thead className="bg-[#f8fcfb] text-[8px] font-bold uppercase tracking-[.08em] text-[#8aa39d] dark:bg-[#16443f]"><tr><th className="px-4 py-3">Booking number</th><th className="px-4 py-3">Customer</th><th className="px-4 py-3">Catering manager</th><th className="px-4 py-3">Package</th><th className="px-4 py-3">Event date</th><th className="px-4 py-3">Booking status</th><th className="px-4 py-3">Payment status</th></tr></thead><tbody>{activity.map((item) => <tr key={item._id} className="border-t border-[#edf3f1] dark:border-[#285951]"><td className="px-4 py-3 font-semibold">#{item.bookingNumber}</td><td className="px-4 py-3 font-semibold">{item.customerName}</td><td className="px-4 py-3">{item.managerName}</td><td className="px-4 py-3">{item.packageName}</td><td className="px-4 py-3">{formatDate(item.eventDate)}</td><td className="px-4 py-3"><span className={`rounded-full border px-2 py-1 text-[8px] font-bold ${statusClass(item.bookingStatus)}`}>{statusLabel(item.bookingStatus)}</span></td><td className="px-4 py-3"><span className={`rounded-full border px-2 py-1 text-[8px] font-bold ${statusClass(item.paymentStatus)}`}>{statusLabel(item.paymentStatus)}</span></td></tr>)}</tbody></table></div><div className="space-y-3 p-3 md:hidden">{activity.map((item) => <article key={item._id} className="rounded-lg border border-[#dce8e3] p-3 dark:border-[#285951]"><div className="flex items-start justify-between gap-2"><div><p className="text-[10px] font-bold">#{item.bookingNumber}</p><p className="mt-1 text-[9px] text-[#78918c] dark:text-[#afd0c6]">{item.customerName} · {item.managerName}</p></div><span className={`rounded-full border px-2 py-1 text-[8px] font-bold ${statusClass(item.bookingStatus)}`}>{statusLabel(item.bookingStatus)}</span></div><p className="mt-3 text-[10px] font-semibold">{item.packageName}</p><div className="mt-2 flex items-center justify-between text-[9px] text-[#78918c] dark:text-[#afd0c6]"><span>{formatDate(item.eventDate)}</span><span className={`rounded-full border px-2 py-1 text-[8px] font-bold ${statusClass(item.paymentStatus)}`}>{statusLabel(item.paymentStatus)}</span></div></article>)}</div></section>;
}

export default function AdminDashboard() {
  const router = useRouter();
  const { user, signOut } = useAuthSession();
  const [dark, setDark] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [data, setData] = useState<AdminDashboardData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadDashboard() {
    setIsLoading(true);
    setError("");
    try {
      setData(await fetchAdminDashboard());
    } catch (requestError: unknown) {
      const message = getUserFacingError(requestError, "Unable to load the admin dashboard.");
      setError(message);
      showError(message);
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    let active = true;
    fetchAdminDashboard().then((dashboard) => {
      if (active) setData(dashboard);
    }).catch((requestError: unknown) => {
      if (active) {
        const message = getUserFacingError(requestError, "Unable to load the admin dashboard.");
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

  async function handleSignOut() {
    await signOut();
    router.push("/");
    router.refresh();
  }

  return <main className={`caterza-dashboard ${dark ? "dark min-h-screen bg-[#102625] text-[#eaf5f0]" : "min-h-screen bg-[#f2f8f7] text-[#193936]"}`}><div className="flex min-h-screen">
    {mobileOpen && <button type="button" aria-label="Close admin menu" onClick={() => setMobileOpen(false)} className="fixed inset-0 z-30 bg-[#062f2b]/40 lg:hidden" />}
    <aside className={`fixed inset-y-0 left-0 z-40 flex w-64 shrink-0 flex-col border-r border-[#dce8e3] bg-white px-4 py-5 transition-transform dark:border-[#285951] dark:bg-[#103b37] lg:static lg:translate-x-0 ${mobileOpen ? "translate-x-0" : "-translate-x-full"}`}><div className="flex items-center justify-between px-2"><div><BrandLogo dark={dark} priority /><p className="ml-10 mt-0.5 text-[9px] font-bold uppercase tracking-[.14em] text-[#0d766a] dark:text-[#62c6a5]">Admin portal</p></div><button type="button" onClick={() => setMobileOpen(false)} aria-label="Close admin menu" className="rounded-lg p-1.5 text-[#6f9189] lg:hidden"><X size={18} /></button></div><nav className="mt-8 space-y-1" aria-label="Admin dashboard navigation"><SidebarItem href="/dashboard/admin" label="Dashboard" icon={LayoutDashboard} active onClick={() => setMobileOpen(false)} /><SidebarItem href="/dashboard/admin/managers" label="Manage Managers" icon={UsersRound} onClick={() => setMobileOpen(false)} /><SidebarItem href="/dashboard/admin/customers" label="Manage Customers" icon={UsersRound} onClick={() => setMobileOpen(false)} /><SidebarItem href="/dashboard/admin/packages" label="Manage Packages" icon={PackageCheck} onClick={() => setMobileOpen(false)} /><SidebarItem href="/dashboard/admin/categories" label="Manage Categories" icon={Building2} onClick={() => setMobileOpen(false)} /><SidebarItem href="/dashboard/admin/bookings" label="Manage Bookings" icon={CalendarDays} onClick={() => setMobileOpen(false)} /><SidebarItem label="Manage Transactions" icon={CreditCard} onClick={() => setMobileOpen(false)} /></nav><div className="mt-auto space-y-1"><DashboardBackToHome dark={dark} /><button type="button" onClick={handleSignOut} className="flex items-center gap-3 px-3 py-2.5 text-[11px] font-semibold text-[#b14f4f] transition hover:text-[#8e3030]"><ChevronRight className="rotate-180" size={14} /> Logout</button></div></aside>
    <div className="min-w-0 flex-1"><header className="relative z-20 border-b border-[#dce8e3] bg-white/95 px-5 py-3 dark:border-[#285951] dark:bg-[#092f2c]/95 lg:px-8"><div className="flex items-center justify-between gap-4"><button type="button" onClick={() => setMobileOpen(true)} aria-label="Open admin menu" className="rounded-lg p-2 text-[#0d766a] lg:hidden"><Menu size={20} /></button><div className="min-w-0"><h1 className="truncate text-base font-bold tracking-[-.02em] sm:text-lg">Admin Dashboard</h1><p className="truncate text-[10px] text-[#78918c] dark:text-[#afd0c6]">Welcome back, {user?.name || "Admin"} · Platform Overview</p></div><div className="ml-auto flex items-center gap-2"><button type="button" onClick={() => setDark(!dark)} aria-label="Toggle color theme" className="grid size-8 place-items-center rounded-lg border border-[#d7ebe5] text-[#0d766a] dark:border-[#2d625b] dark:text-[#a9ead5]">{dark ? <Sun size={14} /> : <Moon size={14} />}</button>{data && <DashboardAccount name={data.user.name} email={data.user.email} image={data.user.image} role={data.user.role} dark={dark} />}</div></div></header><section className="px-5 py-6 lg:px-8 lg:py-8"><p className="text-[9px] font-bold uppercase tracking-[.15em] text-[#0d766a] dark:text-[#62c6a5]">Platform overview</p><h2 className="mt-1 text-2xl font-bold tracking-[-.04em] sm:text-3xl">Admin Dashboard</h2><p className="mt-2 text-[11px] text-[#78918c] dark:text-[#afd0c6]">Real-time platform metrics across customers, catering managers, bookings, and transactions.</p>{isLoading && <div className="mt-6 rounded-xl border border-[#dce8e3] bg-white px-6 py-16 text-center dark:border-[#285951] dark:bg-[#103b37]"><p className="text-sm font-semibold">Loading platform metrics...</p></div>}{!isLoading && error && <div className="mt-6 rounded-xl border border-dashed border-[#e4b8b8] bg-white px-6 py-16 text-center dark:border-[#754646] dark:bg-[#103b37]"><p className="text-sm font-bold text-[#a44747]">{error}</p><div className="mt-4 flex justify-center gap-2"><button type="button" onClick={() => void loadDashboard()} className="rounded-lg bg-[#145b59] px-4 py-2 text-xs font-semibold text-white">Try again</button><Link href="/login" className="rounded-lg border border-[#c6ddd5] px-4 py-2 text-xs font-semibold text-[#145b59] dark:border-[#31544b] dark:text-[#a9ead5]">Sign in</Link></div></div>}{!isLoading && !error && data && <><div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-3"><StatCard icon={UsersRound} label="Total Registered Customers" value={data.stats.registeredCustomers.toLocaleString()} helper="Active customer accounts" /><StatCard icon={Building2} label="Total Catering Managers" value={data.stats.cateringManagers.toLocaleString()} helper="Verified catering partners" /><StatCard icon={PackageCheck} label="Total Catering Packages" value={data.stats.cateringPackages.toLocaleString()} helper="Published across categories" /><StatCard icon={CalendarDays} label="Total Bookings" value={data.stats.totalBookings.toLocaleString()} helper="All platform booking requests" /><StatCard icon={CheckCircle2} label="Total Completed Events" value={data.stats.completedEvents.toLocaleString()} helper="Delivered catering events" /><StatCard icon={WalletCards} label="Total Revenue Received" value={formatMoney(data.stats.totalRevenueReceived)} helper="Verified platform settlements" /></div><div className="mt-6 grid gap-4 xl:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)_minmax(240px,.8fr)]"><BookingDistribution distribution={data.bookingStatusDistribution} /><MonthlyRevenue months={data.monthlyRevenue} /><PopularPackages packages={data.popularPackages} /></div><div className="mt-6"><RecentActivity activity={data.recentActivity} /></div></>}</section></div>
  </div></main>;
}
