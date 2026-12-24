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

  return (
    <div className={mobile ? "w-full" : "relative"}>
      <button type="button" onClick={() => setAccountOpen(!accountOpen)} aria-expanded={accountOpen} aria-label="Open account menu" className={mobile ? "flex w-full items-center gap-3 rounded-xl border border-[#d7ebe5] bg-white/70 px-3 py-2 text-left dark:border-[#2d625b] dark:bg-[#103f3b]" : "flex items-center gap-2 rounded-full border border-[#cfe5de] bg-white/70 py-1.5 pl-1.5 pr-3 text-left transition hover:bg-[#e3f5ef] dark:border-[#2d625b] dark:bg-[#103f3b] dark:hover:bg-[#124741]"}>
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
        <Link href="/dashboard" onClick={() => setAccountOpen(false)} className="mt-3 block rounded-lg border border-[#d7ebe5] px-3 py-2 text-center text-[10px] font-bold text-[#0d766a] transition hover:bg-[#eaf8f3] dark:border-[#2d625b] dark:text-[#a9ead5] dark:hover:bg-[#1d665c]">Customer Dashboard</Link>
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
    <header className="border-b border-[#d7ebe5] bg-[#f5fbf9]/90 backdrop-blur dark:border-[#1b4c48] dark:bg-[#092f2c]/90">
      <div className="mx-auto flex h-[68px] max-w-7xl items-center justify-between px-5 lg:px-10">
        <Logo inverse={dark} />
        <nav className="hidden items-center gap-7 text-[11px] font-medium text-[#315f5a] lg:flex dark:text-[#b3d7cd]" aria-label="Primary navigation">
          {navigation.map((item) => {
            const active = isCurrentRoute(pathname, item.href);
            return <Link key={item.href} href={item.href} aria-current={active ? "page" : undefined} className={active ? "font-bold text-[#0b7165] dark:text-[#8ee1c4]" : "transition hover:text-[#0b7165]"}>{item.label}</Link>;
          })}
        </nav>
        <div className="hidden items-center gap-2 lg:flex">
          <button onClick={() => setDark(!dark)} aria-label="Toggle color theme" className="grid size-8 place-items-center rounded-full border border-[#cfe5de] text-[#31615b] hover:bg-[#e3f5ef] dark:border-[#2d625b] dark:text-[#b9e5d6] dark:hover:bg-[#124741]">
            {dark ? <Sun size={14} /> : <Moon size={14} />}
          </button>
          {isLoading ? <span className="ml-1 size-8 animate-pulse rounded-full bg-[#dcebe7] dark:bg-[#1b4c48]" aria-label="Loading account" /> : user ? <UserAccountControl user={user} onSignOut={handleSignOut} signingOut={signingOut} /> : <><Link href="/login" className="rounded-full border border-[#cfe5de] px-4 py-2 text-[11px] font-semibold text-[#0d4c47] transition hover:bg-[#e3f5ef] dark:border-[#2d625b] dark:text-[#d1f1e7] dark:hover:bg-[#124741]">Login</Link><Link href="/register" className="rounded-full border border-[#0e766a] px-4 py-2 text-[11px] font-semibold text-[#0e766a] transition hover:bg-[#e5f7f0] dark:border-[#81dfc2] dark:text-[#9de5cc] dark:hover:bg-[#124741]">Register</Link></>}
        </div>
        <button className="grid size-9 place-items-center rounded-lg text-[#0b544f] lg:hidden dark:text-white" aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen(!open)}>
          {open ? <X size={19} /> : <Menu size={19} />}
        </button>
      </div>
      {open && <div className="border-t border-[#d7ebe5] px-5 py-4 lg:hidden dark:border-[#1b4c48]"><nav className="flex flex-col gap-3 text-sm text-[#315f5a] dark:text-[#b3d7cd]" aria-label="Mobile navigation">{navigation.map((item) => { const active = isCurrentRoute(pathname, item.href); return <Link key={item.href} href={item.href} aria-current={active ? "page" : undefined} onClick={() => setOpen(false)} className={active ? "font-bold text-[#0b7165] dark:text-[#8ee1c4]" : ""}>{item.label}</Link>; })}<div className="mt-1 flex flex-wrap gap-2">{isLoading ? <span className="h-9 w-28 animate-pulse rounded-full bg-[#dcebe7] dark:bg-[#1b4c48]" aria-label="Loading account" /> : user ? <UserAccountControl user={user} onSignOut={handleSignOut} signingOut={signingOut} mobile /> : <><Link href="/login" onClick={() => setOpen(false)} className="rounded-full border border-[#cfe5de] px-4 py-2 text-xs font-semibold text-[#0d4c47] dark:border-[#2d625b] dark:text-[#d1f1e7]">Login</Link><Link href="/register" onClick={() => setOpen(false)} className="rounded-full border border-[#0e766a] px-4 py-2 text-xs font-semibold text-[#0e766a] dark:border-[#81dfc2] dark:text-[#9de5cc]">Register</Link></>}</div></nav></div>}
    </header>
  );
}
