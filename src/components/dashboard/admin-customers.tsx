"use client";

import {
  BadgeCheck,
  Building2,
  ChevronRight,
  Filter,
  LayoutDashboard,
  Mail,
  Menu,
  Moon,
  Phone,
  Search,
  ShieldCheck,
  Sun,
  UsersRound,
  X,
} from "lucide-react/dist/cjs/lucide-react.js";
import Link from "next/link";
import { useEffect, useState } from "react";
import BrandLogo from "@/components/shared/brand-logo";
import ConfirmationDialog from "@/components/shared/confirmation-dialog";
import { DashboardAccount, DashboardBackToHome } from "@/components/dashboard/dashboard-account";
import { useAuthSession } from "@/lib/auth-session";
import { getUserFacingError, showError, showSuccess } from "@/lib/notifications/toast";
import { fetchAdminCustomers, updateAdminCustomerRole, type AdminCustomer, type AdminCustomerRole, type AdminCustomersResponse } from "@/lib/admin-customers-api";
import { useRouter } from "next/navigation";

function formatDate(value: string | null) {
  if (!value) return "Not available";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString("en-US", { day: "2-digit", month: "short", year: "numeric" });
}

function roleClass(role: AdminCustomerRole) {
  if (role === "admin") return "border-[#b9e6d7] bg-[#e9faf3] text-[#267267] dark:border-[#2d665c] dark:bg-[#164c46] dark:text-[#9de5cc]";
  if (role === "manager") return "border-[#b9ddd3] bg-[#eef9f5] text-[#0d766a] dark:border-[#2d665c] dark:bg-[#164c46] dark:text-[#9de5cc]";
  return "border-[#dce8e3] bg-[#f4f8f7] text-[#708c87] dark:border-[#31544b] dark:bg-[#143a36] dark:text-[#b8d0c7]";
}

function Avatar({ customer, size = "size-8" }: { customer: Pick<AdminCustomer, "name" | "image">; size?: string }) {
  return <span className={`grid ${size} shrink-0 place-items-center overflow-hidden rounded-full border border-[#b9ddd3] bg-[#e0f4ed] text-[#0d766a] dark:border-[#39766c] dark:bg-[#1b574f] dark:text-[#9de5cc]`}>
    {customer.image ? (
      // Profile images are hosted by ImgBB and arrive as runtime URLs.
      // eslint-disable-next-line @next/next/no-img-element
      <img src={customer.image} alt={`${customer.name} profile`} className="size-full object-cover" />
    ) : <UsersRound size={15} />}
  </span>;
}

function SidebarItem({ label, icon: Icon, active = false, href, onClick }: { label: string; icon: typeof LayoutDashboard; active?: boolean; href?: string; onClick: () => void }) {
  const className = `flex items-center gap-3 rounded-lg px-3 py-2.5 text-[11px] font-semibold transition ${active ? "bg-[#145b59] text-white" : "text-[#526d67] hover:bg-[#eaf8f3] hover:text-[#0d766a] dark:text-[#afd0c6] dark:hover:bg-[#164c46] dark:hover:text-[#a9ead5]"}`;
  const content = <><Icon size={14} /><span>{label}</span>{!active && <ChevronRight className="ml-auto" size={13} />}</>;
  const resolvedHref = href || (label === "Manage Transactions" ? "/dashboard/admin/transactions" : undefined);
  if (resolvedHref) return <Link href={resolvedHref} onClick={onClick} className={className}>{content}</Link>;
  return <span aria-disabled="true" title="This admin module is not available yet" className={`${className} cursor-not-allowed opacity-80`}>{content}</span>;
}

function StatCard({ icon: Icon, label, value, helper }: { icon: typeof UsersRound; label: string; value: number; helper: string }) {
  return <article className="rounded-xl border border-[#dce8e3] bg-white p-4 shadow-[0_8px_24px_rgba(20,91,89,.05)] dark:border-[#285951] dark:bg-[#16443f]"><div className="flex items-start justify-between gap-3"><span className="grid size-8 place-items-center rounded-lg bg-[#e8f7f1] text-[#0d766a] dark:bg-[#1d665c] dark:text-[#a9ead5]"><Icon size={15} /></span><span className="rounded-full bg-[#effaf6] px-2 py-1 text-[8px] font-bold text-[#3b9b83] dark:bg-[#1b574f] dark:text-[#9de5cc]">Live data</span></div><p className="mt-4 text-2xl font-bold tracking-[-.04em]">{value.toLocaleString()}</p><p className="mt-1 text-[10px] font-bold">{label}</p><p className="mt-1 text-[9px] text-[#78918c] dark:text-[#afd0c6]">{helper}</p></article>;
}

function CustomerDetails({ customer, onClose, onChangeRole, isUpdating }: { customer: AdminCustomer; onClose: () => void; onChangeRole: (role: "customer" | "manager") => void; isUpdating: boolean }) {
  return <div className="fixed inset-0 z-50 grid place-items-center bg-[#062f2b]/45 p-4" role="dialog" aria-modal="true" aria-labelledby="customer-details-title"><section className="w-full max-w-lg rounded-2xl border border-[#dce8e3] bg-white p-5 shadow-2xl dark:border-[#285951] dark:bg-[#103b37]"><div className="flex items-start justify-between gap-4"><div className="flex items-center gap-3"><Avatar customer={customer} size="size-12" /><div><h2 id="customer-details-title" className="text-base font-bold">{customer.name}</h2><span className={`mt-1 inline-flex rounded-full border px-2 py-1 text-[8px] font-bold ${roleClass(customer.role)}`}>{customer.roleLabel}</span></div></div><button type="button" onClick={onClose} aria-label="Close customer details" className="rounded-lg p-1.5 text-[#78918c] hover:bg-[#eaf8f3] dark:hover:bg-[#164c46]"><X size={18} /></button></div><div className="mt-5 grid gap-3 sm:grid-cols-2"><div className="rounded-lg bg-[#f0f8f5] p-3 dark:bg-[#0d3935]"><p className="text-[8px] font-bold uppercase tracking-[.08em] text-[#78918c] dark:text-[#afd0c6]">Email address</p><p className="mt-1 break-all text-[10px] font-semibold">{customer.email || "Not added"}</p></div><div className="rounded-lg bg-[#f0f8f5] p-3 dark:bg-[#0d3935]"><p className="text-[8px] font-bold uppercase tracking-[.08em] text-[#78918c] dark:text-[#afd0c6]">Contact number</p><p className="mt-1 text-[10px] font-semibold">{customer.phone || "Not added"}</p></div><div className="rounded-lg bg-[#f0f8f5] p-3 dark:bg-[#0d3935]"><p className="text-[8px] font-bold uppercase tracking-[.08em] text-[#78918c] dark:text-[#afd0c6]">Registration date</p><p className="mt-1 text-[10px] font-semibold">{formatDate(customer.createdAt)}</p></div><div className="rounded-lg bg-[#f0f8f5] p-3 dark:bg-[#0d3935]"><p className="text-[8px] font-bold uppercase tracking-[.08em] text-[#78918c] dark:text-[#afd0c6]">Account status</p><p className="mt-1 text-[10px] font-semibold">{customer.isActive ? "Active" : "Inactive"}</p></div></div>{customer.role !== "admin" && <div className="mt-5 border-t border-[#edf3f1] pt-4 dark:border-[#285951]"><p className="text-[10px] font-bold">Change account role</p><div className="mt-2 flex gap-2"><button type="button" onClick={() => onChangeRole("customer")} disabled={isUpdating || customer.role === "customer"} className="flex-1 rounded-lg border border-[#c6ddd5] px-3 py-2 text-[10px] font-bold text-[#526d67] disabled:cursor-not-allowed disabled:opacity-40 dark:border-[#31544b] dark:text-[#b8d0c7]">Customer</button><button type="button" onClick={() => onChangeRole("manager")} disabled={isUpdating || customer.role === "manager"} className="flex-1 rounded-lg bg-[#145b59] px-3 py-2 text-[10px] font-bold text-white disabled:cursor-not-allowed disabled:opacity-40">{isUpdating ? "Saving..." : "Catering Manager"}</button></div></div>}</section></div>;
}

export default function AdminCustomers() {
  const router = useRouter();
  const { user, signOut } = useAuthSession();
  const [dark, setDark] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [role, setRole] = useState<"all" | AdminCustomerRole>("all");
  const [page, setPage] = useState(1);
  const [reloadToken, setReloadToken] = useState(0);
  const [response, setResponse] = useState<AdminCustomersResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedCustomer, setSelectedCustomer] = useState<AdminCustomer | null>(null);
  const [updatingId, setUpdatingId] = useState("");
  const [notice, setNotice] = useState("");
  const [roleConfirmation, setRoleConfirmation] = useState<{
    customer: AdminCustomer;
    nextRole: "customer" | "manager";
  } | null>(null);

  useEffect(() => {
    let active = true;
    const timer = window.setTimeout(() => {
      setIsLoading(true);
      setError("");
      fetchAdminCustomers({ page, limit: 5, search, role }).then((result) => {
        if (active) setResponse(result);
      }).catch((requestError: unknown) => {
        if (active) {
          const message = getUserFacingError(requestError, "Unable to load registered customers.");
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
  }, [page, reloadToken, role, search]);

  async function handleChangeRole(customer: AdminCustomer, nextRole: "customer" | "manager") {
    setUpdatingId(customer.id);
    setError("");
    try {
      const result = await updateAdminCustomerRole(customer.id, nextRole);
      setSelectedCustomer(result.data);
      setNotice(result.message);
      showSuccess(result.message || "Account role updated successfully.");
      setReloadToken((current) => current + 1);
    } catch (requestError: unknown) {
      const message = getUserFacingError(requestError, "Unable to change the account role.");
      setError(message);
      showError(message);
    } finally {
      setUpdatingId("");
      setRoleConfirmation(null);
    }
  }

  async function handleSignOut() {
    await signOut();
    router.push("/");
    router.refresh();
  }

  const customers = response?.data || [];
  const pagination = response?.pagination || { totalCustomers: 0, currentPage: 1, totalPages: 0, limit: 5 };
  const firstRecord = customers.length ? ((pagination.currentPage - 1) * pagination.limit) + 1 : 0;
  const lastRecord = customers.length ? firstRecord + customers.length - 1 : 0;

  return <main className={`caterza-dashboard ${dark ? "dark min-h-screen bg-[#102625] text-[#eaf5f0]" : "min-h-screen bg-[#f2f8f7] text-[#193936]"}`}><div className="flex min-h-screen">
    {mobileOpen && <button type="button" aria-label="Close admin menu" onClick={() => setMobileOpen(false)} className="fixed inset-0 z-30 bg-[#062f2b]/40 lg:hidden" />}
    <aside className={`fixed inset-y-0 left-0 z-40 flex w-64 shrink-0 flex-col border-r border-[#dce8e3] bg-white px-4 py-5 transition-transform dark:border-[#285951] dark:bg-[#103b37] lg:static lg:translate-x-0 ${mobileOpen ? "translate-x-0" : "-translate-x-full"}`}><div className="flex items-center justify-between px-2"><div><BrandLogo dark={dark} priority /><p className="ml-10 mt-0.5 text-[9px] font-bold uppercase tracking-[.14em] text-[#0d766a] dark:text-[#62c6a5]">Admin portal</p></div><button type="button" onClick={() => setMobileOpen(false)} aria-label="Close admin menu" className="rounded-lg p-1.5 text-[#6f9189] lg:hidden"><X size={18} /></button></div><nav className="mt-8 space-y-1" aria-label="Admin dashboard navigation"><SidebarItem href="/dashboard/admin" label="Dashboard" icon={LayoutDashboard} onClick={() => setMobileOpen(false)} /><SidebarItem href="/dashboard/admin/managers" label="Manage Managers" icon={Building2} onClick={() => setMobileOpen(false)} /><SidebarItem href="/dashboard/admin/customers" label="Manage Users" icon={UsersRound} active onClick={() => setMobileOpen(false)} /><SidebarItem href="/dashboard/admin/packages" label="Manage Packages" icon={Building2} onClick={() => setMobileOpen(false)} /><SidebarItem href="/dashboard/admin/categories" label="Manage Categories" icon={Filter} onClick={() => setMobileOpen(false)} /><SidebarItem href="/dashboard/admin/bookings" label="Manage Bookings" icon={ShieldCheck} onClick={() => setMobileOpen(false)} /><SidebarItem label="Manage Transactions" icon={BadgeCheck} onClick={() => setMobileOpen(false)} /></nav><div className="mt-auto space-y-1"><DashboardBackToHome dark={dark} /><button type="button" onClick={handleSignOut} className="flex items-center gap-3 px-3 py-2.5 text-[11px] font-semibold text-[#b14f4f] transition hover:text-[#8e3030]"><ChevronRight className="rotate-180" size={14} /> Logout</button></div></aside>
    <div className="min-w-0 flex-1"><header className="relative z-20 border-b border-[#dce8e3] bg-white/95 px-5 py-3 dark:border-[#285951] dark:bg-[#092f2c]/95 lg:px-8"><div className="flex items-center justify-between gap-4"><button type="button" onClick={() => setMobileOpen(true)} aria-label="Open admin menu" className="rounded-lg p-2 text-[#0d766a] lg:hidden"><Menu size={20} /></button><div className="min-w-0"><h1 className="truncate text-base font-bold tracking-[-.02em] sm:text-lg">Manage Users</h1><p className="truncate text-[10px] text-[#78918c] dark:text-[#afd0c6]">View and manage registered user accounts.</p></div><div className="ml-auto flex items-center gap-2"><button type="button" onClick={() => setDark(!dark)} aria-label="Toggle color theme" className="grid size-8 place-items-center rounded-lg border border-[#d7ebe5] text-[#0d766a] dark:border-[#2d625b] dark:text-[#a9ead5]">{dark ? <Sun size={14} /> : <Moon size={14} />}</button><DashboardAccount name={user?.name || "Admin"} email={user?.email} image={user?.image} role={user?.role || "admin"} dark={dark} /></div></div></header><section className="px-5 py-6 lg:px-8 lg:py-8"><p className="text-[9px] font-bold uppercase tracking-[.15em] text-[#0d766a] dark:text-[#62c6a5]">Account directory</p><h2 className="mt-1 text-2xl font-bold tracking-[-.04em] sm:text-3xl">Manage Users</h2><p className="mt-2 text-[11px] text-[#78918c] dark:text-[#afd0c6]">Review registered accounts and their platform roles.</p>{notice && <div className="mt-4 flex items-center justify-between gap-3 rounded-lg border border-[#b9e6d7] bg-[#e9faf3] px-3 py-2 text-[10px] font-semibold text-[#267267] dark:border-[#2d665c] dark:bg-[#164c46] dark:text-[#9de5cc]"><span>{notice}</span><button type="button" onClick={() => setNotice("")} aria-label="Dismiss notification"><X size={14} /></button></div>}<div className="mt-6 grid gap-3 md:grid-cols-3"><StatCard icon={UsersRound} label="Total Users" value={response?.stats.totalCustomers || 0} helper="Registered user accounts" /><StatCard icon={ShieldCheck} label="Active Users" value={response?.stats.activeCustomers || 0} helper="Verified and active accounts" /><StatCard icon={BadgeCheck} label="Recently Registered Users" value={response?.stats.recentlyRegisteredCustomers || 0} helper="Joined in the last 30 days" /></div><section className="mt-6 rounded-xl border border-[#dce8e3] bg-white p-3 shadow-[0_8px_24px_rgba(20,91,89,.05)] dark:border-[#285951] dark:bg-[#16443f]"><div className="flex flex-col gap-2 sm:flex-row"><label className="relative flex-1"><span className="sr-only">Search users</span><Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#86a49d]" /><input value={search} onChange={(event) => { setSearch(event.target.value); setPage(1); }} placeholder="Search by user name or email address..." className="w-full rounded-lg border border-[#dce8e3] bg-[#f8fcfb] py-2.5 pl-9 pr-3 text-[10px] outline-none focus:border-[#62c6a5] dark:border-[#285951] dark:bg-[#0d3935]" /></label><label className="relative sm:w-44"><span className="sr-only">Filter user role</span><select value={role} onChange={(event) => { setRole(event.target.value as typeof role); setPage(1); }} className="w-full appearance-none rounded-lg border border-[#dce8e3] bg-[#f8fcfb] px-3 py-2.5 text-[10px] outline-none focus:border-[#62c6a5] dark:border-[#285951] dark:bg-[#0d3935]"><option value="all">All roles</option><option value="customer">Customer</option><option value="manager">Catering Manager</option><option value="admin">Admin</option></select><Filter size={13} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#78918c]" /></label><button type="button" onClick={() => { setSearch(""); setRole("all"); setPage(1); }} className="rounded-lg border border-[#c6ddd5] px-3 py-2.5 text-[10px] font-bold text-[#526d67] dark:border-[#31544b] dark:text-[#b8d0c7]">Clear filters</button></div></section>{error && <div className="mt-4 flex items-center justify-between gap-3 rounded-lg border border-[#efc7c7] bg-[#fff3f3] px-3 py-2 text-[10px] font-semibold text-[#a44747] dark:border-[#754646] dark:bg-[#3d2424] dark:text-[#f2a9a9]"><span>{error}</span><button type="button" onClick={() => setReloadToken((current) => current + 1)} className="font-bold underline">Retry</button></div>}<div className="mt-5 flex flex-wrap items-center justify-between gap-2 text-[10px] text-[#78918c] dark:text-[#afd0c6]"><span>Showing {firstRecord}-{lastRecord} of {pagination.totalCustomers} users</span></div>{isLoading ? <div className="mt-3 overflow-hidden rounded-xl border border-[#dce8e3] bg-white dark:border-[#285951] dark:bg-[#103b37]"><div className="h-12 animate-pulse bg-[#edf5f2] dark:bg-[#16443f]" /><div className="space-y-2 p-4">{[1, 2, 3, 4, 5].map((item) => <div key={item} className="h-12 animate-pulse rounded-lg bg-[#edf5f2] dark:bg-[#16443f]" />)}</div></div> : customers.length ? <section className="overflow-hidden rounded-xl border border-[#dce8e3] bg-white shadow-[0_8px_24px_rgba(20,91,89,.05)] dark:border-[#285951] dark:bg-[#103b37]"><div className="hidden overflow-x-auto md:block"><table className="w-full min-w-[860px] text-left text-[9px]"><thead className="bg-[#f8fcfb] text-[8px] font-bold uppercase tracking-[.08em] text-[#8aa39d] dark:bg-[#16443f]"><tr><th className="px-4 py-3">User</th><th className="px-4 py-3">Email address</th><th className="px-4 py-3">Contact number</th><th className="px-4 py-3">User role</th><th className="px-4 py-3">Registration date</th><th className="px-4 py-3">Actions</th></tr></thead><tbody>{customers.map((customer) => <tr key={customer.id} className="border-t border-[#edf3f1] dark:border-[#285951]"><td className="px-4 py-3"><div className="flex items-center gap-2"><Avatar customer={customer} /><span className="font-bold">{customer.name}</span></div></td><td className="px-4 py-3">{customer.email || "Not added"}</td><td className="px-4 py-3">{customer.phone || "Not added"}</td><td className="px-4 py-3"><span className={`rounded-full border px-2 py-1 text-[8px] font-bold ${roleClass(customer.role)}`}>{customer.roleLabel}</span></td><td className="px-4 py-3">{formatDate(customer.createdAt)}</td><td className="px-4 py-3"><button type="button" onClick={() => setSelectedCustomer(customer)} className="rounded-md border border-[#c6ddd5] px-2 py-1.5 text-[8px] font-bold text-[#0d766a] dark:border-[#31544b] dark:text-[#9de5cc]">View details</button></td></tr>)}</tbody></table></div><div className="space-y-3 p-3 md:hidden">{customers.map((customer) => <article key={customer.id} className="rounded-lg border border-[#dce8e3] p-3 dark:border-[#285951]"><div className="flex items-start justify-between gap-2"><div className="flex items-center gap-2"><Avatar customer={customer} /><div><p className="text-[10px] font-bold">{customer.name}</p><p className="mt-0.5 text-[9px] text-[#78918c] dark:text-[#afd0c6]">{customer.email}</p></div></div><span className={`rounded-full border px-2 py-1 text-[8px] font-bold ${roleClass(customer.role)}`}>{customer.roleLabel}</span></div><div className="mt-3 space-y-1.5 text-[9px] text-[#78918c] dark:text-[#afd0c6]"><p className="flex items-center gap-2"><Phone size={12} />{customer.phone || "Not added"}</p><p className="flex items-center gap-2"><Mail size={12} />Registered {formatDate(customer.createdAt)}</p></div><button type="button" onClick={() => setSelectedCustomer(customer)} className="mt-3 w-full rounded-md border border-[#c6ddd5] px-2 py-2 text-[9px] font-bold text-[#0d766a] dark:border-[#31544b] dark:text-[#9de5cc]">View details</button></article>)}</div></section> : <section className="rounded-xl border border-dashed border-[#b9ddd3] bg-white px-6 py-16 text-center dark:border-[#39766c] dark:bg-[#103b37]"><UsersRound size={24} className="mx-auto text-[#0d766a] dark:text-[#62c6a5]" /><p className="mt-3 text-sm font-bold">No users found</p><p className="mt-1 text-[11px] text-[#78918c] dark:text-[#afd0c6]">Try clearing the search or role filter.</p></section>}<div className="mt-4 flex flex-col items-center justify-center gap-3 pb-28 text-[10px] text-[#78918c] dark:text-[#afd0c6]"><span>Page {pagination.currentPage} of {Math.max(pagination.totalPages, 1)}</span><div className="flex items-center justify-center gap-2"><button type="button" disabled={pagination.currentPage <= 1 || isLoading} onClick={() => setPage((current) => current - 1)} className="rounded-lg border border-[#c6ddd5] px-3 py-2 text-[10px] font-bold text-[#526d67] disabled:cursor-not-allowed disabled:opacity-40 dark:border-[#31544b] dark:text-[#b8d0c7]">Previous</button><button type="button" disabled={pagination.currentPage >= pagination.totalPages || isLoading} onClick={() => setPage((current) => current + 1)} className="rounded-lg bg-[#145b59] px-3 py-2 text-[10px] font-bold text-white disabled:cursor-not-allowed disabled:opacity-40">Next</button></div></div></section></div>
  </div>{selectedCustomer && <CustomerDetails customer={selectedCustomer} onClose={() => setSelectedCustomer(null)} onChangeRole={(nextRole) => setRoleConfirmation({ customer: selectedCustomer, nextRole })} isUpdating={updatingId === selectedCustomer.id} />}  {roleConfirmation && <ConfirmationDialog open title="Change account role" description={"Change " + roleConfirmation.customer.name + "'s role to " + (roleConfirmation.nextRole === "manager" ? "Catering Manager" : "Customer") + "?"} confirmLabel="Change role" tone="primary" isPending={updatingId === roleConfirmation.customer.id} onCancel={() => setRoleConfirmation(null)} onConfirm={() => handleChangeRole(roleConfirmation.customer, roleConfirmation.nextRole)} />}</main>;
}
