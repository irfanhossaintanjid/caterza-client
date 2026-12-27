import type { Metadata } from "next";
import Link from "next/link";
import BrandLogo from "@/components/shared/brand-logo";

export const metadata: Metadata = {
  title: "Page Not Found | Caterza",
  description: "The page you are looking for could not be found.",
};

export default function NotFound() {
  return (
    <main className="relative grid min-h-screen place-items-center overflow-hidden bg-[#f2f8f7] px-5 py-12 text-[#193936] dark:bg-[#102625] dark:text-[#eaf5f0]">
      <div aria-hidden="true" className="pointer-events-none absolute -right-24 -top-24 size-72 rounded-full border border-[#145b59]/10" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-32 -left-24 size-80 rounded-full border border-[#145b59]/10" />

      <div className="relative w-full max-w-xl text-center">
        <BrandLogo priority />

        <div className="mt-8 rounded-2xl border border-[#dce8e3] bg-white p-7 shadow-[0_16px_45px_rgba(20,91,89,.08)] sm:p-10">
          <p className="text-[10px] font-bold uppercase tracking-[.18em] text-[#0b8a77]">Error 404</p>
          <p className="mt-3 text-6xl font-bold leading-none tracking-[-.07em] text-[#145b59] sm:text-7xl">404</p>
          <h1 className="mt-5 text-2xl font-bold tracking-[-.035em] sm:text-3xl">This page isn’t on the menu</h1>
          <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-[#526d67]">The page you’re looking for may have been moved, removed, or never existed. Let’s get you back to something delicious.</p>

          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link href="/" className="caterza-button-primary">Back to Home</Link>
            <Link href="/packages" className="caterza-button-secondary">Browse Packages</Link>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap justify-center gap-x-5 gap-y-2 text-[11px] font-semibold text-[#526d67]">
          <Link href="/packages" className="transition hover:text-[#145b59]">Catering Services</Link>
          <Link href="/about" className="transition hover:text-[#145b59]">About Us</Link>
          <Link href="/contact" className="transition hover:text-[#145b59]">Contact Us</Link>
        </div>
      </div>
    </main>
  );
}
