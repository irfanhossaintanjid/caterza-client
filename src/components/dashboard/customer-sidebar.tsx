"use client";

import { ChefHat, ChevronRight, Heart, ShieldCheck, UsersRound, WalletCards, X } from "lucide-react/dist/cjs/lucide-react.js";
import Link from "next/link";
import { usePathname } from "next/navigation";
import BrandLogo from "@/components/shared/brand-logo";
import { DashboardBackToHome } from "@/components/dashboard/dashboard-account";

const customerNavigation = [
  { href: "/dashboard/customer", label: "Dashboard", icon: ShieldCheck },
  { href: "/dashboard/customer/packages", label: "Explore Packages", icon: ChefHat },
  { href: "/dashboard/customer/bookings", label: "My Bookings", icon: WalletCards },
  { href: "/dashboard/wishlist", label: "My Wishlist", icon: Heart },
  { href: "/dashboard/customer/payments", label: "Payment History", icon: WalletCards },
  { href: "/dashboard/customer/profile", label: "My Profile", icon: UsersRound },
] as const;

type CustomerSidebarProps = {
  dark: boolean;
  mobileOpen: boolean;
  onClose: () => void;
  onSignOut: () => void | Promise<void>;
};

function isActiveRoute(pathname: string, href: string) {
  if (href === "/dashboard/customer") {
    return pathname === href || pathname === "/dashboard";
  }

  return pathname === href || pathname.startsWith(`${href}/`);
}

export default function CustomerSidebar({ dark, mobileOpen, onClose, onSignOut }: CustomerSidebarProps) {
  const pathname = usePathname();

  return (
    <>
      {mobileOpen && (
        <button
          type="button"
          aria-label="Close customer menu"
          onClick={onClose}
          className="fixed inset-0 z-30 bg-[#062f2b]/40 lg:hidden"
        />
      )}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 shrink-0 flex-col border-r border-[#dce8e3] bg-white px-4 py-5 transition-transform dark:border-[#285951] dark:bg-[#103b37] lg:static lg:translate-x-0 ${mobileOpen ? "translate-x-0" : "-translate-x-full"}`}
      >
        <div className="flex items-center justify-between px-2">
          <BrandLogo dark={dark} priority />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close customer menu"
            className="rounded-lg p-1.5 text-[#6f9189] lg:hidden"
          >
            <X size={18} />
          </button>
        </div>
        <nav className="mt-8 space-y-1 text-[11px] font-semibold" aria-label="Customer dashboard navigation">
          {customerNavigation.map(({ href, label, icon: Icon }) => {
            const active = isActiveRoute(pathname, href);

            return active ? (
              <span key={href} className="flex items-center gap-3 rounded-lg bg-[#145b59] px-3 py-2.5 text-white">
                <Icon size={14} />
                {label}
              </span>
            ) : (
              <Link
                key={href}
                href={href}
                onClick={onClose}
                className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-[#526d67] transition hover:bg-[#eaf8f3] hover:text-[#0d766a] dark:text-[#afd0c6] dark:hover:bg-[#164c46] dark:hover:text-[#a9ead5]"
              >
                <Icon size={14} />
                {label}
                <ChevronRight className="ml-auto" size={13} />
              </Link>
            );
          })}
        </nav>
        <div className="mt-auto space-y-1">
          <DashboardBackToHome dark={dark} />
          <button
            type="button"
            onClick={() => {
              onClose();
              void onSignOut();
            }}
            className="flex items-center gap-3 px-3 py-2.5 text-[11px] font-semibold text-[#b14f4f] transition hover:text-[#8e3030]"
          >
            <ChevronRight className="rotate-180" size={14} />
            Logout
          </button>
        </div>
      </aside>
    </>
  );
}
