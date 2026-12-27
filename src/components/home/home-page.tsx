"use client";

import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  ChefHat,
  ChevronRight,
  Quote,
  Search,
  ShieldCheck,
  Star,
  UsersRound,
  WalletCards,
} from "lucide-react/dist/cjs/lucide-react.js";
import { motion, useReducedMotion } from "motion/react";
import Link from "next/link";
import { useEffect, useState } from "react";
import PackageCard from "@/components/catalog/package-card";
import SiteFooter from "@/components/shared/site-footer";
import SiteHeader from "@/components/shared/site-header";
import { type CatalogCategory, type CatalogPackage, type PublicPackageReview, fetchCatalog, fetchFeaturedReviews } from "@/lib/catalog-api";

const images = {
  hero: "https://images.unsplash.com/photo-1555244162-803834f70033?auto=format&fit=crop&w=1200&q=85",
  garden: "https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?auto=format&fit=crop&w=900&q=85",
  table: "https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=1000&q=85",
};

type IconComponent = typeof ShieldCheck;

const benefits: [IconComponent, string, string][] = [
  [ShieldCheck, "Verified catering partners", "Every partner is reviewed for quality, care, and consistency."],
  [WalletCards, "Transparent pricing", "See clear per-person pricing before you make a decision."],
  [CalendarDays, "Flexible packages", "Find menus that fit your date, guest count, and occasion."],
  [UsersRound, "Made for your guests", "Thoughtful options for intimate tables and large celebrations."],
];

const steps: [IconComponent, string, string][] = [
  [Search, "Discover", "Browse packages made for your occasion."],
  [UsersRound, "Compare", "Check menus, service styles, and clear pricing."],
  [CalendarDays, "Book", "Share your details and request your favorite menu."],
  [ChefHat, "Celebrate", "Relax while your caterer takes care of the table."],
];

export default function HomePage() {
  const reduceMotion = useReducedMotion();
  const [dark, setDark] = useState(false);
  const [packages, setPackages] = useState<CatalogPackage[]>([]);
  const [categories, setCategories] = useState<CatalogCategory[]>([]);
  const [testimonials, setTestimonials] = useState<PublicPackageReview[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [catalogError, setCatalogError] = useState("");

  useEffect(() => {
    let active = true;

    fetchCatalog({ limit: 6 })
      .then(({ packages: loadedPackages, categories: loadedCategories }) => {
        if (!active) return;
        setPackages(loadedPackages);
        setCategories(loadedCategories);
        setCatalogError("");
      })
      .catch((error: unknown) => {
        if (!active) return;
        setCatalogError(error instanceof Error ? error.message : "Unable to load featured catering services.");
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;

    fetchFeaturedReviews(6).then((loadedReviews) => {
      if (active) setTestimonials(loadedReviews);
    });

    return () => {
      active = false;
    };
  }, []);

  return (
    <main className={`caterza-home ${dark ? "dark min-h-screen bg-[#102625] text-[#eaf5f0]" : "min-h-screen bg-[#f2f8f7] text-[#193936]"}`}>
      <SiteHeader dark={dark} setDark={setDark} />

      <section className="border-b border-[#dce8e3] dark:border-[#31544b]">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-16 lg:grid-cols-[.82fr_1.18fr] lg:px-10 lg:py-24">
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.55, ease: "easeOut" }}
          >
            <p className="caterza-eyebrow flex items-center gap-2"><span className="h-px w-7 bg-[#62c6a5]" /> Catering for every occasion</p>
            <h1 className="mt-6 max-w-xl text-[clamp(2.8rem,6vw,5.2rem)] font-semibold leading-[.98] tracking-[-.065em] text-[#193936] dark:text-[#eaf5f0]">Good food makes a moment <span className="text-[#145b59] dark:text-[#62c6a5]">worth gathering for.</span></h1>
            <p className="mt-7 max-w-lg text-sm leading-7 text-[#526d67] dark:text-[#b8d0c7]">Discover trusted caterers and thoughtfully designed menus for weddings, team lunches, family gatherings, and the moments in between.</p>
            <div className="mt-9 flex flex-wrap items-center gap-3"><Link href="/packages" className="caterza-button-primary">Explore Catering Services <ArrowRight size={15} /></Link><Link href="/contact" className="caterza-button-secondary">Become a Catering Partner <ChevronRight size={15} /></Link></div>
            <div className="mt-11 flex flex-wrap gap-x-8 gap-y-3 border-t border-[#dce8e3] pt-5 text-[11px] text-[#526d67] dark:border-[#31544b] dark:text-[#b8d0c7]"><span><strong className="block text-sm text-[#193936] dark:text-[#eaf5f0]">2,000+</strong> hosts served</span><span><strong className="block text-sm text-[#193936] dark:text-[#eaf5f0]">Clear</strong> per-person pricing</span><span><strong className="block text-sm text-[#193936] dark:text-[#eaf5f0]">Trusted</strong> local partners</span></div>
          </motion.div>

          <motion.div
            className="relative"
            initial={reduceMotion ? false : { opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: reduceMotion ? 0 : 0.65, delay: reduceMotion ? 0 : 0.08, ease: "easeOut" }}
          >
            <div role="img" aria-label="A beautifully prepared buffet for a special occasion" className="caterza-image aspect-[1.15] w-full bg-cover bg-center shadow-[0_24px_60px_rgba(20,91,89,.14)] sm:aspect-[1.3]" style={{ backgroundImage: `url(${images.hero})` }} />
            <div className="relative -mt-8 ml-5 mr-5 grid grid-cols-[1fr_auto] items-center gap-4 border border-[#dce8e3] bg-white px-5 py-4 shadow-[0_12px_30px_rgba(20,91,89,.1)] dark:border-[#31544b] dark:bg-[#1a3c3a] sm:ml-10 sm:mr-10"><div><p className="text-[10px] font-bold uppercase tracking-[.12em] text-[#145b59] dark:text-[#62c6a5]">Made for meaningful moments</p><p className="mt-1 text-xs text-[#526d67] dark:text-[#b8d0c7]">Beautiful tables, dependable service.</p></div><span className="grid size-10 place-items-center rounded-full bg-[#eaf4f1] text-[#145b59] dark:bg-[#214640] dark:text-[#62c6a5]"><CheckCircle2 size={18} /></span></div>
          </motion.div>
        </div>
      </section>

      <section id="packages" className="border-b border-[#dce8e3] bg-white py-20 dark:border-[#31544b] dark:bg-[#122f2d]">      <div className="mx-auto max-w-7xl px-5 lg:px-10"><div className="flex flex-col justify-between gap-5 border-b border-[#dce8e3] pb-6 dark:border-[#31544b] sm:flex-row sm:items-end"><div><p className="caterza-eyebrow">Curated for you</p><h2 className="caterza-section-title mt-2">Featured catering services</h2><p className="caterza-section-copy mt-3">A starting point for your next gathering, selected from our active catalog.</p></div><span className="text-[11px] font-semibold text-[#526d67] dark:text-[#b8d0c7]">{isLoading ? "Loading packages" : `${packages.length} available now`}</span></div><div id="packages-grid" className="mt-8 grid scroll-mt-24 gap-5 sm:grid-cols-2 lg:grid-cols-3">{isLoading && <div className="col-span-full border border-[#dce8e3] px-6 py-14 text-center dark:border-[#31544b]"><p className="text-sm font-semibold">Loading featured services from MongoDB...</p></div>}{catalogError && !isLoading && <div className="col-span-full border border-dashed border-[#e4b8b8] px-6 py-14 text-center"><p className="text-sm font-bold text-[#a44747]">{catalogError}</p><button type="button" onClick={() => window.location.reload()} className="mt-3 text-xs font-semibold text-[#145b59]">Try again</button></div>}{!isLoading && !catalogError && packages.map((item, index) => <motion.div key={item._id} className="h-full" initial={reduceMotion ? false : { opacity: 0, y: 14 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.15 }} transition={{ duration: reduceMotion ? 0 : 0.35, delay: reduceMotion ? 0 : index * 0.045 }} whileHover={reduceMotion ? undefined : { y: -4 }}><PackageCard packageItem={item} /></motion.div>)}{!isLoading && !catalogError && packages.length === 0 && <div className="col-span-full border border-dashed border-[#b9ddd3] px-6 py-14 text-center dark:border-[#31544b]"><p className="text-sm font-bold">No featured catering services are available right now.</p><Link href="/packages" className="mt-3 inline-flex text-xs font-semibold text-[#145b59]">Browse all services</Link></div>}</div>{!isLoading && !catalogError && packages.length > 0 && <div className="mt-9 text-center"><Link href="/packages" className="caterza-button-secondary">View all catering services <ArrowRight size={15} /></Link></div>}</div></section>

      <section id="occasions" className="py-20"><div className="mx-auto max-w-7xl px-5 lg:px-10"><p className="caterza-eyebrow">One table, many stories</p><h2 className="caterza-section-title mt-2">Find catering for your occasion</h2><div className="mt-9 grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-5">{categories.length > 0 ? categories.map((item) => <Link href={`/packages?category=${encodeURIComponent(item.name)}`} key={item._id} className="group"><div role="img" aria-label={item.name} className="caterza-image aspect-[1.15] bg-cover bg-center transition duration-300 group-hover:brightness-90" style={{ backgroundImage: `url(${item.image || images.garden})` }} /><p className="mt-3 text-xs font-bold text-[#193936] dark:text-[#eaf5f0]">{item.name}</p><p className="mt-1 flex items-center gap-1 text-[10px] font-semibold text-[#145b59] dark:text-[#62c6a5]">Explore <ChevronRight size={11} /></p></Link>) : <p className="col-span-full text-xs text-[#526d67]">No categories available.</p>}</div></div></section>

      <section id="about" className="border-y border-[#dce8e3] bg-[#eaf4f1] py-20 dark:border-[#31544b] dark:bg-[#163a37]"><div className="mx-auto grid max-w-7xl gap-12 px-5 lg:grid-cols-[.7fr_1.3fr] lg:px-10"><div><p className="caterza-eyebrow">The Caterza difference</p><h2 className="caterza-section-title mt-2">A better way to plan the table.</h2><p className="caterza-section-copy mt-4">From the first search to the final plate, Caterza keeps the details clear so you can focus on the people you are bringing together.</p><Link href="/about" className="mt-7 inline-flex items-center gap-2 text-xs font-bold text-[#145b59] dark:text-[#62c6a5]">Learn about Caterza <ArrowRight size={14} /></Link></div><div className="divide-y divide-[#cfe2dc] border-y border-[#cfe2dc] dark:divide-[#31544b] dark:border-[#31544b]">{benefits.map(([Icon, title, text]) => <div key={title} className="grid gap-3 py-5 sm:grid-cols-[auto_1fr] sm:items-start"><span className="grid size-9 place-items-center rounded-lg bg-white text-[#145b59] dark:bg-[#214640] dark:text-[#62c6a5]"><Icon size={17} /></span><div><h3 className="text-sm font-bold text-[#193936] dark:text-[#eaf5f0]">{title}</h3><p className="mt-1 max-w-xl text-[11px] leading-5 text-[#526d67] dark:text-[#b8d0c7]">{text}</p></div></div>)}</div></div></section>

      <section id="how-it-works" className="py-20"><div className="mx-auto max-w-7xl px-5 lg:px-10"><p className="caterza-eyebrow">Planning made simple</p><h2 className="caterza-section-title mt-2">From first search to shared table.</h2><ol className="mt-10 grid border-y border-[#dce8e3] dark:border-[#31544b] sm:grid-cols-4 sm:divide-x sm:divide-[#dce8e3] dark:sm:divide-[#31544b]">{steps.map(([Icon, title, text], index) => <li key={title} className="relative py-6 sm:px-6 lg:px-7"><span className="text-[11px] font-bold text-[#62a895]">0{index + 1}</span><Icon size={18} className="mt-7 text-[#145b59] dark:text-[#62c6a5]" /><h3 className="mt-4 text-sm font-bold">{title}</h3><p className="mt-2 text-[11px] leading-5 text-[#526d67] dark:text-[#b8d0c7]">{text}</p></li>)}</ol></div></section>

      {testimonials.length > 0 && <section id="testimonials" className="border-t border-[#dce8e3] bg-white py-20 dark:border-[#31544b] dark:bg-[#122f2d]"><div className="mx-auto max-w-7xl px-5 lg:px-10"><div className="flex flex-col justify-between gap-5 border-b border-[#dce8e3] pb-6 dark:border-[#31544b] sm:flex-row sm:items-end"><div><p className="caterza-eyebrow">Real celebrations</p><h2 className="caterza-section-title mt-2">What our customers say</h2><p className="caterza-section-copy mt-3">Verified reviews from completed and paid Caterza bookings.</p></div><span className="text-[11px] font-semibold text-[#526d67] dark:text-[#b8d0c7]">{testimonials.length} verified {testimonials.length === 1 ? "review" : "reviews"}</span></div><div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{testimonials.map((review, index) => <motion.figure key={review._id} className="flex h-full flex-col justify-between rounded-xl border border-[#dce8e3] bg-[#f8fcfb] p-5 dark:border-[#31544b] dark:bg-[#1a3c3a]" initial={reduceMotion ? false : { opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.15 }} transition={{ duration: reduceMotion ? 0 : 0.35, delay: reduceMotion ? 0 : index * 0.05 }} whileHover={reduceMotion ? undefined : { y: -3 }}><div><div className="flex items-center justify-between gap-2"><span className="inline-flex items-center gap-0.5" aria-label={`${review.rating} out of 5 stars`}>{[1, 2, 3, 4, 5].map((star) => <Star key={star} size={13} className={star <= Math.round(review.rating) ? "fill-[#e3a93c] text-[#e3a93c]" : "text-[#b9cbc6] dark:text-[#4d6d66]"} />)}</span><Quote size={18} className="text-[#9bc9bb] dark:text-[#4d7f76]" /></div><blockquote className="mt-4 text-xs leading-6 text-[#526d67] dark:text-[#b8d0c7]">“{review.comment}”</blockquote></div><figcaption className="mt-5 border-t border-[#dce8e3] pt-3 dark:border-[#31544b]"><p className="text-[11px] font-bold text-[#193936] dark:text-[#eaf5f0]">{review.customerName}</p><p className="mt-0.5 text-[10px] text-[#78918c] dark:text-[#b8d0c7]">{review.packageName}</p></figcaption></motion.figure>)}</div></div></section>}

      <section id="get-started" className="bg-[#145b59] py-16 text-white dark:bg-[#1a3c3a]"><div className="mx-auto grid max-w-7xl items-center gap-10 px-5 lg:grid-cols-[.8fr_1.2fr] lg:px-10"><div><p className="text-[10px] font-bold uppercase tracking-[.17em] text-[#9ae2cb]">For catering partners</p><h2 className="mt-3 max-w-md text-3xl font-semibold tracking-[-.045em]">Bring your best work to more tables.</h2><p className="mt-4 max-w-md text-xs leading-6 text-[#c3e5dc]">Join Caterza and connect with hosts who are looking for the kind of care, craft, and hospitality you bring to the table.</p><Link href="/contact" className="mt-7 inline-flex items-center gap-2 rounded-md bg-[#62c6a5] px-4 py-3 text-xs font-bold text-[#102625] transition hover:bg-[#83d8bb]">Become a Catering Partner <ArrowRight size={14} /></Link></div><div role="img" aria-label="A catering team preparing a shared table" className="caterza-image aspect-[16/8] bg-cover bg-center" style={{ backgroundImage: `url(${images.table})` }} /></div></section>
      <SiteFooter dark={dark} />
    </main>
  );
}
