"use client";

import { CalendarDays, ChefHat, Heart, LayoutDashboard, Menu, Moon, Search, Sun, X } from "lucide-react/dist/cjs/lucide-react.js";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import BrandLogo from "@/components/shared/brand-logo";
import { DashboardAccount, DashboardBackToHome } from "@/components/dashboard/dashboard-account";
import { useAuthSession } from "@/lib/auth-session";
import { fetchWishlist, removeWishlistPackage, type WishlistItem } from "@/lib/customer-wishlist-api";
import { getUserFacingError, showError, showSuccess } from "@/lib/notifications/toast";

const fallbackImage = "https://images.unsplash.com/photo-1555244162-803834f70033?auto=format&fit=crop&w=900&q=85";

export default function CustomerWishlist() {
  const router = useRouter();
  const { user, signOut } = useAuthSession();
  const [dark, setDark] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [items, setItems] = useState<WishlistItem[]>([]);
  const [search, setSearch] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [removingId, setRemovingId] = useState("");

  useEffect(() => {
    let active = true;
    fetchWishlist()
      .then((response) => {
        if (active) setItems(response.data);
      })
      .catch((requestError) => {
        if (!active) return;
        const message = getUserFacingError(requestError, "Unable to load your wishlist.");
        setError(message);
        showError(message);
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function handleRemove(packageId: string) {
    setRemovingId(packageId);
    try {
      await removeWishlistPackage(packageId);
      setItems((current) => current.filter((item) => item.packageId !== packageId));
      showSuccess("Package removed from your wishlist.");
    } catch (requestError) {
      showError(getUserFacingError(requestError, "Unable to remove this package."));
    } finally {
      setRemovingId("");
    }
  }

  async function handleSignOut() {
    await signOut();
    router.push("/");
    router.refresh();
  }

  const visibleItems = items.filter((item) => {
    const packageItem = item.package;
    if (!packageItem) return false;
    const query = search.trim().toLowerCase();
    return !query || `${packageItem.name} ${packageItem.category}`.toLowerCase().includes(query);
  });

  return (
    <main className={`caterza-dashboard ${dark ? "dark min-h-screen bg-[#102625] text-[#eaf5f0]" : "min-h-screen bg-[#f2f8f7] text-[#193936]"}`}>
      <div className="flex min-h-screen">
        {mobileOpen && <button type="button" aria-label="Close customer menu" onClick={() => setMobileOpen(false)} className="fixed inset-0 z-30 bg-[#062f2b]/40 lg:hidden" />}
        <aside className={`fixed inset-y-0 left-0 z-40 flex w-64 shrink-0 flex-col border-r border-[#dce8e3] bg-white px-4 py-5 transition-transform dark:border-[#285951] dark:bg-[#103b37] lg:static lg:translate-x-0 ${mobileOpen ? "translate-x-0" : "-translate-x-full"}`}>
          <div className="flex items-center justify-between px-2"><div><BrandLogo dark={dark} priority /><p className="ml-10 mt-0.5 text-[9px] font-bold uppercase tracking-[.14em] text-[#0d766a] dark:text-[#62c6a5]">Customer portal</p></div><button type="button" onClick={() => setMobileOpen(false)} aria-label="Close customer menu" className="rounded-lg p-1.5 text-[#6f9189] lg:hidden"><X size={18} /></button></div>
          <nav className="mt-8 space-y-1" aria-label="Customer dashboard navigation">
            <Link href="/dashboard/customer" className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-[11px] font-semibold text-[#526d67] hover:bg-[#eaf8f3] dark:text-[#afd0c6]"><LayoutDashboard size={14} /> Dashboard</Link>
            <Link href="/dashboard/customer/bookings" className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-[11px] font-semibold text-[#526d67] hover:bg-[#eaf8f3] dark:text-[#afd0c6]"><CalendarDays size={14} /> My Bookings</Link>
            <Link href="/dashboard/customer/packages" className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-[11px] font-semibold text-[#526d67] hover:bg-[#eaf8f3] dark:text-[#afd0c6]"><ChefHat size={14} /> Explore Packages</Link>
            <span className="flex items-center gap-3 rounded-lg bg-[#145b59] px-3 py-2.5 text-[11px] font-semibold text-white"><Heart size={14} /> My Wishlist</span>
          </nav>
          <div className="mt-auto space-y-1"><DashboardBackToHome dark={dark} /><button type="button" onClick={handleSignOut} className="px-3 py-2.5 text-[11px] font-semibold text-[#b14f4f]">Logout</button></div>
        </aside>
        <div className="min-w-0 flex-1">
          <header className="border-b border-[#dce8e3] bg-white/95 px-5 py-3 dark:border-[#285951] dark:bg-[#092f2c]/95 lg:px-8"><div className="flex items-center justify-between gap-4"><button type="button" onClick={() => setMobileOpen(true)} aria-label="Open customer menu" className="rounded-lg p-2 text-[#0d766a] lg:hidden"><Menu size={20} /></button><div><h1 className="text-base font-bold sm:text-lg">My Wishlist</h1><p className="text-[10px] text-[#78918c] dark:text-[#afd0c6]">Saved catering packages</p></div><div className="ml-auto flex items-center gap-2"><button type="button" onClick={() => setDark(!dark)} aria-label="Toggle color theme" className="grid size-8 place-items-center rounded-lg border border-[#d7ebe5] text-[#0d766a] dark:border-[#2d625b]">{dark ? <Sun size={14} /> : <Moon size={14} />}</button><DashboardAccount name={user?.name} email={user?.email} image={user?.image} role="customer" dark={dark} /></div></div></header>
          <section className="px-5 py-6 lg:px-8 lg:py-8">
            <div className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-[9px] font-bold uppercase tracking-[.15em] text-[#0d766a] dark:text-[#62c6a5]">Saved for later</p><h2 className="mt-1 text-2xl font-bold tracking-[-.04em] sm:text-3xl">My Wishlist</h2></div><span className="rounded-full border border-[#b9ddd3] bg-white px-3 py-1.5 text-[10px] font-bold text-[#267267] dark:border-[#39766c] dark:bg-[#16443f] dark:text-[#9de5cc]">{items.length} saved</span></div>
            <div className="mt-6 flex items-center gap-2 rounded-xl border border-[#dce8e3] bg-white px-3 py-2.5 dark:border-[#285951] dark:bg-[#103b37]"><Search size={14} className="text-[#78918c]" /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search saved packages..." className="min-w-0 flex-1 bg-transparent text-[11px] outline-none" /></div>
            {error && <div className="mt-4 rounded-lg border border-[#efc7c7] bg-[#fff3f3] px-3 py-2 text-[10px] text-[#a44747] dark:border-[#754646] dark:bg-[#3d2424]">{error}</div>}
            {isLoading ? <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{[1, 2, 3].map((item) => <div key={item} className="h-72 animate-pulse rounded-xl border border-[#dce8e3] bg-white dark:border-[#285951] dark:bg-[#16443f]" />)}</div> :
              visibleItems.length ? <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{visibleItems.map((item) => {
                const packageItem = item.package!;
                return <article key={item._id} className="overflow-hidden rounded-xl border border-[#dce8e3] bg-white shadow-[0_8px_24px_rgba(20,91,89,.05)] dark:border-[#285951] dark:bg-[#16443f]">
                  <div className="h-44 bg-cover bg-center" style={{ backgroundImage: `url(${packageItem.image || fallbackImage})` }} />
                  <div className="p-4"><div className="flex items-start justify-between gap-3"><div className="min-w-0"><p className="text-[9px] font-bold uppercase tracking-[.08em] text-[#0d766a] dark:text-[#62c6a5]">{packageItem.category}</p><h3 className="mt-1 truncate text-sm font-bold">{packageItem.name}</h3></div><button type="button" disabled={removingId === packageItem._id} onClick={() => void handleRemove(packageItem._id)} aria-label={`Remove ${packageItem.name}`} className="grid size-8 shrink-0 place-items-center rounded-full bg-[#fff3f3] text-[#b14f4f] dark:bg-[#3d2424] dark:text-[#f2a9a9]"><Heart size={14} fill="currentColor" /></button></div><p className="mt-3 line-clamp-2 min-h-10 text-[10px] leading-5 text-[#78918c] dark:text-[#afd0c6]">{packageItem.description || "Explore this catering package and plan your next event."}</p><div className="mt-4 flex items-end justify-between gap-3"><div><p className="text-[8px] font-bold uppercase text-[#9ab1ac]">From</p><p className="mt-1 text-base font-bold text-[#145b59] dark:text-[#62c6a5]">৳{packageItem.pricePerPerson.toLocaleString("en-BD")} <span className="text-[9px] font-semibold text-[#78918c]">/ person</span></p></div><Link href={`/packages/${packageItem._id}`} className="rounded-lg bg-[#145b59] px-3 py-2 text-[9px] font-bold text-white dark:bg-[#62c6a5] dark:text-[#102625]">View package</Link></div></div>
                </article>;
              })}</div> :
              <div className="mt-5 rounded-xl border border-dashed border-[#b9ddd3] bg-white px-6 py-16 text-center dark:border-[#39766c] dark:bg-[#103b37]"><Heart size={26} className="mx-auto text-[#62a99a]" /><p className="mt-3 text-sm font-bold">No saved packages</p><p className="mt-1 text-[11px] text-[#78918c]">Save catering packages from their details page.</p><Link href="/packages" className="mt-4 inline-flex rounded-lg bg-[#145b59] px-4 py-2.5 text-[10px] font-bold text-white">Explore packages</Link></div>}
          </section>
        </div>
      </div>
    </main>
  );
}