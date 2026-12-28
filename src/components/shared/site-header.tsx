"use client";

import { Menu, Moon, Sun, X } from "lucide-react/dist/cjs/lucide-react.js";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { useAuthSession, type AuthUser } from "@/lib/auth-session";
import BrandLogo from "./brand-logo";

const navigation = [
  { href: "/", label: "Home" },
  { href: "/packages", label: "Catering Services" },
  { href: "/about", label: "About Us" },
  { href: "/contact", label: "Contact Us" },
];

const dashboardRoutes = {
  admin: "/dashboard/admin",
  manager: "/dashboard/manager",
  customer: "/dashboard/customer",
} as const;

function Logo({ inverse = false }: { inverse?: boolean }) {
  return <BrandLogo dark={inverse} priority />;
}

function isCurrentRoute(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}

function getRoleLabel(role: string | null | undefined) {
  const normalizedRole = role?.trim().toLowerCase();

  if (normalizedRole === "admin") return "Admin";
  if (normalizedRole === "manager") return "Manager";
  return "Customer";
}

function getDisplayName(user: AuthUser) {
  const name = user.name?.trim();
  if (name) return name;

  const emailName = user.email?.split("@")[0]?.trim();
  return emailName || "Caterza User";
}

function getDashboardLink(user: AuthUser) {
  const href = getDashboardHref(user.role);
  if (!href) return null;

  return { href, label: `${getRoleLabel(user.role)} Dashboard` };
}

function getDashboardHref(role: AuthUser["role"]) {
  const normalizedRole = role?.trim().toLowerCase();
  if (!normalizedRole || !(normalizedRole in dashboardRoutes)) return null;

  return dashboardRoutes[normalizedRole as keyof typeof dashboardRoutes];
}

function desktopNavigationClass(active: boolean) {
  return active
    ? "border-b-2 border-[#145b59] pb-1 font-bold text-[#145b59] dark:border-[#62c6a5] dark:text-[#62c6a5]"
    : "transition hover:text-[#145b59] dark:hover:text-[#62c6a5]";
}

function mobileNavigationClass(active: boolean) {
  return active ? "font-bold text-[#145b59] dark:text-[#62c6a5]" : "";
}

function UserAvatar({ user }: { user: AuthUser }) {
  const displayName = getDisplayName(user);

  return (
    <span className="grid size-9 shrink-0 place-items-center overflow-hidden rounded-full border border-[#b9ddd3] bg-[#dff5ed] text-[#0d7165] dark:border-[#39766c] dark:bg-[#1b574f] dark:text-[#9de5cc]">
      {user.image ? (
        // Profile image URLs are returned by the authenticated backend at runtime.
        // eslint-disable-next-line @next/next/no-img-element
        <img src={user.image} alt="" className="size-full object-cover" />
      ) : (
        <svg aria-hidden="true" viewBox="0 0 24 24" className="size-[17px]" fill="none" stroke="currentColor" strokeWidth="1.8">
          <circle cx="12" cy="8" r="3.2" />
          <path d="M5.5 20c.8-3.2 3.1-5 6.5-5s5.7 1.8 6.5 5" />
        </svg>
      )}
      <span className="sr-only">{displayName} profile</span>
    </span>
  );
}

function UserAccountControl({ user, onSignOut, signingOut, mobile = false }: { user: AuthUser; onSignOut: () => void; signingOut: boolean; mobile?: boolean }) {
  const [accountOpen, setAccountOpen] = useState(false);
  const displayName = getDisplayName(user);
  const roleLabel = getRoleLabel(user.role);
  const dashboardLink = getDashboardLink(user);

  return (
    <div className={mobile ? "w-full" : "relative"}>
      <button type="button" onClick={() => setAccountOpen(!accountOpen)} aria-expanded={accountOpen} aria-label="Open account menu" className={mobile ? "flex w-full items-center gap-3 rounded-lg border border-[#dce8e3] bg-white px-3 py-2 text-left dark:border-[#31544b] dark:bg-[#1a3c3a]" : "flex items-center gap-2 rounded-lg border border-[#dce8e3] bg-white py-1.5 pl-1.5 pr-3 text-left transition hover:border-[#9ccdbd] hover:bg-[#f7fcfa] dark:border-[#31544b] dark:bg-[#1a3c3a] dark:hover:bg-[#214640]"}>
        <UserAvatar user={user} />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[11px] font-bold text-[#0d4c47] dark:text-[#e4fff7]">{displayName}</span>
          <span className="mt-0.5 block text-[9px] font-semibold uppercase tracking-[.08em] text-[#0e766a] dark:text-[#83dfc2]">{roleLabel}</span>
        </span>
        <svg aria-hidden="true" viewBox="0 0 24 24" className={`size-3.5 text-[#6f9189] transition ${accountOpen ? "rotate-180" : ""}`} fill="none" stroke="currentColor" strokeWidth="2"><path d="m6 9 6 6 6-6" /></svg>
      </button>
      {accountOpen && <div className={mobile ? "mt-2 rounded-xl border border-[#d7ebe5] bg-white p-3 dark:border-[#2d625b] dark:bg-[#16433f]" : "absolute right-0 top-[calc(100%+8px)] z-30 w-56 rounded-xl border border-[#d7ebe5] bg-white p-3 shadow-[0_12px_30px_rgba(20,91,89,.14)] dark:border-[#2d625b] dark:bg-[#16433f]"}>
        <p className="truncate text-[11px] font-semibold text-[#173f3a] dark:text-[#e4fff7]">{user.email || "Authenticated user"}</p>
        <p className="mt-1 text-[10px] text-[#718f89] dark:text-[#b5d7ce]">Signed in as {roleLabel}</p>
        {dashboardLink && <Link href={dashboardLink.href} onClick={() => setAccountOpen(false)} className="mt-3 block rounded-lg border border-[#d7ebe5] px-3 py-2 text-center text-[10px] font-bold text-[#0d766a] transition hover:bg-[#eaf8f3] dark:border-[#2d625b] dark:text-[#a9ead5] dark:hover:bg-[#1d665c]">{dashboardLink.label}</Link>}
        <button type="button" onClick={onSignOut} disabled={signingOut} className="mt-2 w-full rounded-lg bg-[#145b59] px-3 py-2 text-[10px] font-bold text-white transition hover:bg-[#0c4947] disabled:cursor-not-allowed disabled:opacity-60">{signingOut ? "Signing out..." : "Sign out"}</button>
      </div>}
    </div>
  );
}

export default function SiteHeader({ dark, setDark }: { dark: boolean; setDark: (value: boolean) => void }) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const { user, isLoading, signOut } = useAuthSession();
  const dashboardHref = !isLoading && user ? getDashboardHref(user.role) : null;
  const dashboardActive = dashboardHref ? isCurrentRoute(pathname, dashboardHref) : false;

  async function handleSignOut() {
    setSigningOut(true);

    try {
      await signOut();
      setOpen(false);
      router.push("/");
      router.refresh();
    } finally {
      setSigningOut(false);
    }
  }

  return (
    <header className="relative z-50 border-b border-[#dce8e3] bg-[#f2f8f7] dark:border-[#31544b] dark:bg-[#102625]">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 lg:px-10">
        <Logo inverse={dark} />
        <nav className="hidden items-center gap-8 text-[11px] font-medium text-[#526d67] lg:flex dark:text-[#b8d0c7]" aria-label="Primary navigation">
          {navigation.map((item) => {
            const active = isCurrentRoute(pathname, item.href);
            return <Link key={item.href} href={item.href} aria-current={active ? "page" : undefined} className={desktopNavigationClass(active)}>{item.label}</Link>;
          })}
          {dashboardHref && <Link href={dashboardHref} aria-current={dashboardActive ? "page" : undefined} className={desktopNavigationClass(dashboardActive)}>Dashboard</Link>}
        </nav>
        <div className="hidden items-center gap-2 lg:flex">
          <button onClick={() => setDark(!dark)} aria-label="Toggle color theme" className="grid size-8 place-items-center rounded-lg border border-[#dce8e3] text-[#526d67] hover:bg-[#eaf4f1] dark:border-[#31544b] dark:text-[#b8d0c7] dark:hover:bg-[#214640]">
            {dark ? <Sun size={14} /> : <Moon size={14} />}
          </button>
          {isLoading ? <span className="ml-1 size-8 animate-pulse rounded-lg bg-[#dce8e3] dark:bg-[#31544b]" aria-label="Loading account" /> : user ? <UserAccountControl user={user} onSignOut={handleSignOut} signingOut={signingOut} /> : <><Link href="/login" className="rounded-lg border border-[#c6ddd5] px-3.5 py-2 text-[11px] font-semibold text-[#145b59] transition hover:bg-[#eaf4f1] dark:border-[#31544b] dark:text-[#eaf5f0] dark:hover:bg-[#214640]">Login</Link><Link href="/register" className="rounded-lg bg-[#145b59] px-3.5 py-2 text-[11px] font-semibold text-white transition hover:bg-[#0e4947] dark:bg-[#62c6a5] dark:text-[#102625] dark:hover:bg-[#80d6b9]">Register</Link></>}
        </div>
        <button className="grid size-9 place-items-center rounded-lg text-[#0b544f] lg:hidden dark:text-white" aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen(!open)}>
          {open ? <X size={19} /> : <Menu size={19} />}
        </button>
      </div>
      {open && <div className="border-t border-[#dce8e3] px-5 py-4 lg:hidden dark:border-[#31544b]"><nav className="flex flex-col gap-3 text-sm text-[#526d67] dark:text-[#b8d0c7]" aria-label="Mobile navigation">{navigation.map((item) => { const active = isCurrentRoute(pathname, item.href); return <Link key={item.href} href={item.href} aria-current={active ? "page" : undefined} onClick={() => setOpen(false)} className={mobileNavigationClass(active)}>{item.label}</Link>; })}{dashboardHref && <Link href={dashboardHref} aria-current={dashboardActive ? "page" : undefined} onClick={() => setOpen(false)} className={mobileNavigationClass(dashboardActive)}>Dashboard</Link>}<div className="mt-1 flex flex-wrap gap-2">{isLoading ? <span className="h-9 w-28 animate-pulse rounded-lg bg-[#dce8e3] dark:bg-[#31544b]" aria-label="Loading account" /> : user ? <UserAccountControl user={user} onSignOut={handleSignOut} signingOut={signingOut} mobile /> : <><Link href="/login" onClick={() => setOpen(false)} className="rounded-lg border border-[#c6ddd5] px-4 py-2 text-xs font-semibold text-[#145b59] dark:border-[#31544b] dark:text-[#eaf5f0]">Login</Link><Link href="/register" onClick={() => setOpen(false)} className="rounded-lg bg-[#145b59] px-4 py-2 text-xs font-semibold text-white dark:bg-[#62c6a5] dark:text-[#102625]">Register</Link></>}</div></nav></div>}
    </header>
  );
}
