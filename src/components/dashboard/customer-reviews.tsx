"use client";

import { CheckCircle2, Menu, Moon, Star, Sun, UsersRound, WalletCards, X } from "lucide-react/dist/cjs/lucide-react.js";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import BrandLogo from "@/components/shared/brand-logo";
import { DashboardAccount, DashboardBackToHome } from "@/components/dashboard/dashboard-account";
import { useAuthSession } from "@/lib/auth-session";
import { createCustomerReview, fetchCustomerReviews, type CustomerReviewsResponse } from "@/lib/customer-reviews-api";
import { getUserFacingError, showError, showSuccess, showWarning } from "@/lib/notifications/toast";

function formatDate(value: string | null) {
  if (!value) return "Not specified";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

function displayName(name?: string | null, email?: string | null) {
  return name?.trim() || email?.split("@")[0] || "Customer";
}

export default function CustomerReviews() {
  const router = useRouter();
  const { user, signOut } = useAuthSession();
  const [dark, setDark] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [data, setData] = useState<CustomerReviewsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [submittingId, setSubmittingId] = useState("");
  const [rating, setRating] = useState<Record<string, number>>({});
  const [comment, setComment] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function loadReviews() {
    setLoading(true);
    setError("");
    try {
      setData(await fetchCustomerReviews());
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Unable to load reviews.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;
    fetchCustomerReviews()
      .then((response) => { if (active) setData(response); })
      .catch((requestError: unknown) => {
        if (active) {
          const message = getUserFacingError(requestError, "Unable to load reviews.");
          setError(message);
          showError(message);
        }
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  async function submitReview(bookingId: string) {
    const selectedRating = rating[bookingId] || 0;
    const selectedComment = comment[bookingId]?.trim() || "";
    if (!selectedRating || selectedComment.length < 5) {
      const message = "Choose a rating and write at least 5 characters before submitting.";
      setError(message);
      showWarning(message);
      return;
    }
    setSubmittingId(bookingId);
    setError("");
    setNotice("");
    try {
      await createCustomerReview({ bookingId, rating: selectedRating, comment: selectedComment });
      setNotice("Your review was submitted successfully.");
      showSuccess("Review submitted successfully.");
      await loadReviews();
    } catch (submitError) {
      const message = getUserFacingError(submitError, "Unable to submit your review.");
      setError(message);
      showError(message);
    } finally {
      setSubmittingId("");
    }
  }

  async function handleSignOut() {
    await signOut();
    router.push("/");
    router.refresh();
  }

  const name = displayName(user?.name, user?.email);
  return <main className={`caterza-dashboard ${dark ? "dark min-h-screen bg-[#102625] text-[#eaf5f0]" : "min-h-screen bg-[#f2f8f7] text-[#193936]"}`}>
    <div className="flex min-h-screen">
      {mobileOpen && <button type="button" aria-label="Close dashboard menu" onClick={() => setMobileOpen(false)} className="fixed inset-0 z-30 bg-[#062f2b]/40 lg:hidden" />}
      <aside className={`fixed inset-y-0 left-0 z-40 flex w-64 shrink-0 flex-col border-r border-[#dce8e3] bg-white px-4 py-5 transition-transform dark:border-[#285951] dark:bg-[#103b37] lg:static lg:translate-x-0 ${mobileOpen ? "translate-x-0" : "-translate-x-full"}`}><div className="flex items-center justify-between px-2"><BrandLogo dark={dark} priority /><button type="button" onClick={() => setMobileOpen(false)} aria-label="Close menu" className="lg:hidden"><X size={18} /></button></div><nav className="mt-8 space-y-1 text-[11px] font-semibold" aria-label="Customer dashboard navigation"><Link href="/dashboard/customer" className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-[#526d67] hover:bg-[#eaf8f3] dark:text-[#afd0c6]"><CheckCircle2 size={14} /> Dashboard</Link><Link href="/dashboard/customer/packages" className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-[#526d67] hover:bg-[#eaf8f3] dark:text-[#afd0c6]"><CheckCircle2 size={14} /> Explore Packages</Link><Link href="/dashboard/customer/bookings" className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-[#526d67] hover:bg-[#eaf8f3] dark:text-[#afd0c6]"><CheckCircle2 size={14} /> My Bookings</Link><Link href="/dashboard/customer/payments" className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-[#526d67] hover:bg-[#eaf8f3] dark:text-[#afd0c6]"><WalletCards size={14} /> Payment History</Link><span className="flex items-center gap-3 rounded-lg bg-[#145b59] px-3 py-2.5 text-white"><Star size={14} /> My Reviews</span><Link href="/dashboard/customer/profile" className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-[#526d67] hover:bg-[#eaf8f3] dark:text-[#afd0c6]"><UsersRound size={14} /> My Profile</Link></nav><div className="mt-auto space-y-1"><DashboardBackToHome dark={dark} /><button type="button" onClick={handleSignOut} className="px-3 py-2.5 text-left text-[11px] font-semibold text-[#b14f4f]">Logout</button></div></aside>
      <div className="min-w-0 flex-1"><header className="border-b border-[#dce8e3] bg-white/90 px-5 py-3 dark:border-[#285951] dark:bg-[#092f2c]/90 lg:px-8"><div className="flex items-center gap-3"><button type="button" onClick={() => setMobileOpen(true)} aria-label="Open dashboard menu" className="lg:hidden"><Menu size={20} /></button><div><h1 className="text-base font-bold">My Reviews</h1><p className="text-[10px] text-[#78918c] dark:text-[#afd0c6]">Welcome back, {name}</p></div><div className="ml-auto flex items-center gap-2"><button type="button" onClick={() => setDark(!dark)} aria-label="Toggle color theme" className="grid size-8 place-items-center rounded-lg border border-[#d7ebe5] text-[#0d766a]">{dark ? <Sun size={14} /> : <Moon size={14} />}</button><DashboardAccount name={user?.name} email={user?.email} image={user?.image} role={user?.role} dark={dark} /></div></div></header><section className="mx-auto max-w-5xl px-5 py-6 lg:px-8 lg:py-8"><h2 className="text-2xl font-bold tracking-[-.04em]">My Reviews</h2><p className="mt-2 text-xs text-[#78918c] dark:text-[#afd0c6]">Share feedback after a completed booking has been paid.</p>{loading && <div className="mt-5 rounded-xl border border-[#dce8e3] bg-white p-12 text-center dark:border-[#285951] dark:bg-[#103b37]">Loading your reviews...</div>}{error && <p role="alert" className="mt-5 rounded-lg border border-[#efc7c7] bg-[#fff5f5] px-3 py-2 text-xs font-semibold text-[#a44747] dark:bg-[#3d2424]">{error}</p>}{notice && <p role="status" className="mt-5 rounded-lg border border-[#b9e6d7] bg-[#e9faf3] px-3 py-2 text-xs font-semibold text-[#267267] dark:bg-[#164c46]">{notice}</p>}{!loading && data && <div className="mt-5 space-y-5">{data.eligibleBookings.length > 0 && <section><h3 className="text-sm font-bold">Bookings waiting for your review</h3><div className="mt-3 grid gap-4 md:grid-cols-2">{data.eligibleBookings.map((booking) => <article key={booking._id} className="rounded-xl border border-[#dce8e3] bg-white p-4 shadow-sm dark:border-[#285951] dark:bg-[#103b37]"><div className="flex items-center justify-between gap-3"><div><h4 className="text-sm font-bold">{booking.packageName}</h4><p className="mt-1 text-[10px] text-[#78918c]">#{booking.bookingNumber} · {formatDate(booking.eventDate)}</p></div><Star size={18} className="text-[#e5ab3c]" /></div><div className="mt-4 flex gap-1" aria-label="Rating"><span className="mr-2 text-[10px] font-bold">Rating</span>{[1, 2, 3, 4, 5].map((value) => <button type="button" key={value} onClick={() => setRating((current) => ({ ...current, [booking._id]: value }))} aria-label={`${value} stars`} className={(rating[booking._id] || 0) >= value ? "text-[#e5ab3c]" : "text-[#b7c7c2]"}><Star size={16} fill="currentColor" /></button>)}</div><textarea value={comment[booking._id] || ""} onChange={(event) => setComment((current) => ({ ...current, [booking._id]: event.target.value }))} rows={4} maxLength={2000} placeholder="Tell us about your catering experience..." className="mt-3 w-full rounded-lg border border-[#dcebe7] bg-[#f8fcfb] px-3 py-2 text-xs outline-none focus:border-[#72cbb0] dark:border-[#285951] dark:bg-[#0d3935]" /><button type="button" disabled={submittingId === booking._id} onClick={() => void submitReview(booking._id)} className="mt-3 w-full rounded-lg bg-[#145b59] px-3 py-2.5 text-[10px] font-bold text-white disabled:opacity-60">{submittingId === booking._id ? "Submitting..." : "Submit review"}</button></article>)}</div></section>}{data.reviews.length > 0 && <section><h3 className="text-sm font-bold">Submitted reviews</h3><div className="mt-3 space-y-3">{data.reviews.map((review) => <article key={review._id} className="rounded-xl border border-[#dce8e3] bg-white p-4 dark:border-[#285951] dark:bg-[#103b37]"><div className="flex flex-wrap items-center justify-between gap-2"><div><h4 className="text-sm font-bold">{review.packageName}</h4><p className="mt-1 text-[10px] text-[#78918c]">Submitted {formatDate(review.createdAt)}</p></div><div className="flex gap-0.5 text-[#e5ab3c]">{[1, 2, 3, 4, 5].map((value) => <Star key={value} size={14} fill={value <= review.rating ? "currentColor" : "none"} />)}</div></div><p className="mt-3 text-xs leading-5 text-[#526d67] dark:text-[#c0ded5]">{review.comment}</p></article>)}</div></section>}{data.eligibleBookings.length === 0 && data.reviews.length === 0 && <div className="rounded-xl border border-dashed border-[#bfded4] bg-white p-12 text-center text-sm text-[#78918c] dark:border-[#285951] dark:bg-[#103b37]">No completed paid bookings are available for review yet.</div>}</div>}</section></div>
    </div>
  </main>;
}
