"use client";

import { Bell, CalendarDays, CheckCircle2, ChefHat, ChevronRight, Heart, Menu, Moon, ShieldCheck, Sun, UsersRound, WalletCards, X } from "lucide-react/dist/cjs/lucide-react.js";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import BrandLogo from "@/components/shared/brand-logo";
import { DashboardAccount, DashboardBackToHome } from "@/components/dashboard/dashboard-account";
import { useAuthSession } from "@/lib/auth-session";
import { getUserFacingError, showError } from "@/lib/notifications/toast";
import { fetchCustomerDashboard, fetchCustomerNotifications, markAllCustomerNotificationsRead, markCustomerNotificationRead, type CustomerDashboardBooking, type CustomerDashboardData, type CustomerNotification } from "@/lib/customer-dashboard-api";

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

function formatNotificationTime(value: string | null) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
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
  return bookingStatus === "completed" && ["unpaid", "failed"].includes(paymentStatus);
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

function StatCard({ icon: Icon, label, value, helper }: { icon: typeof ShieldCheck; label: string; value: string | number; helper: string }) {
  return <article className="rounded-xl border border-[#dce8e3] bg-white p-4 shadow-sm dark:border-[#285951] dark:bg-[#16443f]">
    <div className="flex items-start justify-between gap-3"><span className="grid size-8 place-items-center rounded-lg bg-[#e8f7f1] text-[#0d766a] dark:bg-[#1d665c] dark:text-[#a9ead5]"><Icon size={15} /></span><span className="rounded-full bg-[#effaf6] px-2 py-1 text-[8px] font-bold text-[#3b9b83] dark:bg-[#1b574f] dark:text-[#9de5cc]">All time</span></div>
    <p className="mt-4 text-2xl font-bold tracking-[-.04em]">{value}</p>
    <p className="mt-1 text-[10px] font-bold">{label}</p>
    <p className="mt-1 text-[9px] text-[#78918c] dark:text-[#afd0c6]">{helper}</p>
  </article>;
}

function BookingRow({ booking }: { booking: CustomerDashboardBooking }) {
  const eventDate = formatEventDate(booking.eventDate);

  return <tr className="border-t border-[#edf3f1] dark:border-[#285951]">
    <td className="px-4 py-3.5"><p className="font-semibold text-[#173f3a] dark:text-white">{booking.packageName}</p><p className="mt-1 text-[9px] text-[#8aa39d]">#{booking.bookingNumber}</p></td>
    <td className="px-4 py-3.5 text-[#56756e]"><span className="block">{eventDate.date}</span><span className="text-[9px] text-[#8aa39d]">{eventDate.year}</span></td>
    <td className="px-4 py-3.5 text-[#56756e]">{booking.guestCount ?? "—"}<span className="ml-1 text-[9px] text-[#8aa39d]">guests</span></td>
    <td className="px-4 py-3.5 font-semibold text-[#173f3a] dark:text-white">{formatMoney(booking.totalAmount)}</td>
    <td className="px-4 py-3.5"><span className={`inline-flex rounded-full border px-2 py-1 text-[8px] font-bold ${statusClass(booking.bookingStatus)}`}>{statusLabel(booking.bookingStatus)}</span></td>
    <td className="px-4 py-3.5"><span className={`inline-flex rounded-full border px-2 py-1 text-[8px] font-bold ${paymentBadgeClass(booking.bookingStatus, booking.paymentStatus)}`}>{paymentBadgeLabel(booking.bookingStatus, booking.paymentStatus)}</span></td>
    <td className="px-4 py-3.5"><Link href={`/dashboard/bookings/${booking._id}`} className="rounded-lg bg-[#eff8f5] px-2.5 py-2 text-[9px] font-bold text-[#0d766a] transition hover:bg-[#dff5ed] dark:bg-[#1d665c] dark:text-[#a9ead5]">View details</Link></td>
  </tr>;
}

function BookingCard({ booking }: { booking: CustomerDashboardBooking }) {
  const eventDate = formatEventDate(booking.eventDate);

  return <article className="rounded-xl border border-[#dce8e3] bg-white p-3 dark:border-[#285951] dark:bg-[#16443f]">
    <div className="flex items-start justify-between gap-3"><div><p className="text-[11px] font-bold">{booking.packageName}</p><p className="mt-1 text-[9px] text-[#8aa39d]">#{booking.bookingNumber}</p></div><span className={`rounded-full border px-2 py-1 text-[8px] font-bold ${statusClass(booking.bookingStatus)}`}>{statusLabel(booking.bookingStatus)}</span></div>
    <div className="mt-3 grid grid-cols-3 gap-2 text-[9px] text-[#718f89] dark:text-[#afd0c6]"><span><strong className="block text-[8px] uppercase tracking-wide text-[#9ab1ac]">Event</strong>{eventDate.date}</span><span><strong className="block text-[8px] uppercase tracking-wide text-[#9ab1ac]">Guests</strong>{booking.guestCount ?? "—"}</span><span><strong className="block text-[8px] uppercase tracking-wide text-[#9ab1ac]">Amount</strong>{formatMoney(booking.totalAmount)}</span></div>
    <p className="mt-3 text-[9px] text-[#718f89] dark:text-[#afd0c6]">Payment: <span className={`rounded-full border px-1.5 py-0.5 font-bold ${paymentBadgeClass(booking.bookingStatus, booking.paymentStatus)}`}>{paymentBadgeLabel(booking.bookingStatus, booking.paymentStatus)}</span></p>
  </article>;
}

export default function CustomerDashboard() {
  const router = useRouter();
  const [dark, setDark] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [data, setData] = useState<CustomerDashboardData | null>(null);
  const [notifications, setNotifications] = useState<CustomerNotification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [markingNotificationId, setMarkingNotificationId] = useState("");
  const [isMarkingAllRead, setIsMarkingAllRead] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const { signOut } = useAuthSession();

  useEffect(() => {
    let active = true;

    fetchCustomerDashboard()
      .then((dashboard) => {
        if (active) setData(dashboard);
      })
      .catch((requestError: unknown) => {
        if (active) {
          const message = getUserFacingError(requestError, "Unable to load your dashboard.");
          setError(message);
          showError(message);
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    fetchCustomerNotifications(10)
      .then((result) => {
        if (!active) return;
        setNotifications(result.notifications);
        setUnreadCount(result.unreadCount);
      })
      .catch(() => {
        // Notifications are supplementary; keep the dashboard usable if they fail to load.
      });

    return () => {
      active = false;
    };
  }, []);

  async function handleNotificationRead(notification: CustomerNotification) {
    if (notification.isRead || markingNotificationId) return;
    setMarkingNotificationId(notification._id);
    try {
      await markCustomerNotificationRead(notification._id);
      setNotifications((current) => current.map((item) => item._id === notification._id ? { ...item, isRead: true, readAt: new Date().toISOString() } : item));
      setUnreadCount((current) => Math.max(current - 1, 0));
    } catch (requestError: unknown) {
      showError(getUserFacingError(requestError, "Unable to update this notification."));
    } finally {
      setMarkingNotificationId("");
    }
  }

  async function handleMarkAllRead() {
    if (!unreadCount || isMarkingAllRead) return;
    setIsMarkingAllRead(true);
    try {
      await markAllCustomerNotificationsRead();
      setNotifications((current) => current.map((item) => ({ ...item, isRead: true })));
      setUnreadCount(0);
    } catch (requestError: unknown) {
      showError(getUserFacingError(requestError, "Unable to mark notifications as read."));
    } finally {
      setIsMarkingAllRead(false);
    }
  }

  async function handleSignOut() {
    await signOut();
    router.push("/");
    router.refresh();
  }

  const stats = data?.stats;
  const dashboardName = data?.user.name || "Customer";
  const statCards = [
    [CalendarDays, "Total Bookings", stats?.totalBookings ?? 0, "All catering requests"],
    [CalendarDays, "Pending Requests", stats?.pendingRequests ?? 0, "Awaiting caterer reply"],
    [CalendarDays, "Confirmed Bookings", stats?.confirmedBookings ?? 0, "Upcoming events ready"],
    [CheckCircle2, "Completed Events", stats?.completedEvents ?? 0, "Successfully hosted events"],
    [WalletCards, "Total Amount Paid", formatMoney(stats?.totalAmountPaid ?? 0), "Across settled bookings"],
  ] as const;

  return <main className={`caterza-dashboard ${dark ? "dark min-h-screen bg-[#102625] text-[#eaf5f0]" : "min-h-screen bg-[#f2f8f7] text-[#193936]"}`}>
    <div className="flex min-h-screen">
      {mobileOpen && <button type="button" aria-label="Close dashboard menu" onClick={() => setMobileOpen(false)} className="fixed inset-0 z-30 bg-[#062f2b]/40 lg:hidden" />}
      <aside className={`fixed inset-y-0 left-0 z-40 flex w-64 shrink-0 flex-col border-r border-[#dce8e3] bg-white px-4 py-5 transition-transform dark:border-[#285951] dark:bg-[#103b37] lg:static lg:translate-x-0 ${mobileOpen ? "translate-x-0" : "-translate-x-full"}`}>
        <div className="flex items-center justify-between px-2"><BrandLogo dark={dark} priority /><button type="button" onClick={() => setMobileOpen(false)} aria-label="Close dashboard menu" className="rounded-lg p-1.5 text-[#6f9189] lg:hidden"><X size={18} /></button></div>
        <nav className="mt-8 space-y-1 text-[11px] font-semibold" aria-label="Dashboard navigation">
          <a href="#overview" onClick={() => setMobileOpen(false)} className="flex items-center gap-3 rounded-lg bg-[#145b59] px-3 py-2.5 text-white"><ShieldCheck size={14} /> Dashboard</a>
          <Link href="/dashboard/packages" onClick={() => setMobileOpen(false)} className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-[#526d67] transition hover:bg-[#eaf8f3] hover:text-[#0d766a] dark:text-[#afd0c6] dark:hover:bg-[#164c46] dark:hover:text-[#a9ead5]"><ChefHat size={14} /> Explore Packages <ChevronRight className="ml-auto" size={13} /></Link>
          <Link href="/dashboard/bookings" onClick={() => setMobileOpen(false)} className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-[#526d67] transition hover:bg-[#eaf8f3] hover:text-[#0d766a] dark:text-[#afd0c6] dark:hover:bg-[#164c46] dark:hover:text-[#a9ead5]"><CalendarDays size={14} /> My Bookings <ChevronRight className="ml-auto" size={13} /></Link>
          <Link href="/dashboard/wishlist" onClick={() => setMobileOpen(false)} className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-[#526d67] transition hover:bg-[#eaf8f3] hover:text-[#0d766a] dark:text-[#afd0c6] dark:hover:bg-[#164c46] dark:hover:text-[#a9ead5]"><Heart size={14} /> My Wishlist <ChevronRight className="ml-auto" size={13} /></Link>
          <a href="#notifications" onClick={() => setMobileOpen(false)} className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-[#526d67] transition hover:bg-[#eaf8f3] hover:text-[#0d766a] dark:text-[#afd0c6] dark:hover:bg-[#164c46] dark:hover:text-[#a9ead5]"><Bell size={14} /> Notifications {unreadCount > 0 ? <span className="ml-auto rounded-full bg-[#145b59] px-2 py-0.5 text-[8px] font-bold text-white dark:bg-[#62c6a5] dark:text-[#102625]">{unreadCount}</span> : <ChevronRight className="ml-auto" size={13} />}</a>
          <Link href="/dashboard/payments" onClick={() => setMobileOpen(false)} className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-[#526d67] transition hover:bg-[#eaf8f3] hover:text-[#0d766a] dark:text-[#afd0c6] dark:hover:bg-[#164c46] dark:hover:text-[#a9ead5]"><WalletCards size={14} /> Payment History <ChevronRight className="ml-auto" size={13} /></Link>
          <Link href="/dashboard/profile" onClick={() => setMobileOpen(false)} className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-[#526d67] transition hover:bg-[#eaf8f3] hover:text-[#0d766a] dark:text-[#afd0c6] dark:hover:bg-[#164c46] dark:hover:text-[#a9ead5]"><UsersRound size={14} /> My Profile <ChevronRight className="ml-auto" size={13} /></Link>
        </nav>
<div className="mt-auto space-y-1"><DashboardBackToHome dark={dark} /><button type="button" onClick={handleSignOut} className="flex items-center gap-3 px-3 py-2.5 text-[11px] font-semibold text-[#b14f4f] transition hover:text-[#8e3030]"><ChevronRight className="rotate-180" size={14} /> Logout</button></div>
      </aside>

      <div className="min-w-0 flex-1">
        <header className="border-b border-[#dce8e3] bg-white/90 px-5 py-3 backdrop-blur dark:border-[#285951] dark:bg-[#092f2c]/90 lg:px-8">
<div className="flex items-center justify-between gap-4"><button type="button" onClick={() => setMobileOpen(true)} aria-label="Open dashboard menu" className="rounded-lg p-2 text-[#0d766a] lg:hidden"><Menu size={20} /></button><div className="min-w-0"><h1 className="truncate text-base font-bold tracking-[-.02em] sm:text-lg">Dashboard Overview</h1><p className="truncate text-[10px] text-[#78918c] dark:text-[#afd0c6]">Welcome back, {dashboardName}!</p></div><div className="ml-auto flex items-center gap-2"><button type="button" onClick={() => setDark(!dark)} aria-label="Toggle color theme" className="grid size-8 place-items-center rounded-lg border border-[#d7ebe5] text-[#0d766a] dark:border-[#2d625b] dark:text-[#a9ead5]">{dark ? <Sun size={14} /> : <Moon size={14} />}</button>{data && <DashboardAccount name={data.user.name} email={data.user.email} image={data.user.image} role={data.user.role} dark={dark} />}</div></div>
        </header>

        <section id="overview" className="px-5 py-6 lg:px-8 lg:py-8">
          {isLoading && <div className="rounded-2xl border border-[#dce8e3] bg-white px-6 py-16 text-center dark:border-[#285951] dark:bg-[#103b37]"><p className="text-sm font-semibold">Loading your dashboard...</p></div>}
          {error && !isLoading && <div className="rounded-2xl border border-dashed border-[#e4b8b8] bg-white px-6 py-16 text-center dark:bg-[#103b37]"><p className="text-sm font-bold text-[#a44747]">{error}</p><Link href="/login" className="mt-4 inline-flex rounded-full bg-[#145b59] px-4 py-2 text-xs font-semibold text-white">Sign in to continue</Link></div>}
          {!isLoading && !error && data && <>
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">{statCards.map(([Icon, label, value, helper]) => <StatCard key={label} icon={Icon} label={label} value={value} helper={helper} />)}</div>
            <section id="bookings" className="mt-6 overflow-hidden rounded-xl border border-[#dce8e3] bg-white shadow-sm dark:border-[#285951] dark:bg-[#103b37]"><div className="flex flex-col justify-between gap-3 border-b border-[#edf3f1] px-4 py-4 sm:flex-row sm:items-center dark:border-[#285951]"><div><h2 className="text-sm font-bold">Recent Bookings</h2><p className="mt-1 text-[10px] text-[#78918c] dark:text-[#afd0c6]">Track your latest catering requests, event dates, and payment status.</p></div><a href="#bookings" className="text-[10px] font-semibold text-[#0d766a]">View all bookings <ChevronRight className="ml-1 inline" size={12} /></a></div>{data.recentBookings.length > 0 ? <><div className="hidden overflow-x-auto md:block"><table className="w-full min-w-[760px] text-left text-[10px]"><thead className="bg-[#f8fcfb] text-[8px] font-bold uppercase tracking-[.08em] text-[#8aa39d] dark:bg-[#16443f]"><tr><th className="px-4 py-3">Package name</th><th className="px-4 py-3">Event date</th><th className="px-4 py-3">Guest count</th><th className="px-4 py-3">Total amount</th><th className="px-4 py-3">Booking status</th><th className="px-4 py-3">Payment status</th><th className="px-4 py-3">Action</th></tr></thead><tbody>{data.recentBookings.map((booking) => <BookingRow key={booking._id} booking={booking} />)}</tbody></table></div><div className="space-y-3 p-3 md:hidden">{data.recentBookings.map((booking) => <BookingCard key={booking._id} booking={booking} />)}</div></> : <div className="px-6 py-14 text-center"><CalendarDays size={24} className="mx-auto text-[#0d766a]" /><p className="mt-3 text-sm font-bold">No bookings yet</p><p className="mt-1 text-[11px] text-[#78918c] dark:text-[#afd0c6]">Explore a catering package and start planning your next event.</p><Link href="/dashboard/packages" className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#145b59] px-4 py-2.5 text-[10px] font-bold text-white">Explore packages <ChevronRight size={13} /></Link></div>}</section>
            <section id="notifications" className="mt-6 scroll-mt-24 overflow-hidden rounded-xl border border-[#dce8e3] bg-white shadow-sm dark:border-[#285951] dark:bg-[#103b37]">
              <div className="flex flex-col justify-between gap-3 border-b border-[#edf3f1] px-4 py-4 sm:flex-row sm:items-center dark:border-[#285951]">
                <div>
                  <h2 className="flex items-center gap-2 text-sm font-bold"><Bell size={15} /> Notifications {unreadCount > 0 && <span className="rounded-full bg-[#145b59] px-2 py-0.5 text-[8px] font-bold text-white dark:bg-[#62c6a5] dark:text-[#102625]">{unreadCount} unread</span>}</h2>
                  <p className="mt-1 text-[10px] text-[#78918c] dark:text-[#afd0c6]">Booking status updates and payment confirmations appear here.</p>
                </div>
                {unreadCount > 0 && <button type="button" onClick={() => void handleMarkAllRead()} disabled={isMarkingAllRead} className="self-start rounded-lg border border-[#c6ddd5] px-3 py-2 text-[9px] font-bold text-[#0d766a] disabled:cursor-not-allowed disabled:opacity-60 dark:border-[#31544b] dark:text-[#9de5cc]">{isMarkingAllRead ? "Marking..." : "Mark all as read"}</button>}
              </div>
              {notifications.length > 0 ? (
                <div className="divide-y divide-[#edf3f1] dark:divide-[#285951]">
                  {notifications.map((notification) => (
                    <article key={notification._id} className={`flex flex-col gap-2 px-4 py-3 sm:flex-row sm:items-start sm:justify-between ${notification.isRead ? "" : "bg-[#f4fbf8] dark:bg-[#12403b]"}`}>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="text-[11px] font-bold">{notification.title}</p>
                          {!notification.isRead && <span className="rounded-full bg-[#145b59] px-2 py-0.5 text-[7px] font-bold uppercase tracking-[.08em] text-white dark:bg-[#62c6a5] dark:text-[#102625]">New</span>}
                          <span className="text-[8px] text-[#8aa39d]">{formatNotificationTime(notification.createdAt)}</span>
                        </div>
                        <p className="mt-1 text-[10px] leading-5 text-[#526d67] dark:text-[#afd0c6]">{notification.message}</p>
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        {notification.link && <Link href={notification.link} onClick={() => void handleNotificationRead(notification)} className="rounded-lg bg-[#eff8f5] px-2.5 py-2 text-[9px] font-bold text-[#0d766a] transition hover:bg-[#dff5ed] dark:bg-[#1d665c] dark:text-[#a9ead5]">View booking</Link>}
                        {!notification.isRead && <button type="button" onClick={() => void handleNotificationRead(notification)} disabled={markingNotificationId === notification._id} className="rounded-lg border border-[#c6ddd5] px-2.5 py-2 text-[9px] font-bold text-[#0d766a] disabled:cursor-not-allowed disabled:opacity-60 dark:border-[#31544b] dark:text-[#9de5cc]">{markingNotificationId === notification._id ? "Saving..." : "Mark read"}</button>}
                      </div>
                    </article>
                  ))}
                </div>
              ) : (
                <div className="px-6 py-10 text-center">
                  <Bell size={22} className="mx-auto text-[#0d766a] dark:text-[#62c6a5]" />
                  <p className="mt-2 text-[11px] font-bold">No notifications yet</p>
                  <p className="mt-1 text-[9px] text-[#78918c] dark:text-[#afd0c6]">Updates about your bookings and payments will appear here.</p>
                </div>
              )}
            </section>
            <section id="payments" className="mt-6"><h2 className="text-sm font-bold">Quick Actions</h2><div className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-4"><Link href="/dashboard/packages" className="group rounded-xl border border-[#dce8e3] bg-white p-4 transition hover:-translate-y-0.5 hover:border-[#9bdac7] hover:shadow-sm dark:border-[#285951] dark:bg-[#103b37]"><span className="grid size-8 place-items-center rounded-lg bg-[#145b59] text-white"><ChefHat size={14} /></span><p className="mt-3 text-[11px] font-bold">Explore Packages <ChevronRight className="float-right" size={13} /></p><p className="mt-1 text-[9px] text-[#78918c] dark:text-[#afd0c6]">Browse catering menus</p></Link><Link href="/dashboard/bookings" className="rounded-xl border border-[#dce8e3] bg-white p-4 transition hover:-translate-y-0.5 hover:border-[#9bdac7] hover:shadow-sm dark:border-[#285951] dark:bg-[#103b37]"><span className="grid size-8 place-items-center rounded-lg bg-[#e8f7f1] text-[#0d766a] dark:bg-[#1d665c] dark:text-[#a9ead5]"><CalendarDays size={14} /></span><p className="mt-3 text-[11px] font-bold">View My Bookings <ChevronRight className="float-right" size={13} /></p><p className="mt-1 text-[9px] text-[#78918c] dark:text-[#afd0c6]">Manage event requests</p></Link><Link href="/dashboard/payments" className="rounded-xl border border-[#dce8e3] bg-white p-4 transition hover:-translate-y-0.5 hover:border-[#9bdac7] hover:shadow-sm dark:border-[#285951] dark:bg-[#103b37]"><span className="grid size-8 place-items-center rounded-lg bg-[#e8f7f1] text-[#0d766a] dark:bg-[#1d665c] dark:text-[#a9ead5]"><WalletCards size={14} /></span><p className="mt-3 text-[11px] font-bold">Payment History <ChevronRight className="float-right" size={13} /></p><p className="mt-1 text-[9px] text-[#78918c] dark:text-[#afd0c6]">Review paid bookings</p></Link><Link href="/dashboard/profile" className="rounded-xl border border-[#dce8e3] bg-white p-4 transition hover:-translate-y-0.5 hover:border-[#9bdac7] hover:shadow-sm dark:border-[#285951] dark:bg-[#103b37]"><span className="grid size-8 place-items-center rounded-lg bg-[#e8f7f1] text-[#0d766a] dark:bg-[#1d665c] dark:text-[#a9ead5]"><UsersRound size={14} /></span><p className="mt-3 text-[11px] font-bold">Update Profile <ChevronRight className="float-right" size={13} /></p><p className="mt-1 text-[9px] text-[#78918c] dark:text-[#afd0c6]">Edit account details</p></Link></div></section>
          </>}
        </section>
      </div>
    </div>
  </main>;
}
