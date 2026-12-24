"use client";

import { ChefHat, Menu, Moon, Sun, X } from "lucide-react/dist/cjs/lucide-react.js";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

const navigation = [
  { href: "/", label: "Home" },
  { href: "/packages", label: "Catering Services" },
  { href: "/about", label: "About Us" },
  { href: "/contact", label: "Contact Us" },
];

function Logo({ inverse = false }: { inverse?: boolean }) {
  return (
    <Link href="/" className={`inline-flex items-center gap-2 text-sm font-bold tracking-tight ${inverse ? "text-white" : "text-[#0d4945]"}`}>
      <span className={`grid size-7 place-items-center rounded-lg ${inverse ? "bg-[#81dfc2] text-[#073b38]" : "bg-[#d4f4e9] text-[#0d665b]"}`}>
        <ChefHat size={16} strokeWidth={2.5} />
      </span>
      Caterza
    </Link>
  );
}

function isCurrentRoute(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}

export default function SiteHeader({ dark, setDark }: { dark: boolean; setDark: (value: boolean) => void }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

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
          <Link href="/login" className="rounded-full border border-[#cfe5de] px-4 py-2 text-[11px] font-semibold text-[#0d4c47] transition hover:bg-[#e3f5ef] dark:border-[#2d625b] dark:text-[#d1f1e7] dark:hover:bg-[#124741]">Login</Link>
          <Link href="/register" className="rounded-full border border-[#0e766a] px-4 py-2 text-[11px] font-semibold text-[#0e766a] transition hover:bg-[#e5f7f0] dark:border-[#81dfc2] dark:text-[#9de5cc] dark:hover:bg-[#124741]">Register</Link>
          <Link href="/contact#message" className="rounded-full px-4 py-2 text-[11px] font-semibold text-[#0d4c47] dark:text-[#d1f1e7]">Get in touch</Link>
          <Link href="/packages" className="rounded-full bg-[#0e766a] px-4 py-2 text-[11px] font-semibold text-white hover:bg-[#095d54]">Explore services</Link>
        </div>
        <button className="grid size-9 place-items-center rounded-lg text-[#0b544f] lg:hidden dark:text-white" aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen(!open)}>
          {open ? <X size={19} /> : <Menu size={19} />}
        </button>
      </div>
      {open && <div className="border-t border-[#d7ebe5] px-5 py-4 lg:hidden dark:border-[#1b4c48]"><nav className="flex flex-col gap-3 text-sm text-[#315f5a] dark:text-[#b3d7cd]" aria-label="Mobile navigation">{navigation.map((item) => { const active = isCurrentRoute(pathname, item.href); return <Link key={item.href} href={item.href} aria-current={active ? "page" : undefined} onClick={() => setOpen(false)} className={active ? "font-bold text-[#0b7165] dark:text-[#8ee1c4]" : ""}>{item.label}</Link>; })}<div className="mt-1 flex flex-wrap gap-2"><Link href="/login" onClick={() => setOpen(false)} className="rounded-full border border-[#cfe5de] px-4 py-2 text-xs font-semibold text-[#0d4c47] dark:border-[#2d625b] dark:text-[#d1f1e7]">Login</Link><Link href="/register" onClick={() => setOpen(false)} className="rounded-full border border-[#0e766a] px-4 py-2 text-xs font-semibold text-[#0e766a] dark:border-[#81dfc2] dark:text-[#9de5cc]">Register</Link></div><Link href="/packages" onClick={() => setOpen(false)} className="w-fit rounded-full bg-[#0e766a] px-4 py-2 text-white">Explore services</Link></nav></div>}
    </header>
  );
}
