"use client";

import {
  ArrowRight,
  BadgeCheck,
  CalendarDays,
  CheckCircle2,
  ChefHat,
  ChevronRight,
  HeartHandshake,
  Leaf,
  MessageCircle,
  MoveUpRight,
  Search,
  ShieldCheck,
  Sparkles,
  UsersRound,
  WalletCards,
  X,
} from "lucide-react/dist/cjs/lucide-react.js";
import Link from "next/link";
import { useState } from "react";
import SiteFooter from "@/components/shared/site-footer";
import SiteHeader from "@/components/shared/site-header";

const images = {
  hero: "https://images.unsplash.com/photo-1555244162-803834f70033?auto=format&fit=crop&w=1400&q=85",
  story: "https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=1200&q=85",
};

type IconComponent = typeof ShieldCheck;

const offers: [IconComponent, string, string][] = [
  [ChefHat, "Discover Catering Services", "Explore catering packages for weddings, birthdays, corporate meetings, and family gatherings."],
  [WalletCards, "Transparent Package Pricing", "Understand fixed package prices and included menu items before submitting a booking."],
  [CalendarDays, "Simple Booking Process", "Submit event details and manage your booking requests from one place."],
  [BadgeCheck, "Professional Catering Partners", "Connect with catering businesses authorized to offer services through the platform."],
  [CheckCircle2, "Secure Online Payments", "Complete your full payment securely after the catering service has been delivered."],
];

const steps: [IconComponent, string, string][] = [
  [Search, "01 — Explore Packages", "Browse available catering packages."],
  [CalendarDays, "02 — Submit Your Request", "Provide event date, location, guest count, and requirements."],
  [CheckCircle2, "03 — Get Confirmation", "The catering manager reviews and confirms or rejects your request."],
  [Sparkles, "04 — Enjoy Your Event", "Receive your catering service and pay the full amount after completion."],
];

const values: [IconComponent, string, string][] = [
  [ShieldCheck, "Transparency", "Clear package information and pricing."],
  [HeartHandshake, "Trust", "Reliable connections between customers and catering businesses."],
  [Sparkles, "Convenience", "Simple package discovery and booking management."],
  [BadgeCheck, "Quality", "A better-organized catering service experience."],
];

function SectionHeading({ eyebrow, title, description }: { eyebrow?: string; title: string; description?: string }) {
  return <div className="max-w-2xl"><>{eyebrow && <p className="text-[10px] font-bold uppercase tracking-[.18em] text-[#0b8a77]">{eyebrow}</p>}</><h2 className="mt-2 text-3xl font-bold leading-tight tracking-[-.035em] text-[#193936] dark:text-[#eaf5f0] sm:text-4xl">{title}</h2>{description && <p className="mt-4 text-sm leading-7 text-[#526d67] dark:text-[#b8d0c7]">{description}</p>}</div>;
}

function ImageFrame({ src, alt, className = "" }: { src: string; alt: string; className?: string }) {
  return <div role="img" aria-label={alt} className={`bg-cover bg-center ${className}`} style={{ backgroundImage: `url(${src})` }} />;
}

export default function AboutPage() {
  const [dark, setDark] = useState(false);
  const [showAssistant, setShowAssistant] = useState(false);
  const [statsMode, setStatsMode] = useState<"fields" | "empty">("fields");

  return <main className={`caterza-about ${dark ? "dark min-h-screen bg-[#102625] text-[#eaf5f0]" : "min-h-screen bg-[#f2f8f7] text-[#193936]"}`}>
    <SiteHeader dark={dark} setDark={setDark} />

    <section id="about-hero" className="border-b border-[#dce8e3] py-16 dark:border-[#31544b] md:py-24"><div className="mx-auto grid max-w-7xl items-center gap-10 px-5 lg:grid-cols-12 lg:gap-16 lg:px-10"><div className="lg:col-span-6"><span className="inline-flex rounded-full border border-[#dce8e3] bg-[#e8f2ee] px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[.16em] text-[#145b59] dark:border-[#31544b] dark:bg-[#193936] dark:text-[#62c6a5]">About Caterza</span><h1 className="mt-5 text-4xl font-bold leading-[1.08] tracking-[-.045em] text-[#193936] dark:text-[#eaf5f0] sm:text-6xl">Bringing people together through <span className="text-[#145b59] dark:text-[#62c6a5]">exceptional catering.</span></h1><p className="mt-6 max-w-xl text-base leading-7 text-[#526d67] dark:text-[#b8d0c7]">At Caterza, we make it easier to discover professional catering services, explore thoughtfully designed food packages, and organize memorable events with confidence.</p><div className="mt-8 flex flex-wrap gap-3"><Link href="/packages" className="inline-flex items-center gap-2 rounded-md bg-[#145b59] px-5 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#1a3c3a]">Explore catering services <ArrowRight size={16} /></Link><Link href="/contact" className="inline-flex items-center gap-2 rounded-md border border-[#dce8e3] bg-white px-5 py-3.5 text-sm font-semibold text-[#193936] transition hover:bg-[#e8f2ee] dark:border-[#31544b] dark:bg-[#1a3c3a] dark:text-[#eaf5f0] dark:hover:bg-[#193936]">Contact us <MoveUpRight size={15} /></Link></div></div><div className="lg:col-span-6"><div className="overflow-hidden rounded-2xl border border-[#dce8e3] bg-white p-1.5 shadow-[0_18px_50px_rgba(20,91,89,.12)] dark:border-[#31544b] dark:bg-[#1a3c3a]"><ImageFrame src={images.hero} alt="Catering professionals arranging gourmet event food stations" className="aspect-[16/10] rounded-xl" /></div></div></div></section>

    <section className="border-b border-[#dce8e3] bg-white py-16 dark:border-[#31544b] dark:bg-[#1a3c3a] md:py-20"><div className="mx-auto grid max-w-7xl items-center gap-10 px-5 lg:grid-cols-12 lg:gap-16 lg:px-10"><div className="order-2 lg:col-span-6 lg:order-1"><div className="overflow-hidden rounded-2xl border border-[#dce8e3] shadow-sm dark:border-[#31544b]"><ImageFrame src={images.story} alt="Freshly plated artisan catering dishes on a sunlit banquet table" className="aspect-[4/3]" /></div></div><div className="order-1 lg:col-span-6 lg:order-2"><SectionHeading title="Our Story" /><p className="mt-5 text-base leading-7 text-[#526d67] dark:text-[#b8d0c7]">Caterza was created to make catering service discovery and event booking simpler and more organized. We connect customers with catering businesses through a centralized platform where people can explore packages, understand pricing, submit booking requests, and manage their events.</p><p className="mt-4 text-base leading-7 text-[#526d67] dark:text-[#b8d0c7]">Our goal is to make the catering booking experience more transparent, convenient, and accessible for everyone.</p></div></div></section>

    <section className="py-16 md:py-20"><div className="mx-auto grid max-w-7xl gap-6 px-5 lg:grid-cols-2 lg:px-10"><article className="rounded-2xl border border-[#dce8e3] bg-white p-6 shadow-sm dark:border-[#31544b] dark:bg-[#1a3c3a] md:p-8"><div className="grid size-12 place-items-center rounded-xl bg-[#e8f2ee] text-[#145b59] dark:bg-[#193936] dark:text-[#62c6a5]"><Leaf size={24} /></div><h2 className="mt-5 text-2xl font-bold tracking-[-.03em]">Our Mission</h2><p className="mt-3 text-sm leading-7 text-[#526d67] dark:text-[#b8d0c7]">To simplify catering service discovery and booking by connecting customers with professional catering businesses through a convenient and transparent digital platform.</p></article><article className="rounded-2xl border border-[#dce8e3] bg-white p-6 shadow-sm dark:border-[#31544b] dark:bg-[#1a3c3a] md:p-8"><div className="grid size-12 place-items-center rounded-xl bg-[#e8f2ee] text-[#145b59] dark:bg-[#193936] dark:text-[#62c6a5]"><UsersRound size={24} /></div><h2 className="mt-5 text-2xl font-bold tracking-[-.03em]">Our Vision</h2><p className="mt-3 text-sm leading-7 text-[#526d67] dark:text-[#b8d0c7]">To become a trusted platform where customers can confidently discover catering services and catering businesses can grow through meaningful connections.</p></article></div></section>

    <section className="border-y border-[#dce8e3] bg-white py-16 dark:border-[#31544b] dark:bg-[#1a3c3a] md:py-20"><div className="mx-auto max-w-7xl px-5 lg:px-10"><SectionHeading eyebrow="The Caterza difference" title="What makes Caterza different?" /><div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">{offers.map(([Icon, title, description]) => <article key={title} className="rounded-xl border border-[#dce8e3] bg-[#f2f8f7] p-5 dark:border-[#31544b] dark:bg-[#102625]"><div className="grid size-11 place-items-center rounded-lg bg-[#e8f2ee] text-[#145b59] dark:bg-[#193936] dark:text-[#62c6a5]"><Icon size={21} /></div><h3 className="mt-5 text-base font-semibold">{title}</h3><p className="mt-2 text-sm leading-6 text-[#526d67] dark:text-[#b8d0c7]">{description}</p></article>)}</div></div></section>

    <section className="py-16 md:py-20"><div className="mx-auto max-w-7xl px-5 lg:px-10"><SectionHeading eyebrow="A simple journey" title="Simple steps to your perfect event" /><div className="mt-10 grid gap-4 lg:grid-cols-4">{steps.map(([Icon, title, description], index) => <article key={title} className="relative rounded-xl border border-[#dce8e3] bg-white p-5 shadow-sm dark:border-[#31544b] dark:bg-[#1a3c3a]"><div className="flex items-center justify-between"><span className="grid size-11 place-items-center rounded-lg bg-[#e8f2ee] text-[#145b59] dark:bg-[#193936] dark:text-[#62c6a5]"><Icon size={21} /></span>{index < steps.length - 1 && <ChevronRight className="hidden text-[#dce8e3] lg:block dark:text-[#31544b]" size={22} />}</div><h3 className="mt-5 text-base font-semibold">{title}</h3><p className="mt-2 text-sm leading-6 text-[#526d67] dark:text-[#b8d0c7]">{description}</p></article>)}</div></div></section>

    <section className="border-y border-[#dce8e3] bg-white py-16 dark:border-[#31544b] dark:bg-[#1a3c3a] md:py-20"><div className="mx-auto max-w-7xl px-5 lg:px-10"><SectionHeading title="What we believe in" /><div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{values.map(([Icon, title, description]) => <article key={title} className="rounded-xl border border-[#dce8e3] bg-[#f2f8f7] p-5 dark:border-[#31544b] dark:bg-[#102625]"><Icon size={26} className="text-[#145b59] dark:text-[#62c6a5]" /><h3 className="mt-5 text-lg font-semibold">{title}</h3><p className="mt-2 text-sm leading-6 text-[#526d67] dark:text-[#b8d0c7]">{description}</p></article>)}</div></div></section>

    <section className="py-16 md:py-20"><div className="mx-auto max-w-7xl px-5 lg:px-10"><div className="flex flex-col justify-between gap-5 md:flex-row md:items-end"><SectionHeading title="Platform overview" description="Live marketplace metrics are synchronized dynamically from the Caterza backend." /><div className="flex w-fit items-center gap-1 rounded-lg border border-[#dce8e3] bg-[#e8f2ee] p-1 dark:border-[#31544b] dark:bg-[#193936]"><button type="button" onClick={() => setStatsMode("fields")} className={`rounded-md px-3 py-2 text-xs font-semibold ${statsMode === "fields" ? "bg-white text-[#193936] shadow-sm dark:bg-[#1a3c3a] dark:text-[#eaf5f0]" : "text-[#526d67] dark:text-[#b8d0c7]"}`}>Dynamic fields</button><button type="button" onClick={() => setStatsMode("empty")} className={`rounded-md px-3 py-2 text-xs font-semibold ${statsMode === "empty" ? "bg-white text-[#193936] shadow-sm dark:bg-[#1a3c3a] dark:text-[#eaf5f0]" : "text-[#526d67] dark:text-[#b8d0c7]"}`}>Empty state</button></div></div>{statsMode === "fields" ? <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{["Total Catering Packages", "Registered Catering Partners", "Completed Events", "Happy Customers"].map((title) => <article key={title} className="rounded-xl border border-[#dce8e3] bg-white p-5 shadow-sm dark:border-[#31544b] dark:bg-[#1a3c3a]"><p className="text-4xl font-bold tabular-nums text-[#145b59] dark:text-[#62c6a5]">—</p><h3 className="mt-3 text-base font-semibold">{title}</h3><p className="mt-1 text-sm text-[#526d67] dark:text-[#b8d0c7]">Loaded from backend</p></article>)}</div> : <div className="mt-10 rounded-2xl border border-[#dce8e3] bg-white p-10 text-center dark:border-[#31544b] dark:bg-[#1a3c3a]"><Sparkles size={28} className="mx-auto text-[#145b59] dark:text-[#62c6a5]" /><h3 className="mt-4 text-xl font-semibold">Platform statistics unavailable</h3><p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#526d67] dark:text-[#b8d0c7]">Live marketplace metrics will appear here once connected to real-time backend data.</p></div>}</div></section>

    <section className="border-y border-[#dce8e3] bg-white py-16 dark:border-[#31544b] dark:bg-[#1a3c3a] md:py-20"><div className="mx-auto grid max-w-7xl items-center gap-10 px-5 lg:grid-cols-12 lg:gap-16 lg:px-10"><div className="lg:col-span-7"><SectionHeading title="Need help finding the right catering package?" description="Our AI-powered assistant helps customers explore suitable catering packages based on their event type, guest count, budget, and food preferences." /><button type="button" onClick={() => setShowAssistant(true)} className="mt-7 inline-flex items-center gap-2 rounded-md bg-[#145b59] px-5 py-3.5 text-sm font-semibold text-white shadow-sm hover:bg-[#1a3c3a]"><Sparkles size={17} className="text-[#62c6a5]" /> Chat with Caterza Assistant</button></div><div className="lg:col-span-5 overflow-hidden rounded-2xl border border-[#dce8e3] bg-[#f2f8f7] shadow-sm dark:border-[#31544b] dark:bg-[#102625]"><div className="flex items-center gap-2 bg-[#145b59] px-5 py-4 text-white"><ChefHat size={20} className="text-[#62c6a5]" /><span className="font-semibold">Caterza Assistant</span></div><div className="space-y-3 p-5"><div className="rounded-xl border border-[#dce8e3] bg-white p-3 text-sm leading-6 text-[#193936] dark:border-[#31544b] dark:bg-[#1a3c3a] dark:text-[#eaf5f0]">Tell me your event type, guest count, and preferences—I will help you find matching fixed-price catering packages.</div><div className="ml-auto w-fit rounded-xl bg-[#145b59] px-3 py-2 text-sm text-white">Looking for corporate luncheon packages.</div></div></div></div></section>

    <section className="bg-gradient-to-br from-[#102625] to-[#145b59] py-16 text-center text-white md:py-20"><div className="mx-auto max-w-3xl px-5 lg:px-10"><h2 className="text-3xl font-bold tracking-[-.03em] sm:text-4xl">Let’s grow together</h2><p className="mt-4 text-base leading-7 text-[#b8d0c7]">Are you a catering business looking to reach more customers? Join Caterza and showcase your catering packages on our platform.</p><Link href="/contact#message" className="mt-7 inline-flex items-center gap-2 rounded-md bg-[#62c6a5] px-6 py-3.5 text-sm font-semibold text-[#102625] shadow-sm transition hover:opacity-90">Become a catering partner <ArrowRight size={16} /></Link></div></section>

    <section className="border-b border-[#dce8e3] bg-white py-16 text-center dark:border-[#31544b] dark:bg-[#1a3c3a] md:py-20"><div className="mx-auto max-w-3xl px-5 lg:px-10"><h2 className="text-3xl font-bold tracking-[-.03em] sm:text-4xl">Let’s make your next event special</h2><p className="mt-4 text-base leading-7 text-[#526d67] dark:text-[#b8d0c7]">Explore catering packages and discover a simpler way to plan your next event.</p><div className="mt-7 flex flex-wrap justify-center gap-3"><Link href="/packages" className="inline-flex items-center gap-2 rounded-md bg-[#145b59] px-5 py-3.5 text-sm font-semibold text-white hover:bg-[#1a3c3a]">Explore packages <ArrowRight size={16} /></Link><Link href="/contact" className="inline-flex items-center gap-2 rounded-md border border-[#dce8e3] bg-white px-5 py-3.5 text-sm font-semibold text-[#193936] hover:bg-[#e8f2ee] dark:border-[#31544b] dark:bg-[#1a3c3a] dark:text-[#eaf5f0] dark:hover:bg-[#193936]">Contact us <MoveUpRight size={15} /></Link></div></div></section>

    <SiteFooter dark={dark} />

    {showAssistant && <div className="fixed bottom-5 right-5 z-50 w-[min(380px,calc(100vw-2.5rem))] overflow-hidden rounded-2xl border border-[#dce8e3] bg-white shadow-2xl dark:border-[#31544b] dark:bg-[#1a3c3a]"><div className="flex items-center justify-between bg-[#145b59] px-5 py-4 text-white"><div className="flex items-center gap-2"><ChefHat size={19} className="text-[#62c6a5]" /><span className="font-semibold">Caterza Assistant</span></div><button type="button" onClick={() => setShowAssistant(false)} aria-label="Close Caterza Assistant"><X size={18} /></button></div><div className="space-y-3 bg-[#f2f8f7] p-4 dark:bg-[#102625]"><div className="rounded-xl border border-[#dce8e3] bg-white p-3 text-sm leading-6 dark:border-[#31544b] dark:bg-[#1a3c3a]">Welcome to Caterza! Ask me about finding catering packages or how our booking process works.</div><div className="flex items-center gap-2 rounded-xl border border-[#dce8e3] bg-white p-2 dark:border-[#31544b] dark:bg-[#1a3c3a]"><input aria-label="Ask Caterza Assistant" placeholder="Ask about packages or booking..." className="min-w-0 flex-1 bg-transparent px-2 py-2 text-sm outline-none" /><button type="button" aria-label="Send message" className="grid size-9 place-items-center rounded-lg bg-[#145b59] text-white"><MessageCircle size={16} /></button></div></div></div>}
    {!showAssistant && <button type="button" onClick={() => setShowAssistant(true)} aria-label="Open Caterza Assistant" className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 rounded-full border border-[#62c6a5]/40 bg-[#145b59] px-4 py-3 text-sm font-semibold text-white shadow-lg hover:bg-[#1a3c3a]"><Sparkles size={18} className="text-[#62c6a5]" /><span className="hidden sm:inline">Caterza Assistant</span></button>}
  </main>;
}
