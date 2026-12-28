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
  Play,
  Search,
  Sun,
  X,
} from "lucide-react/dist/cjs/lucide-react.js";
import Link from "next/link";
import { useEffect, useState } from "react";
import BrandLogo from "@/components/shared/brand-logo";
import { DashboardAccount, DashboardBackToHome } from "@/components/dashboard/dashboard-account";
import { useAuthSession } from "@/lib/auth-session";
import { fetchManagerEvents, updateManagerBookingStatus, type ManagerBooking, type ManagerEventQuery, type ManagerEventStats } from "@/lib/manager-dashboard-api";
import { useRouter } from "next/navigation";
import { getUserFacingError, showError, showSuccess } from "@/lib/notifications/toast";
import ManagerEventCalendar from "@/components/dashboard/manager-event-calendar";

type EventTransition = "preparation" | "in_progress" | "completed";

const eventTabs: Array<{ value: ManagerEventQuery["status"]; label: string }> = [
  { value: "", label: "All Events" },
  { value: "confirmed", label: "Upcoming" },
  { value: "preparation", label: "Preparation" },
  { value: "in_progress", label: "In Progress" },
  { value: "completed", label: "Completed" },
];

const stages = [
  { value: "confirmed", label: "Confirmed" },
  { value: "preparation", label: "Preparation" },
  { value: "in_progress", label: "In Progress" },
  { value: "completed", label: "Completed" },
] as const;

const inputClass = "h-9 w-full rounded-lg border border-[#dce8e3] bg-[#f8fcfb] px-3 text-[10px] text-[#193936] outline-none transition placeholder:text-[#9bb2ad] focus:border-[#62c6a5] focus:ring-2 focus:ring-[#d9f4eb] dark:border-[#285951] dark:bg-[#103b37] dark:text-[#eaf5f0] dark:placeholder:text-[#789f96] dark:focus:border-[#62c6a5] dark:focus:ring-[#1d665c]";
const labelClass = "mb-1.5 block text-[9px] font-bold text-[#526d67] dark:text-[#b8d0c7]";

function formatMoney(amount: number) {
  return `৳${amount.toLocaleString("en-BD", { maximumFractionDigits: 0 })}`;
}

function formatDate(value: string | null) {
  if (!value) return "Not scheduled";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

function statusLabel(status: string) {
  return status.replaceAll("_", " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function statusClass(status: string) {
  if (status === "completed") return "border-[#b9e6d7] bg-[#e9faf3] text-[#267267] dark:border-[#2d665c] dark:bg-[#164c46] dark:text-[#9de5cc]";
  if (status === "confirmed") return "border-[#b9e6d7] bg-[#effaf6] text-[#267267] dark:border-[#2d665c] dark:bg-[#164c46] dark:text-[#9de5cc]";
  return "border-[#f0dfb9] bg-[#fff8e9] text-[#a4772b] dark:border-[#755b2b] dark:bg-[#493c20] dark:text-[#f2ce7d]";
}

function progressIndex(status: string) {
  const index = stages.findIndex((stage) => stage.value === status);
  return index < 0 ? 0 : index;
}

function nextTransition(status: string): EventTransition | null {
  if (status === "confirmed") return "preparation";
  if (status === "preparation") return "in_progress";
  if (status === "in_progress") return "completed";
  return null;
}

function transitionLabel(status: string) {
  if (status === "confirmed") return "Start Preparation";
  if (status === "preparation") return "Start Event";
  if (status === "in_progress") return "Mark as Completed";
  return "Awaiting customer payment";
}

function SidebarLink({ href, label, icon: Icon, active, onClick }: { href: string; label: string; icon: typeof LayoutDashboard; active?: boolean; onClick: () => void }) {
  return <Link href={href} onClick={onClick} className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-[11px] font-semibold transition ${active ? "bg-[#145b59] text-white" : "text-[#526d67] hover:bg-[#eaf8f3] hover:text-[#0d766a] dark:text-[#afd0c6] dark:hover:bg-[#164c46] dark:hover:text-[#a9ead5]"}`}>
    <Icon size={14} /><span>{label}</span>{!active && <ChevronRight className="ml-auto" size={13} />}
  </Link>;
}

function StatCard({ label, value, icon: Icon, tone = "default" }: { label: string; value: number; icon: typeof CalendarDays; tone?: "default" | "warning" | "success" }) {
  const iconClass = tone === "warning"
    ? "bg-[#fff5dd] text-[#a4772b] dark:bg-[#493c20] dark:text-[#f2ce7d]"
    : tone === "success"
      ? "bg-[#e8f7f1] text-[#0d766a] dark:bg-[#1d665c] dark:text-[#a9ead5]"
      : "bg-[#e8f7f1] text-[#0d766a] dark:bg-[#1d665c] dark:text-[#a9ead5]";

  return <article className="rounded-xl border border-[#dce8e3] bg-white p-4 shadow-[0_8px_24px_rgba(20,91,89,.05)] dark:border-[#285951] dark:bg-[#16443f]">
    <div className="flex items-start justify-between gap-3"><span className={`grid size-8 place-items-center rounded-lg ${iconClass}`}><Icon size={15} /></span><span className="rounded-full bg-[#effaf6] px-2 py-1 text-[8px] font-bold text-[#3b9b83] dark:bg-[#1b574f] dark:text-[#9de5cc]">All time</span></div>
    <p className="mt-4 text-2xl font-bold tracking-[-.04em]">{value}</p><p className="mt-1 text-[10px] font-bold">{label}</p>
  </article>;
}

function EventProgress({ status }: { status: string }) {
  const activeIndex = progressIndex(status);
  return <div className="mt-4 grid grid-cols-4 gap-1">
    {stages.map((stage, index) => <div key={stage.value} className="min-w-0">
      <div className="flex items-center gap-1"><span className={`size-1.5 shrink-0 rounded-full ${index <= activeIndex ? "bg-[#0d766a] dark:bg-[#62c6a5]" : "bg-[#dce8e3] dark:bg-[#31544b]"}`} />{index < stages.length - 1 && <span className={`h-px flex-1 ${index < activeIndex ? "bg-[#62c6a5]" : "bg-[#dce8e3] dark:bg-[#31544b]"}`} />}</div>
      <p className={`mt-1 truncate text-[7px] font-semibold ${index <= activeIndex ? "text-[#0d766a] dark:text-[#62c6a5]" : "text-[#8aa39d] dark:text-[#789f96]"}`}>{stage.label}</p>
    </div>)}
  </div>;
}

function EventCard({ booking, updatingId, onDetails, onTransition }: { booking: ManagerBooking; updatingId: string; onDetails: () => void; onTransition: (status: EventTransition) => void }) {
  const transition = nextTransition(booking.bookingStatus);
  return <article className="rounded-xl border border-[#dce8e3] bg-white p-4 shadow-[0_8px_24px_rgba(20,91,89,.04)] dark:border-[#285951] dark:bg-[#16443f]">
    <div className="flex items-start justify-between gap-3"><div className="min-w-0"><p className="text-[8px] font-bold uppercase tracking-[.08em] text-[#8aa39d]">#{booking.bookingNumber} · {formatDate(booking.eventDate)}</p><h3 className="mt-2 truncate text-sm font-bold">{booking.customer.name}</h3><p className="mt-1 truncate text-[10px] text-[#78918c] dark:text-[#afd0c6]">{booking.packageName}</p></div><span className={`shrink-0 rounded-full border px-2 py-1 text-[8px] font-bold ${statusClass(booking.bookingStatus)}`}>{statusLabel(booking.bookingStatus)}</span></div>
    <div className="mt-4 grid grid-cols-3 gap-3 text-[9px] text-[#718f89] dark:text-[#afd0c6]"><span><strong className="block text-[8px] uppercase tracking-wide text-[#9ab1ac]">Location</strong><span className="mt-1 block truncate">{booking.eventLocation}</span></span><span><strong className="block text-[8px] uppercase tracking-wide text-[#9ab1ac]">Guests</strong><span className="mt-1 block">{booking.guestCount ?? "—"}</span></span><span><strong className="block text-[8px] uppercase tracking-wide text-[#9ab1ac]">Total amount</strong><span className="mt-1 block font-bold text-[#193936] dark:text-[#eaf5f0]">{formatMoney(booking.totalAmount)}</span></span></div>
    <EventProgress status={booking.bookingStatus} />
    <div className="mt-4 flex flex-wrap items-center justify-between gap-2"><button type="button" onClick={onDetails} className="inline-flex items-center gap-1.5 rounded-lg border border-[#dce8e3] px-3 py-2 text-[9px] font-bold text-[#526d67] dark:border-[#31544b] dark:text-[#b8d0c7]"><Eye size={11} /> View Details</button>{transition ? <button type="button" onClick={() => onTransition(transition)} disabled={Boolean(updatingId)} className="inline-flex items-center gap-1.5 rounded-lg bg-[#145b59] px-3 py-2 text-[9px] font-bold text-white disabled:cursor-not-allowed disabled:opacity-50 dark:bg-[#62c6a5] dark:text-[#102625]"><Play size={11} />{updatingId ? "Saving..." : transitionLabel(booking.bookingStatus)}</button> : <span className="text-[9px] font-semibold text-[#0d766a] dark:text-[#62c6a5]">{transitionLabel(booking.bookingStatus)}</span>}</div>
  </article>;
}

export default function ManagerEvents() {
  const router = useRouter();
  const { user, signOut } = useAuthSession();
  const [dark, setDark] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [events, setEvents] = useState<ManagerBooking[]>([]);
  const [stats, setStats] = useState<ManagerEventStats>({ upcomingEvents: 0, preparationEvents: 0, inProgressEvents: 0, completedEvents: 0 });
  const [pagination, setPagination] = useState({ totalEvents: 0, currentPage: 1, totalPages: 0, limit: 10 });
  const [filters, setFilters] = useState<ManagerEventQuery>({ search: "", status: "", eventDate: "" });
  const [page, setPage] = useState(1);
  const [refreshKey, setRefreshKey] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [updating, setUpdating] = useState("");
  const [selectedEvent, setSelectedEvent] = useState<ManagerBooking | null>(null);
  const [pendingTransition, setPendingTransition] = useState<{ event: ManagerBooking; nextStatus: EventTransition } | null>(null);
  const [viewMode, setViewMode] = useState<"list" | "calendar">("list");

  useEffect(() => {
    let active = true;
    const timeout = window.setTimeout(() => {
      setIsLoading(true);
      setError("");
      fetchManagerEvents({ ...filters, page, limit: 10 }).then((response) => {
        if (!active) return;
        setEvents(response.data);
        setStats(response.stats);
        setPagination(response.pagination);
      }).catch((requestError: unknown) => {
        if (active) {
          const message = getUserFacingError(requestError, "Unable to load manager events.");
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
  }, [filters, page, refreshKey]);

  async function handleSignOut() {
    await signOut();
    router.push("/");
    router.refresh();
  }

  function updateFilter(field: keyof ManagerEventQuery, value: string) {
    setPage(1);
    setFilters((current) => ({ ...current, [field]: value }));
  }

  function clearFilters() {
    setPage(1);
    setFilters({ search: "", status: "", eventDate: "" });
  }

  async function handleTransition(event: ManagerBooking, nextStatus: EventTransition) {
    setPendingTransition({ event, nextStatus });
  }

  async function confirmTransition() {
    if (!pendingTransition) return;
    const { event, nextStatus } = pendingTransition;
    setPendingTransition(null);
    setUpdating(`${event._id}:${nextStatus}`);
    setError("");
    try {
      await updateManagerBookingStatus(event._id, nextStatus);
      setSelectedEvent((current) => current?._id === event._id ? { ...current, bookingStatus: nextStatus } : current);
      setRefreshKey((current) => current + 1);
      showSuccess(nextStatus === "preparation" ? "Preparation started successfully." : nextStatus === "in_progress" ? "Event status updated to In Progress." : "Event marked as Completed.");
    } catch (requestError: unknown) {
      const message = getUserFacingError(requestError, "Unable to update this event.");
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
        <nav className="mt-8 space-y-1" aria-label="Manager dashboard navigation"><SidebarLink href="/dashboard/manager" label="Dashboard" icon={LayoutDashboard} onClick={() => setMobileOpen(false)} /><SidebarLink href="/dashboard/manager/packages" label="My Packages" icon={PackageCheck} onClick={() => setMobileOpen(false)} /><SidebarLink href="/dashboard/manager/booking-requests" label="Booking Requests" icon={ClipboardList} onClick={() => setMobileOpen(false)} /><SidebarLink href="/dashboard/manager/events" label="Events" icon={CalendarDays} active onClick={() => setMobileOpen(false)} /><SidebarLink href="/dashboard/manager/payments" label="Payments" icon={CreditCard} onClick={() => setMobileOpen(false)} /><SidebarLink href="/dashboard/manager/profile" label="Business Profile" icon={Building2} onClick={() => setMobileOpen(false)} /></nav>
        <div className="mt-auto space-y-1"><DashboardBackToHome dark={dark} /><button type="button" onClick={handleSignOut} className="flex items-center gap-3 px-3 py-2.5 text-[11px] font-semibold text-[#b14f4f] transition hover:text-[#8e3030]"><ChevronRight className="rotate-180" size={14} /> Logout</button></div>
      </aside>
      <div className="min-w-0 flex-1">
        <header className="relative z-20 border-b border-[#dce8e3] bg-white/95 px-5 py-3 dark:border-[#285951] dark:bg-[#092f2c]/95 lg:px-8"><div className="flex items-center justify-between gap-4"><button type="button" onClick={() => setMobileOpen(true)} aria-label="Open manager menu" className="rounded-lg p-2 text-[#0d766a] lg:hidden"><Menu size={20} /></button><div className="min-w-0"><h1 className="truncate text-base font-bold tracking-[-.02em] sm:text-lg">Events</h1><p className="truncate text-[10px] text-[#78918c] dark:text-[#afd0c6]">{user?.name || "Manager"} · Manager Portal</p></div><div className="ml-auto flex items-center gap-2"><button type="button" onClick={() => setDark(!dark)} aria-label="Toggle color theme" className="grid size-8 place-items-center rounded-lg border border-[#d7ebe5] text-[#0d766a] dark:border-[#2d625b] dark:text-[#a9ead5]">{dark ? <Sun size={14} /> : <Moon size={14} />}</button><DashboardAccount name={user?.name || "Manager"} email={user?.email} image={user?.image} role={user?.role || "manager"} dark={dark} /></div></div></header>
        <section className="px-5 py-6 lg:px-8 lg:py-8"><div><p className="text-[9px] font-bold uppercase tracking-[.15em] text-[#0d766a] dark:text-[#62c6a5]">Manager portal</p><h2 className="mt-1 text-2xl font-bold tracking-[-.04em] sm:text-3xl">Events</h2><p className="mt-2 text-[11px] text-[#78918c] dark:text-[#afd0c6]">Manage confirmed catering events and update their progress.</p></div>
          <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4"><StatCard label="Upcoming Events" value={stats.upcomingEvents} icon={CalendarDays} /><StatCard label="Preparation" value={stats.preparationEvents} icon={Play} tone="warning" /><StatCard label="In Progress" value={stats.inProgressEvents} icon={Play} /><StatCard label="Completed" value={stats.completedEvents} icon={CheckCircle2} tone="success" /></div>
          <section className="mt-6 rounded-xl border border-[#dce8e3] bg-white p-4 shadow-[0_8px_24px_rgba(20,91,89,.05)] dark:border-[#285951] dark:bg-[#103b37]"><div className="flex flex-wrap gap-2" role="tablist" aria-label="Event status filters">{eventTabs.map((tab) => <button key={tab.label} type="button" role="tab" aria-selected={filters.status === tab.value} onClick={() => updateFilter("status", tab.value || "")} className={`rounded-full border px-3 py-1.5 text-[9px] font-bold transition ${filters.status === tab.value ? "border-[#145b59] bg-[#145b59] text-white dark:border-[#62c6a5] dark:bg-[#62c6a5] dark:text-[#102625]" : "border-[#dce8e3] text-[#526d67] hover:border-[#62c6a5] dark:border-[#31544b] dark:text-[#b8d0c7]"}`}>{tab.label}</button>)}</div><div className="mt-4 grid gap-3 sm:grid-cols-[1.45fr_1fr_auto]"><label><span className={labelClass}>Search event</span><span className="flex h-9 items-center gap-2 rounded-lg border border-[#dce8e3] bg-[#f8fcfb] px-3 dark:border-[#285951] dark:bg-[#103b37]"><Search size={13} className="text-[#78918c]" /><input value={filters.search || ""} onChange={(event) => updateFilter("search", event.target.value)} className="min-w-0 flex-1 bg-transparent text-[10px] outline-none placeholder:text-[#9bb2ad] dark:text-[#eaf5f0]" placeholder="Customer name or booking ID..." /></span></label><label><span className={labelClass}>Event date</span><input type="date" value={filters.eventDate || ""} onChange={(event) => updateFilter("eventDate", event.target.value)} className={inputClass} /></label><button type="button" onClick={clearFilters} className="self-end rounded-lg border border-[#dce8e3] px-4 py-2.5 text-[9px] font-bold text-[#526d67] dark:border-[#31544b] dark:text-[#b8d0c7]">Clear</button></div></section>
          <div className="mt-5 flex flex-wrap items-center justify-between gap-2 text-[10px] text-[#78918c] dark:text-[#afd0c6]">
            <span>Showing {events.length} of {pagination.totalEvents} events</span>
            <div className="flex rounded-lg border border-[#dce8e3] p-1 dark:border-[#31544b]" aria-label="Event view">
              <button type="button" onClick={() => setViewMode("list")} className={`rounded-md px-3 py-1.5 font-bold ${viewMode === "list" ? "bg-[#145b59] text-white" : "text-[#526d67] dark:text-[#b8d0c7]"}`}>List</button>
              <button type="button" onClick={() => setViewMode("calendar")} className={`rounded-md px-3 py-1.5 font-bold ${viewMode === "calendar" ? "bg-[#145b59] text-white" : "text-[#526d67] dark:text-[#b8d0c7]"}`}>Calendar</button>
            </div>
          </div>
          {error && <div className="mt-3 rounded-lg border border-[#efc7c7] bg-[#fff3f3] px-3 py-2 text-[10px] font-semibold text-[#a44747] dark:border-[#754646] dark:bg-[#3d2424] dark:text-[#f2a9a9]">{error}</div>}
          {!error && isLoading && <div className="mt-4 rounded-xl border border-[#dce8e3] bg-white px-6 py-16 text-center dark:border-[#285951] dark:bg-[#103b37]"><p className="text-sm font-semibold">Loading events...</p></div>}
          {!error && !isLoading && events.length === 0 && <div className="mt-4 rounded-xl border border-dashed border-[#b9ddd3] bg-white px-6 py-16 text-center dark:border-[#39766c] dark:bg-[#103b37]"><CalendarDays size={24} className="mx-auto text-[#0d766a] dark:text-[#62c6a5]" /><p className="mt-3 text-sm font-bold">No events found</p><p className="mt-1 text-[11px] text-[#78918c] dark:text-[#afd0c6]">Confirmed events will appear here after a booking is accepted.</p></div>}
          {!error && !isLoading && events.length > 0 && viewMode === "calendar" && <div className="mt-4"><ManagerEventCalendar events={events} onSelect={setSelectedEvent} /></div>}
          {!error && !isLoading && events.length > 0 && viewMode === "list" && <div className="mt-4 grid gap-4 xl:grid-cols-2">{events.map((event) => <EventCard key={event._id} booking={event} updatingId={updating.startsWith(`${event._id}:`) ? "saving" : ""} onDetails={() => setSelectedEvent(event)} onTransition={(status) => void handleTransition(event, status)} />)}</div>}
          <div className="mt-5 flex flex-col items-center justify-center gap-3 pb-28 text-[10px] text-[#78918c] dark:text-[#afd0c6]"><span>Page {pagination.currentPage} of {Math.max(pagination.totalPages, 1)}</span><div className="flex items-center justify-center gap-2"><button type="button" disabled={pagination.currentPage <= 1 || isLoading} onClick={() => setPage((current) => Math.max(current - 1, 1))} className="rounded-lg border border-[#c6ddd5] px-3 py-2 text-[10px] font-bold text-[#526d67] disabled:cursor-not-allowed disabled:opacity-40 dark:border-[#31544b] dark:text-[#b8d0c7]">Previous</button><button type="button" disabled={pagination.currentPage >= pagination.totalPages || isLoading} onClick={() => setPage((current) => current + 1)} className="rounded-lg bg-[#145b59] px-3 py-2 text-[10px] font-bold text-white disabled:cursor-not-allowed disabled:opacity-40 dark:bg-[#1d665c]">Next</button></div></div>
        </section>
      </div>
    </div>
    {pendingTransition && <div className="fixed inset-0 z-[60] flex items-center justify-center bg-[#062f2b]/50 p-4" role="dialog" aria-modal="true" aria-labelledby="event-transition-confirm-title"><div className="w-full max-w-sm rounded-xl border border-[#dce8e3] bg-white p-5 shadow-2xl dark:border-[#285951] dark:bg-[#103b37]"><h2 id="event-transition-confirm-title" className="text-base font-bold">Change event status?</h2><p className="mt-2 text-[10px] leading-5 text-[#78918c] dark:text-[#afd0c6]">Change booking #{pendingTransition.event.bookingNumber} to {statusLabel(pendingTransition.nextStatus)}?</p><div className="mt-5 flex justify-end gap-2"><button type="button" onClick={() => setPendingTransition(null)} className="rounded-lg border border-[#c6ddd5] px-4 py-2.5 text-[10px] font-bold text-[#526d67] dark:border-[#31544b] dark:text-[#b8d0c7]">Cancel</button><button type="button" onClick={() => void confirmTransition()} disabled={Boolean(updating)} className="rounded-lg bg-[#145b59] px-4 py-2.5 text-[10px] font-bold text-white disabled:opacity-50">Confirm change</button></div></div></div>}
    {selectedEvent && <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#062f2b]/50 p-4" role="dialog" aria-modal="true" aria-labelledby="event-details-title"><div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl border border-[#dce8e3] bg-white p-5 shadow-2xl dark:border-[#285951] dark:bg-[#103b37]"><div className="flex items-start justify-between gap-4"><div><p className="text-[9px] font-bold uppercase tracking-[.12em] text-[#0d766a] dark:text-[#62c6a5]">Event #{selectedEvent.bookingNumber}</p><h2 id="event-details-title" className="mt-1 text-lg font-bold">Event details</h2></div><button type="button" onClick={() => setSelectedEvent(null)} aria-label="Close event details" className="rounded-lg p-1.5 text-[#78918c] hover:bg-[#eaf8f3] dark:hover:bg-[#164c46]"><X size={17} /></button></div><div className="mt-5 grid gap-3 sm:grid-cols-2"><div className="rounded-lg bg-[#f8fcfb] p-3 dark:bg-[#16443f]"><p className="text-[8px] font-bold uppercase text-[#78918c]">Customer</p><p className="mt-1 text-[11px] font-bold">{selectedEvent.customer.name}</p><p className="mt-1 text-[9px] text-[#78918c]">{selectedEvent.customer.email || "Email not available"}</p></div><div className="rounded-lg bg-[#f8fcfb] p-3 dark:bg-[#16443f]"><p className="text-[8px] font-bold uppercase text-[#78918c]">Status</p><span className={`mt-1 inline-flex rounded-full border px-2 py-1 text-[8px] font-bold ${statusClass(selectedEvent.bookingStatus)}`}>{statusLabel(selectedEvent.bookingStatus)}</span></div><div className="rounded-lg bg-[#f8fcfb] p-3 dark:bg-[#16443f]"><p className="text-[8px] font-bold uppercase text-[#78918c]">Package</p><p className="mt-1 text-[11px] font-bold">{selectedEvent.packageName}</p><p className="mt-1 text-[9px] text-[#78918c]">{selectedEvent.category}</p></div><div className="rounded-lg bg-[#f8fcfb] p-3 dark:bg-[#16443f]"><p className="text-[8px] font-bold uppercase text-[#78918c]">Event date</p><p className="mt-1 text-[11px] font-bold">{formatDate(selectedEvent.eventDate)}</p><p className="mt-1 text-[9px] text-[#78918c]">{selectedEvent.guestCount ?? "—"} guests</p></div></div><div className="mt-3 rounded-lg bg-[#f8fcfb] p-3 dark:bg-[#16443f]"><p className="text-[8px] font-bold uppercase text-[#78918c]">Location</p><p className="mt-1 text-[10px]">{selectedEvent.eventLocation}</p><p className="mt-3 text-[8px] font-bold uppercase text-[#78918c]">Total amount</p><p className="mt-1 text-lg font-bold text-[#0d766a] dark:text-[#62c6a5]">{formatMoney(selectedEvent.totalAmount)}</p></div><div className="mt-4"><EventProgress status={selectedEvent.bookingStatus} /></div><div className="mt-5 flex justify-end gap-2"><button type="button" onClick={() => setSelectedEvent(null)} className="rounded-lg border border-[#c6ddd5] px-4 py-2.5 text-[10px] font-bold text-[#526d67] dark:border-[#31544b] dark:text-[#b8d0c7]">Close</button>{nextTransition(selectedEvent.bookingStatus) && <button type="button" onClick={() => void handleTransition(selectedEvent, nextTransition(selectedEvent.bookingStatus) as EventTransition)} className="rounded-lg bg-[#145b59] px-4 py-2.5 text-[10px] font-bold text-white">{transitionLabel(selectedEvent.bookingStatus)}</button>}</div></div></div>}
  </main>;
}
