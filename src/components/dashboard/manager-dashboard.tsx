"use client";

import {
  Bell,
  Building2,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  ClipboardList,
  CreditCard,
  DollarSign,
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
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
} from "recharts";
import BrandLogo from "@/components/shared/brand-logo";
import { DashboardAccount, DashboardBackToHome } from "@/components/dashboard/dashboard-account";
import { fetchManagerDashboard, type ManagerDashboardBooking, type ManagerDashboardData } from "@/lib/manager-dashboard-api";
import { useAuthSession } from "@/lib/auth-session";
import { getUserFacingError, showError } from "@/lib/notifications/toast";

function formatMoney(amount: number) {
  return `৳${amount.toLocaleString("en-BD", { maximumFractionDigits: 0 })}`;
}

function formatDate(value: string | null) {
  if (!value) return "Not scheduled";
  const parsedDate = new Date(value);
  if (Number.isNaN(parsedDate.getTime())) return value;

  return parsedDate.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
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

function StatCard({ icon: Icon, label, value, helper, id }: { icon: typeof LayoutDashboard; label: string; value: string | number; helper: string; id?: string }) {
  return <article id={id} className="rounded-xl border border-[#dce8e3] bg-white p-4 shadow-[0_8px_24px_rgba(20,91,89,.05)] dark:border-[#285951] dark:bg-[#16443f]">
    <div className="flex items-start justify-between gap-3">
      <span className="grid size-8 place-items-center rounded-lg bg-[#e8f7f1] text-[#0d766a] dark:bg-[#1d665c] dark:text-[#a9ead5]"><Icon size={15} /></span>
      <span className="rounded-full bg-[#effaf6] px-2 py-1 text-[8px] font-bold text-[#3b9b83] dark:bg-[#1b574f] dark:text-[#9de5cc]">All time</span>
    </div>
    <p className="mt-4 text-2xl font-bold tracking-[-.04em]">{value}</p>
    <p className="mt-1 text-[10px] font-bold">{label}</p>
    <p className="mt-1 text-[9px] text-[#78918c] dark:text-[#afd0c6]">{helper}</p>
  </article>;
}

function SidebarLink({ href, label, icon: Icon, active = false, onClick }: { href: string; label: string; icon: typeof LayoutDashboard; active?: boolean; onClick: () => void }) {
  return <Link href={href} onClick={onClick} className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-[11px] font-semibold transition ${active ? "bg-[#145b59] text-white" : "text-[#526d67] hover:bg-[#eaf8f3] hover:text-[#0d766a] dark:text-[#afd0c6] dark:hover:bg-[#164c46] dark:hover:text-[#a9ead5]"}`}>
    <Icon size={14} />
    <span>{label}</span>
    {!active && <ChevronRight className="ml-auto" size={13} />}
  </Link>;
}

function BookingRow({ booking }: { booking: ManagerDashboardBooking }) {
  return <tr className="border-t border-[#edf3f1] dark:border-[#285951]">
    <td className="px-4 py-3.5"><p className="font-semibold text-[#173f3a] dark:text-white">{booking.customer.name}</p><p className="mt-1 text-[9px] text-[#8aa39d]">{booking.customer.email || "Customer"}</p></td>
    <td className="px-4 py-3.5"><p className="font-semibold text-[#173f3a] dark:text-white">{booking.packageName}</p><p className="mt-1 text-[9px] text-[#8aa39d]">#{booking.bookingNumber}</p></td>
    <td className="px-4 py-3.5 text-[#56756e] dark:text-[#afd0c6]">{formatDate(booking.eventDate)}</td>
    <td className="px-4 py-3.5 text-[#56756e] dark:text-[#afd0c6]">{booking.guestCount ?? "—"}</td>
    <td className="px-4 py-3.5 font-semibold text-[#173f3a] dark:text-white">{formatMoney(booking.totalAmount)}</td>
    <td className="px-4 py-3.5"><span className={`inline-flex rounded-full border px-2 py-1 text-[8px] font-bold ${statusClass(booking.bookingStatus)}`}>{statusLabel(booking.bookingStatus)}</span></td>
    <td className="px-4 py-3.5"><Link href={`/dashboard/bookings/${booking._id}`} className="rounded-lg bg-[#eff8f5] px-2.5 py-2 text-[9px] font-bold text-[#0d766a] transition hover:bg-[#dff5ed] dark:bg-[#1d665c] dark:text-[#a9ead5]">View details</Link></td>
  </tr>;
}

function BookingCard({ booking }: { booking: ManagerDashboardBooking }) {
  return <article className="rounded-xl border border-[#dce8e3] bg-white p-3 dark:border-[#285951] dark:bg-[#16443f]">
    <div className="flex items-start justify-between gap-3"><div><p className="text-[11px] font-bold">{booking.customer.name}</p><p className="mt-1 text-[9px] text-[#8aa39d]">{booking.packageName} · #{booking.bookingNumber}</p></div><span className={`rounded-full border px-2 py-1 text-[8px] font-bold ${statusClass(booking.bookingStatus)}`}>{statusLabel(booking.bookingStatus)}</span></div>
    <div className="mt-3 grid grid-cols-3 gap-2 text-[9px] text-[#718f89] dark:text-[#afd0c6]"><span><strong className="block text-[8px] uppercase tracking-wide text-[#9ab1ac]">Event</strong>{formatDate(booking.eventDate)}</span><span><strong className="block text-[8px] uppercase tracking-wide text-[#9ab1ac]">Guests</strong>{booking.guestCount ?? "—"}</span><span><strong className="block text-[8px] uppercase tracking-wide text-[#9ab1ac]">Amount</strong>{formatMoney(booking.totalAmount)}</span></div>
    <Link href={`/dashboard/bookings/${booking._id}`} className="mt-3 inline-flex rounded-lg bg-[#eff8f5] px-2.5 py-2 text-[9px] font-bold text-[#0d766a] dark:bg-[#1d665c] dark:text-[#a9ead5]">View details</Link>
  </article>;
}

function UpcomingEvent({ booking }: { booking: ManagerDashboardBooking }) {
  return <article className="border-b border-[#edf3f1] py-3 last:border-b-0 dark:border-[#285951]">
    <div className="flex items-start justify-between gap-3"><div className="min-w-0"><p className="truncate text-[11px] font-bold">{booking.packageName}</p><p className="mt-1 truncate text-[9px] text-[#78918c] dark:text-[#afd0c6]">{booking.customer.name}</p></div><span className={`shrink-0 rounded-full border px-2 py-1 text-[8px] font-bold ${statusClass(booking.bookingStatus)}`}>{statusLabel(booking.bookingStatus)}</span></div>
    <p className="mt-2 flex items-center gap-1.5 text-[9px] text-[#718f89] dark:text-[#afd0c6]"><CalendarDays size={12} className="text-[#0d766a]" /> {formatDate(booking.eventDate)} <span className="text-[#b0c5bf]">·</span> {booking.eventLocation}</p>
  </article>;
}

function ManagerCharts({ stats, revenue }: Pick<ManagerDashboardData, "stats" | "revenue">) {
  const activity = [
    { label: "Packages", value: stats.totalPackages },
    { label: "Requests", value: stats.totalBookingRequests },
    { label: "Confirmed", value: stats.confirmedBookings },
    { label: "Completed", value: stats.completedEvents },
  ];
  const payments = [
    { label: "Received", value: revenue.totalRevenueReceived, color: "#62c6a5" },
    { label: "Awaiting", value: revenue.pendingCustomerPayments, color: "#e3a93c" },
  ];

  return <div className="mt-6 grid min-w-0 gap-4 xl:grid-cols-2">
    <section className="min-w-0 rounded-xl border border-[#dce8e3] bg-white p-4 shadow-[0_8px_24px_rgba(20,91,89,.05)] dark:border-[#285951] dark:bg-[#16443f]">
      <h2 className="text-sm font-bold">Business Overview</h2>
      <p className="mt-1 text-[9px] text-[#78918c] dark:text-[#afd0c6]">Current manager account totals</p>
      <div className="mt-3 h-52 min-w-0" role="img" aria-label="Interactive chart comparing package and booking totals">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={activity} margin={{ top: 8, right: 4, left: 4, bottom: 0 }}>
            <CartesianGrid vertical={false} stroke="#dce8e3" strokeDasharray="3 3" />
            <XAxis dataKey="label" tick={{ fill: "#78918c", fontSize: 9 }} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={{ borderRadius: 10, borderColor: "#dce8e3", fontSize: 11 }} />
            <Bar dataKey="value" name="Total" fill="#62c6a5" radius={[4, 4, 0, 0]} activeBar={{ fill: "#145b59" }} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </section>
    <section className="min-w-0 rounded-xl border border-[#dce8e3] bg-white p-4 shadow-[0_8px_24px_rgba(20,91,89,.05)] dark:border-[#285951] dark:bg-[#16443f]">
      <h2 className="text-sm font-bold">Payments Snapshot</h2>
      <p className="mt-1 text-[9px] text-[#78918c] dark:text-[#afd0c6]">Verified revenue and customer payments awaiting settlement</p>
      <div className="mt-3 h-52 min-w-0" role="img" aria-label="Interactive chart comparing received and pending payments">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={payments} margin={{ top: 8, right: 4, left: 4, bottom: 0 }}>
            <CartesianGrid vertical={false} stroke="#dce8e3" strokeDasharray="3 3" />
            <XAxis dataKey="label" tick={{ fill: "#78918c", fontSize: 9 }} axisLine={false} tickLine={false} />
            <Tooltip formatter={(value) => [formatMoney(Number(value ?? 0)), "Amount"]} contentStyle={{ borderRadius: 10, borderColor: "#dce8e3", fontSize: 11 }} />
            <Bar dataKey="value" name="Amount" radius={[4, 4, 0, 0]} activeBar={{ fill: "#145b59" }}>
              {payments.map((item) => <Cell key={item.label} fill={item.color} />)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </section>
  </div>;
}

export default function ManagerDashboard() {
  const router = useRouter();
  const [dark, setDark] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notificationOpen, setNotificationOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [data, setData] = useState<ManagerDashboardData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const { signOut } = useAuthSession();

  async function loadDashboard() {
    setIsLoading(true);
    setError("");

    try {
      setData(await fetchManagerDashboard());
    } catch (requestError: unknown) {
      const message = getUserFacingError(requestError, "Unable to load the manager dashboard.");
      setError(message);
      showError(message);
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    let active = true;

    fetchManagerDashboard()
      .then((dashboard) => {
        if (active) setData(dashboard);
      })
      .catch((requestError: unknown) => {
        if (active) {
          const message = getUserFacingError(requestError, "Unable to load the manager dashboard.");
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

  const filteredBookings = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();
    if (!normalizedQuery) return data?.recentBookingRequests || [];

    return (data?.recentBookingRequests || []).filter((booking) => [
      booking.customer.name,
      booking.customer.email,
      booking.packageName,
      booking.bookingNumber,
      booking.eventLocation,
    ].some((value) => value?.toLowerCase().includes(normalizedQuery)));
  }, [data?.recentBookingRequests, searchQuery]);

  const stats = data?.stats;
  const pendingRequests = stats?.totalBookingRequests ? data?.recentBookingRequests.filter((booking) => booking.bookingStatus === "pending").length || 0 : 0;
  const statCards = [
    [PackageCheck, "Total Catering Packages", stats?.totalPackages ?? 0, "Active menus in your catalogue", "packages"],
    [ClipboardList, "Total Booking Requests", stats?.totalBookingRequests ?? 0, "All customer requests", undefined],
    [CheckCircle2, "Confirmed Bookings", stats?.confirmedBookings ?? 0, "Upcoming events ready", undefined],
    [CalendarDays, "Completed Events", stats?.completedEvents ?? 0, "Successfully hosted events", undefined],
    [DollarSign, "Total Revenue Received", formatMoney(stats?.totalRevenueReceived ?? 0), "Settled customer payments", undefined],
    [WalletCards, "Completed Events Awaiting Payment", stats?.completedAwaitingPayment ?? 0, "Completed but unpaid", undefined],
  ] as const;

  return <main className={`caterza-dashboard ${dark ? "dark min-h-screen bg-[#102625] text-[#eaf5f0]" : "min-h-screen bg-[#f2f8f7] text-[#193936]"}`}>
    <div className="flex min-h-screen">
      {mobileOpen && <button type="button" aria-label="Close manager menu" onClick={() => setMobileOpen(false)} className="fixed inset-0 z-30 bg-[#062f2b]/40 lg:hidden" />}
      <aside className={`fixed inset-y-0 left-0 z-40 flex w-64 shrink-0 flex-col border-r border-[#dce8e3] bg-white px-4 py-5 transition-transform dark:border-[#285951] dark:bg-[#103b37] lg:static lg:translate-x-0 ${mobileOpen ? "translate-x-0" : "-translate-x-full"}`}>
        <div className="flex items-center justify-between px-2"><div><BrandLogo dark={dark} priority /><p className="ml-10 mt-0.5 text-[9px] font-bold uppercase tracking-[.14em] text-[#0d766a] dark:text-[#62c6a5]">Manager portal</p></div><button type="button" onClick={() => setMobileOpen(false)} aria-label="Close manager menu" className="rounded-lg p-1.5 text-[#6f9189] lg:hidden"><X size={18} /></button></div>
        <nav className="mt-8 space-y-1" aria-label="Manager dashboard navigation">
          <SidebarLink href="/dashboard/manager" label="Dashboard" icon={LayoutDashboard} active onClick={() => setMobileOpen(false)} />
          <SidebarLink href="/dashboard/manager/packages" label="My Packages" icon={PackageCheck} onClick={() => setMobileOpen(false)} />
          <SidebarLink href="/dashboard/manager/booking-requests" label="Booking Requests" icon={ClipboardList} onClick={() => setMobileOpen(false)} />
          <SidebarLink href="/dashboard/manager/events" label="Events" icon={CalendarDays} onClick={() => setMobileOpen(false)} />
          <SidebarLink href="/dashboard/manager/payments" label="Payments" icon={CreditCard} onClick={() => setMobileOpen(false)} />
          <SidebarLink href="/dashboard/manager/profile" label="Business Profile" icon={Building2} onClick={() => setMobileOpen(false)} />
        </nav>
        <div className="mt-auto space-y-1"><DashboardBackToHome dark={dark} /><button type="button" onClick={handleSignOut} className="flex items-center gap-3 px-3 py-2.5 text-[11px] font-semibold text-[#b14f4f] transition hover:text-[#8e3030]"><ChevronRight className="rotate-180" size={14} /> Logout</button></div>
      </aside>

      <div className="min-w-0 flex-1">
        <header className="relative z-20 border-b border-[#dce8e3] bg-white/95 px-5 py-3 dark:border-[#285951] dark:bg-[#092f2c]/95 lg:px-8">
          <div className="flex items-center justify-between gap-4"><button type="button" onClick={() => setMobileOpen(true)} aria-label="Open manager menu" className="rounded-lg p-2 text-[#0d766a] lg:hidden"><Menu size={20} /></button><div className="min-w-0"><h1 className="truncate text-base font-bold tracking-[-.02em] sm:text-lg">Dashboard Overview</h1><p className="truncate text-[10px] text-[#78918c] dark:text-[#afd0c6]">Welcome back, {data?.user.businessName || "Manager Portal"} · Manager Portal</p></div><div className="ml-auto flex items-center gap-2"><label className="hidden items-center gap-2 rounded-lg border border-[#dce8e3] bg-[#f8fcfb] px-3 py-2 text-[10px] text-[#78918c] dark:border-[#285951] dark:bg-[#103b37] dark:text-[#afd0c6] md:flex"><Search size={14} /><span className="sr-only">Search bookings</span><input value={searchQuery} onChange={(event) => setSearchQuery(event.target.value)} placeholder="Search bookings..." className="w-36 bg-transparent outline-none placeholder:text-[#9bb2ad] lg:w-44" /></label><button type="button" onClick={() => setDark(!dark)} aria-label="Toggle color theme" className="grid size-8 place-items-center rounded-lg border border-[#d7ebe5] text-[#0d766a] dark:border-[#2d625b] dark:text-[#a9ead5]">{dark ? <Sun size={14} /> : <Moon size={14} />}</button><div className="relative"><button type="button" onClick={() => setNotificationOpen(!notificationOpen)} aria-expanded={notificationOpen} aria-label="Open notifications" className="grid size-8 place-items-center rounded-lg border border-[#d7ebe5] text-[#0d766a] dark:border-[#2d625b] dark:text-[#a9ead5]"><Bell size={14} /></button>{notificationOpen && <div className="absolute right-0 top-[calc(100%+8px)] z-30 w-64 rounded-xl border border-[#d7ebe5] bg-white p-3 shadow-[0_12px_30px_rgba(20,91,89,.14)] dark:border-[#2d625b] dark:bg-[#16433f]"><p className="text-[11px] font-bold">Manager updates</p><p className="mt-2 text-[10px] text-[#718f89] dark:text-[#b5d7ce]">{pendingRequests ? `You have ${pendingRequests} pending booking request${pendingRequests === 1 ? "" : "s"}.` : "No pending booking requests right now."}</p><p className="mt-1 text-[10px] text-[#718f89] dark:text-[#b5d7ce]">{stats?.completedAwaitingPayment || 0} completed event{stats?.completedAwaitingPayment === 1 ? " is" : "s are"} awaiting payment.</p></div>}</div>{data && <DashboardAccount name={data.user.name} email={data.user.email} image={data.user.image} role={data.user.role} dark={dark} />}</div></div>
        </header>

        <section id="overview" className="px-5 py-6 lg:px-8 lg:py-8">
          {isLoading && <div className="rounded-2xl border border-[#dce8e3] bg-white px-6 py-16 text-center dark:border-[#285951] dark:bg-[#103b37]"><p className="text-sm font-semibold">Loading your manager dashboard...</p></div>}
          {error && !isLoading && <div className="rounded-2xl border border-dashed border-[#e4b8b8] bg-white px-6 py-16 text-center dark:border-[#754646] dark:bg-[#103b37]"><p className="text-sm font-bold text-[#a44747]">{error}</p><div className="mt-4 flex justify-center gap-2"><button type="button" onClick={() => void loadDashboard()} className="rounded-lg bg-[#145b59] px-4 py-2 text-xs font-semibold text-white">Try again</button><Link href="/login" className="rounded-lg border border-[#c6ddd5] px-4 py-2 text-xs font-semibold text-[#145b59] dark:border-[#31544b] dark:text-[#a9ead5]">Sign in</Link></div></div>}
          {!isLoading && !error && data && <>
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{statCards.map(([Icon, label, value, helper, id]) => <StatCard key={label} icon={Icon} label={label} value={value} helper={helper} id={id} />)}</div>

            <ManagerCharts stats={data.stats} revenue={data.revenue} />

            <section id="payments" className="mt-6 rounded-xl border border-[#dce8e3] bg-white p-4 shadow-[0_8px_24px_rgba(20,91,89,.05)] dark:border-[#285951] dark:bg-[#103b37]"><div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center"><div><h2 className="text-sm font-bold">Payment &amp; Revenue Overview</h2><p className="mt-1 text-[10px] text-[#78918c] dark:text-[#afd0c6]">Revenue is calculated from verified customer payments.</p></div><span className="text-[9px] text-[#78918c] dark:text-[#afd0c6]">Manager-owned bookings only</span></div><div className="mt-4 grid gap-3 md:grid-cols-3"><div className="rounded-lg bg-[#f7fbfa] p-3 dark:bg-[#16443f]"><p className="text-[9px] text-[#78918c] dark:text-[#afd0c6]">Total revenue received</p><p className="mt-1 text-lg font-bold">{formatMoney(data.revenue.totalRevenueReceived)}</p><span className="mt-1 inline-flex rounded-full bg-[#e9faf3] px-2 py-1 text-[8px] font-bold text-[#267267] dark:bg-[#1b574f] dark:text-[#9de5cc]">Settled</span></div><div className="rounded-lg bg-[#f7fbfa] p-3 dark:bg-[#16443f]"><p className="text-[9px] text-[#78918c] dark:text-[#afd0c6]">Successful transactions</p><p className="mt-1 text-lg font-bold">{data.revenue.successfulTransactions}</p><span className="mt-1 inline-flex rounded-full bg-[#e9faf3] px-2 py-1 text-[8px] font-bold text-[#267267] dark:bg-[#1b574f] dark:text-[#9de5cc]">Verified</span></div><div className="rounded-lg border border-[#f0dfb9] bg-[#fffaf0] p-3 dark:border-[#755b2b] dark:bg-[#493c20]"><p className="text-[9px] text-[#8f774d] dark:text-[#f2ce7d]">Pending customer payments</p><p className="mt-1 text-lg font-bold text-[#8c6825] dark:text-[#f2ce7d]">{formatMoney(data.revenue.pendingCustomerPayments)}</p><span className="mt-1 inline-flex rounded-full bg-[#fff1cb] px-2 py-1 text-[8px] font-bold text-[#a4772b] dark:bg-[#604c22] dark:text-[#f2ce7d]">{data.revenue.pendingCustomerPaymentCount} awaiting payment</span></div></div></section>

            <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1.65fr)_minmax(280px,.8fr)]">
              <section id="booking-requests" className="overflow-hidden rounded-xl border border-[#dce8e3] bg-white shadow-[0_8px_24px_rgba(20,91,89,.05)] dark:border-[#285951] dark:bg-[#103b37]"><div className="flex flex-col justify-between gap-3 border-b border-[#edf3f1] px-4 py-4 sm:flex-row sm:items-center dark:border-[#285951]"><div><h2 className="text-sm font-bold">Recent Booking Requests</h2><p className="mt-1 text-[10px] text-[#78918c] dark:text-[#afd0c6]">Review the latest requests from your catering customers.</p></div><Link href="#booking-requests" className="text-[10px] font-semibold text-[#0d766a]">View all <ChevronRight className="ml-1 inline" size={12} /></Link></div>{filteredBookings.length > 0 ? <><div className="hidden overflow-x-auto md:block"><table className="w-full min-w-[820px] text-left text-[10px]"><thead className="bg-[#f8fcfb] text-[8px] font-bold uppercase tracking-[.08em] text-[#8aa39d] dark:bg-[#16443f]"><tr><th className="px-4 py-3">Customer</th><th className="px-4 py-3">Package</th><th className="px-4 py-3">Event date</th><th className="px-4 py-3">Guests</th><th className="px-4 py-3">Total amount</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Action</th></tr></thead><tbody>{filteredBookings.map((booking) => <BookingRow key={booking._id} booking={booking} />)}</tbody></table></div><div className="space-y-3 p-3 md:hidden">{filteredBookings.map((booking) => <BookingCard key={booking._id} booking={booking} />)}</div></> : <div className="px-6 py-14 text-center"><ClipboardList size={24} className="mx-auto text-[#0d766a]" /><p className="mt-3 text-sm font-bold">{searchQuery ? "No matching requests" : "No booking requests yet"}</p><p className="mt-1 text-[11px] text-[#78918c] dark:text-[#afd0c6]">{searchQuery ? "Try a different customer, package, or booking reference." : "New customer requests will appear here."}</p></div>}</section>

              <section id="upcoming-events" className="rounded-xl border border-[#dce8e3] bg-white p-4 shadow-[0_8px_24px_rgba(20,91,89,.05)] dark:border-[#285951] dark:bg-[#103b37]"><div className="flex items-center justify-between gap-3"><div><h2 className="text-sm font-bold">Upcoming Events</h2><p className="mt-1 text-[10px] text-[#78918c] dark:text-[#afd0c6]">Confirmed events on your schedule.</p></div><CalendarDays size={16} className="text-[#0d766a]" /></div>{data.upcomingEvents.length > 0 ? <div className="mt-3">{data.upcomingEvents.map((booking) => <UpcomingEvent key={booking._id} booking={booking} />)}</div> : <div className="py-12 text-center"><CalendarDays size={22} className="mx-auto text-[#0d766a]" /><p className="mt-3 text-[11px] font-bold">No upcoming events</p><p className="mt-1 text-[10px] text-[#78918c] dark:text-[#afd0c6]">Confirmed events will appear here.</p></div>}</section>
            </div>

            <section id="business-profile" className="mt-6 rounded-xl border border-[#dce8e3] bg-white p-4 shadow-[0_8px_24px_rgba(20,91,89,.05)] dark:border-[#285951] dark:bg-[#103b37]"><div className="flex items-center gap-3"><span className="grid size-9 place-items-center rounded-lg bg-[#e8f7f1] text-[#0d766a] dark:bg-[#1d665c] dark:text-[#a9ead5]"><UsersRound size={16} /></span><div><h2 className="text-sm font-bold">Business Profile</h2><p className="text-[10px] text-[#78918c] dark:text-[#afd0c6]">{data.user.businessName}</p></div></div><div className="mt-4 grid gap-3 text-[10px] sm:grid-cols-3"><div><p className="text-[#78918c] dark:text-[#afd0c6]">Manager</p><p className="mt-1 font-semibold">{data.user.name}</p></div><div><p className="text-[#78918c] dark:text-[#afd0c6]">Email</p><p className="mt-1 truncate font-semibold">{data.user.email || "Not available"}</p></div><div><p className="text-[#78918c] dark:text-[#afd0c6]">Role</p><p className="mt-1 font-semibold capitalize">{data.user.role}</p></div></div></section>
          </>}
        </section>
      </div>
    </div>
  </main>;
}
