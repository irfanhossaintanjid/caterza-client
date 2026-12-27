import { API_BASE_URL, authenticatedFetch, readApiError } from "@/lib/authenticated-api";

export type ReviewEligibleBooking = {
  _id: string;
  bookingNumber: string;
  packageId: string | null;
  packageName: string;
  packageImage: string | null;
  eventDate: string | null;
};

export type CustomerReview = {
  _id: string;
  bookingId: string;
  packageId: string | null;
  packageName: string;
  rating: number;
  comment: string;
  createdAt: string | null;
};

export type CustomerReviewsResponse = {
  eligibleBookings: ReviewEligibleBooking[];
  reviews: CustomerReview[];
};

export async function fetchCustomerReviews() {
  const response = await authenticatedFetch(`${API_BASE_URL}/api/customer/reviews`, {
    credentials: "include",
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(await readApiError(response, "Unable to load your reviews."));
  }

  const payload = await response.json() as { data?: CustomerReviewsResponse };
  if (!payload.data) throw new Error("The reviews response was incomplete.");
  return payload.data;
}

export async function createCustomerReview(input: { bookingId: string; rating: number; comment: string }) {
  const response = await authenticatedFetch(`${API_BASE_URL}/api/customer/reviews`, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });

  if (!response.ok) {
    throw new Error(await readApiError(response, "Unable to submit your review."));
  }

  const payload = await response.json() as { data?: CustomerReview };
  if (!payload.data) throw new Error("The review response was incomplete.");
  return payload.data;
}
