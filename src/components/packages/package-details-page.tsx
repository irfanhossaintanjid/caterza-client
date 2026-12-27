"use client";

/* Package, menu, and business images are runtime URLs and are intentionally rendered without Next image optimization. */
/* eslint-disable @next/next/no-img-element */

import { Building2, CalendarDays, CheckCircle2, ChevronRight, Heart, Mail, MapPin, Phone, Star, UsersRound } from "lucide-react/dist/cjs/lucide-react.js";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import SiteFooter from "@/components/shared/site-footer";
import SiteHeader from "@/components/shared/site-header";
import { type CatalogPackage, fetchPackageById } from "@/lib/catalog-api";
import { useAuthSession } from "@/lib/auth-session";
import { addWishlistPackage, fetchWishlist, removeWishlistPackage } from "@/lib/customer-wishlist-api";
import { showError, showSuccess, showWarning } from "@/lib/notifications/toast";

const fallbackImage = "https://images.unsplash.com/photo-1555244162-803834f70033?auto=format&fit=crop&w=1200&q=85";

function formatReviewDate(value: string | null) {
  if (!value) return "";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "" : date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

function RatingStars({ rating }: { rating: number }) {
  return (
    <span className="inline-flex items-center gap-0.5" aria-label={`${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <Star key={star} size={12} className={star <= Math.round(rating) ? "fill-[#e3a93c] text-[#e3a93c]" : "text-[#b9cbc6] dark:text-[#4d6d66]"} />
      ))}
    </span>
  );
}

export default function PackageDetailsPage({ id }: { id: string }) {
  const { user } = useAuthSession();
  const router = useRouter();
  const [dark, setDark] = useState(false);
  const [packageItem, setPackageItem] = useState<CatalogPackage | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [isSaved, setIsSaved] = useState(false);
  const [wishlistLoading, setWishlistLoading] = useState(false);

  useEffect(() => {
    let active = true;
    fetchPackageById(id)
      .then((loadedPackage) => { if (active) setPackageItem(loadedPackage); })
      .catch((requestError: unknown) => { if (active) setError(requestError instanceof Error ? requestError.message : "Unable to load this package."); })
      .finally(() => { if (active) setIsLoading(false); });
    return () => { active = false; };
  }, [id]);

  useEffect(() => {
    if (!user || user.role !== "customer") {
      return;
    }

    let active = true;
    fetchWishlist()
      .then((response) => {
        if (active) setIsSaved(response.packageIds.includes(id));
      })
      .catch(() => {
        if (active) setIsSaved(false);
      });
    return () => {
      active = false;
    };
  }, [id, user]);

  async function toggleWishlist() {
    if (!user) {
      showWarning("Sign in to save this package to your wishlist.");
      router.push(`/login?redirect=${encodeURIComponent(`/packages/${id}`)}`);
      return;
    }
    if (user.role !== "customer") {
      showWarning("Wishlist is available for customer accounts.");
      return;
    }

    setWishlistLoading(true);
    try {
      if (isSaved) {
        await removeWishlistPackage(id);
        setIsSaved(false);
        showSuccess("Package removed from your wishlist.");
      } else {
        const response = await addWishlistPackage(id);
        setIsSaved(true);
        showSuccess(response.alreadyExists ? "Package is already in your wishlist." : "Package added to your wishlist.");
      }
    } catch (requestError) {
      showError(requestError instanceof Error ? requestError.message : "Unable to update your wishlist.");
    } finally {
      setWishlistLoading(false);
    }
  }

  const manager = packageItem?.manager || null;
  const reviews = packageItem?.reviews || [];
  const reviewSummary = packageItem?.reviewSummary || { count: 0, averageRating: 0 };

  return (
    <main className={`caterza-package-details ${dark ? "dark min-h-screen bg-[#102625] text-[#eaf5f0]" : "min-h-screen bg-[#f2f8f7] text-[#193936]"}`}>
      <SiteHeader dark={dark} setDark={setDark} />
      <section className="py-12 lg:py-16">
        <div className="mx-auto max-w-6xl px-5 lg:px-10">
          <Link href="/packages" className="inline-flex items-center gap-2 text-xs font-bold text-[#145b59] dark:text-[#62c6a5]"><ChevronRight className="rotate-180" size={14} /> Back to catering services</Link>
          {isLoading && <div className="mt-8 border border-[#dce8e3] bg-white px-6 py-20 text-center dark:border-[#31544b] dark:bg-[#1a3c3a]"><p className="text-sm font-semibold">Loading package details...</p></div>}
          {error && !isLoading && <div className="mt-8 border border-dashed border-[#e4b8b8] bg-white px-6 py-20 text-center dark:bg-[#1a3c3a]"><p className="text-sm font-bold text-[#a44747]">{error}</p><Link href="/packages" className="mt-4 inline-flex text-xs font-semibold text-[#145b59]">Browse all packages</Link></div>}
          {packageItem && !isLoading && <>
            <div className="mt-8 grid gap-10 lg:grid-cols-[1.05fr_.95fr] lg:items-start">
              <div>
                <div role="img" aria-label={packageItem.name} className="caterza-image aspect-[4/3] bg-cover bg-center" style={{ backgroundImage: `url(${packageItem.image || fallbackImage})` }} />
                <p className="mt-3 text-[10px] uppercase tracking-[.14em] text-[#78918c] dark:text-[#b8d0c7]">A Caterza package for memorable gatherings</p>
              </div>
              <div>
                <p className="caterza-eyebrow">{packageItem.category}</p>
                <h1 className="mt-3 text-[clamp(2.4rem,5vw,4.4rem)] font-semibold leading-[.98] tracking-[-.06em]">{packageItem.name}</h1>
                <p className="mt-6 max-w-xl text-sm leading-7 text-[#526d67] dark:text-[#b8d0c7]">{packageItem.description}</p>
                <div className="mt-8 grid border-y border-[#dce8e3] py-4 dark:border-[#31544b] sm:grid-cols-2">
                  <div className="flex items-center gap-3 border-b border-[#dce8e3] py-3 sm:border-b-0 sm:border-r sm:pr-5 dark:border-[#31544b]"><CalendarDays size={18} className="text-[#145b59] dark:text-[#62c6a5]" /><div><p className="text-[10px] text-[#78918c] dark:text-[#b8d0c7]">Price per person</p><p className="mt-1 text-lg font-semibold text-[#145b59] dark:text-[#62c6a5]">৳{packageItem.pricePerPerson.toLocaleString()}</p></div></div>
                  <div className="flex items-center gap-3 py-3 sm:pl-5"><UsersRound size={18} className="text-[#145b59] dark:text-[#62c6a5]" /><div><p className="text-[10px] text-[#78918c] dark:text-[#b8d0c7]">Minimum guests</p><p className="mt-1 text-lg font-semibold text-[#145b59] dark:text-[#62c6a5]">{packageItem.minGuests ?? "Contact us"}</p></div></div>
                </div>

                <h2 className="mt-9 text-lg font-semibold">What’s included</h2>
                <div className="mt-4 divide-y divide-[#dce8e3] border-y border-[#dce8e3] dark:divide-[#31544b] dark:border-[#31544b]">
                  {packageItem.menuItems.map((menuItem) => (
                    <div key={menuItem._id ?? menuItem.name} className="flex items-start gap-3 py-3 text-xs text-[#526d67] dark:text-[#b8d0c7]">
                      {menuItem.image ? (
                        <img src={menuItem.image} alt={menuItem.name} className="size-12 shrink-0 rounded-lg border border-[#dce8e3] object-cover dark:border-[#31544b]" />
                      ) : (
                        <CheckCircle2 size={15} className="mt-0.5 shrink-0 text-[#145b59] dark:text-[#62c6a5]" />
                      )}
                      <span>
                        <strong className="text-[#193936] dark:text-[#eaf5f0]">{menuItem.name}</strong>
                        {menuItem.category ? <span className="ml-2 text-[9px] font-semibold uppercase tracking-[.08em] text-[#145b59] dark:text-[#62c6a5]">{menuItem.category}</span> : null}
                        {menuItem.description ? <span className="mt-1 block leading-5">{menuItem.description}</span> : null}
                      </span>
                    </div>
                  ))}
                </div>

                {packageItem.additionalInfo ? (
                  <div className="mt-8 border border-[#dce8e3] bg-white p-5 dark:border-[#31544b] dark:bg-[#1a3c3a]">
                    <h2 className="text-sm font-semibold">Additional information</h2>
                    <p className="mt-2 whitespace-pre-line text-xs leading-6 text-[#526d67] dark:text-[#b8d0c7]">{packageItem.additionalInfo}</p>
                  </div>
                ) : null}

                <div className="mt-8 flex flex-wrap gap-3">
                  <Link href={`/dashboard/customer/bookings/new?packageId=${encodeURIComponent(packageItem._id)}`} className="caterza-button-primary">Book this package <ChevronRight size={15} /></Link>
                  <button
                    type="button"
                    onClick={() => void toggleWishlist()}
                    disabled={wishlistLoading}
                    className={`inline-flex min-h-11 items-center gap-2 rounded-lg border px-4 py-3 text-xs font-bold transition disabled:cursor-not-allowed disabled:opacity-60 ${isSaved
                      ? "border-[#efc7c7] bg-[#fff3f3] text-[#a44747] dark:border-[#754646] dark:bg-[#3d2424] dark:text-[#f2a9a9]"
                      : "border-[#dce8e3] bg-white text-[#145b59] hover:border-[#62c6a5] dark:border-[#31544b] dark:bg-[#1a3c3a] dark:text-[#62c6a5]"}`}
                  >
                    <Heart size={15} fill={isSaved ? "currentColor" : "none"} />
                    {wishlistLoading ? "Saving..." : isSaved ? "Remove from Wishlist" : "Save to Wishlist"}
                  </button>
                </div>
              </div>
            </div>

            {manager ? (
              <section className="mt-12 border-t border-[#dce8e3] pt-10 dark:border-[#31544b]">
                <p className="caterza-eyebrow">Catered by</p>
                <h2 className="mt-2 text-2xl font-semibold tracking-[-.03em]">{manager.businessName}</h2>
                <div className="mt-5 grid gap-6 border-y border-[#dce8e3] py-6 dark:border-[#31544b] md:grid-cols-[auto_1fr_1fr] md:items-start">
                  <div className="flex items-center gap-3">
                    {manager.businessImage || manager.image ? (
                      <img src={manager.businessImage || manager.image || ""} alt={manager.businessName} className="size-16 shrink-0 rounded-full border border-[#dce8e3] object-cover dark:border-[#31544b]" />
                    ) : (
                      <span className="grid size-16 shrink-0 place-items-center rounded-full border border-[#dce8e3] bg-[#eaf4f1] text-[#145b59] dark:border-[#31544b] dark:bg-[#214640] dark:text-[#62c6a5]"><Building2 size={22} /></span>
                    )}
                    <div>
                      <p className="text-[10px] uppercase tracking-[.12em] text-[#78918c] dark:text-[#b8d0c7]">Business</p>
                      <p className="mt-1 text-sm font-bold">{manager.businessName}</p>
                      <p className="mt-0.5 text-[10px] text-[#526d67] dark:text-[#b8d0c7]">{manager.businessCategory}</p>
                    </div>
                  </div>
                  <div className="text-xs leading-6 text-[#526d67] dark:text-[#b8d0c7]">
                    <p className="text-[10px] uppercase tracking-[.12em] text-[#78918c] dark:text-[#b8d0c7]">Manager</p>
                    <p className="mt-1 font-semibold text-[#193936] dark:text-[#eaf5f0]">{manager.name}</p>
                    {manager.businessDescription ? <p className="mt-2">{manager.businessDescription}</p> : null}
                  </div>
                  <div className="space-y-2 text-xs text-[#526d67] dark:text-[#b8d0c7]">
                    {manager.businessAddress ? <p className="flex items-start gap-2"><MapPin size={14} className="mt-0.5 shrink-0 text-[#145b59] dark:text-[#62c6a5]" /><span>{manager.businessAddress}</span></p> : null}
                    {manager.contactPhone ? <p className="flex items-center gap-2"><Phone size={14} className="shrink-0 text-[#145b59] dark:text-[#62c6a5]" /><span>{manager.contactPhone}</span></p> : null}
                    {manager.contactEmail ? <p className="flex items-center gap-2"><Mail size={14} className="shrink-0 text-[#145b59] dark:text-[#62c6a5]" /><span className="break-all">{manager.contactEmail}</span></p> : null}
                  </div>
                </div>
              </section>
            ) : null}

            <section className="mt-12 border-t border-[#dce8e3] pt-10 dark:border-[#31544b]">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <p className="caterza-eyebrow">Verified customer reviews</p>
                  <h2 className="mt-2 text-2xl font-semibold tracking-[-.03em]">What guests are saying</h2>
                </div>
                {reviewSummary.count > 0 ? (
                  <div className="flex items-center gap-2 text-xs text-[#526d67] dark:text-[#b8d0c7]">
                    <RatingStars rating={reviewSummary.averageRating} />
                    <span className="font-bold text-[#193936] dark:text-[#eaf5f0]">{reviewSummary.averageRating.toFixed(1)}</span>
                    <span>from {reviewSummary.count} verified {reviewSummary.count === 1 ? "review" : "reviews"}</span>
                  </div>
                ) : null}
              </div>
              {reviews.length > 0 ? (
                <div className="mt-6 grid gap-4 md:grid-cols-2">
                  {reviews.map((review) => (
                    <article key={review._id} className="border border-[#dce8e3] bg-white p-5 dark:border-[#31544b] dark:bg-[#1a3c3a]">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <RatingStars rating={review.rating} />
                        <span className="text-[10px] text-[#78918c] dark:text-[#b8d0c7]">{formatReviewDate(review.createdAt)}</span>
                      </div>
                      <p className="mt-3 text-xs leading-6 text-[#526d67] dark:text-[#b8d0c7]">{review.comment}</p>
                      <p className="mt-3 text-[10px] font-bold text-[#193936] dark:text-[#eaf5f0]">{review.customerName}</p>
                      <p className="mt-0.5 text-[9px] uppercase tracking-[.08em] text-[#78918c] dark:text-[#b8d0c7]">Verified booking · {review.packageName}</p>
                    </article>
                  ))}
                </div>
              ) : (
                <div className="mt-6 border border-dashed border-[#b9ddd3] bg-white px-6 py-10 text-center dark:border-[#31544b] dark:bg-[#1a3c3a]">
                  <p className="text-xs font-semibold text-[#526d67] dark:text-[#b8d0c7]">No verified reviews for this package yet.</p>
                </div>
              )}
            </section>
          </>}
        </div>
      </section>
      <SiteFooter dark={dark} />
    </main>
  );
}
