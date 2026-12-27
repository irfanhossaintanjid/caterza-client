import { API_BASE_URL, authenticatedFetch, readApiError } from "@/lib/authenticated-api";

export type AdminBooking = {
  id: string;
  bookingNumber: string;
  customer: { name: string; email: string; image: string | null };
  manager: { name: string; businessName: string; email: string; image: string | null };
  packageName: string;
  packageImage: string | null;
  category: string;
  description: string;
  menuItems: Array<{ name?: string; description?: string; category?: string }>;
  eventType: string;
  eventDate: string | null;
  eventLocation: string;
  guestCount: number | null;
  specialRequirements: string;
  pricePerPerson: number;
  totalAmount: number;
  bookingStatus: string;
  paymentStatus: string;
  payment: { transactionId: string | null; amount: number; method: string | null; date: string | null; status: string } | null;
  createdAt: string | null;
  updatedAt: string | null;
};

export type AdminBookingReport = {
  id: string;
  bookingId: string;
  bookingNumber: string;
  reason: string;
  reportedBy: string;
  createdAt: string | null;
  reviewed: boolean;
};

export type AdminBookingsResponse = {
  data: AdminBooking[];
  stats: { totalBookings: number; pendingBookings: number; confirmedBookings: number; completedEvents: number };
  filters: { managers: Array<{ id: string; name: string; businessName: string }> };
  reportedIssues: AdminBookingReport[];
  pagination: { totalBookings: number; currentPage: number; totalPages: number; limit: number };
};

export type AdminBookingQuery = {
  page?: number;
  limit?: number;
  search?: string;
  bookingNumber?: string;
  customerSearch?: string;
  manager?: string;
  bookingStatus?: string;
  paymentStatus?: string;
  eventDate?: string;
};

async function request<T>(path: string, init?: RequestInit) {
  const response = await authenticatedFetch(`${API_BASE_URL}${path}`, {
    ...init,
    credentials: "include",
    cache: "no-store",
    headers: { "Content-Type": "application/json", ...init?.headers },
  });
  if (!response.ok) throw new Error(await readApiError(response, "Unable to complete the booking request."));
  return await response.json() as T;
}

export async function fetchAdminBookings(query: AdminBookingQuery = {}) {
  const params = new URLSearchParams({
    page: String(query.page || 1),
    limit: String(query.limit || 6),
    manager: query.manager || "all",
    bookingStatus: query.bookingStatus || "all",
    paymentStatus: query.paymentStatus || "all",
  });
  if (query.search?.trim()) params.set("search", query.search.trim());
  if (query.bookingNumber?.trim()) params.set("bookingNumber", query.bookingNumber.trim());
  if (query.customerSearch?.trim()) params.set("customerSearch", query.customerSearch.trim());
  if (query.eventDate) params.set("eventDate", query.eventDate);
  return request<AdminBookingsResponse>(`/api/admin/bookings?${params.toString()}`);
}

export async function fetchAdminBooking(id: string) {
  return request<{ data: AdminBooking }>(`/api/admin/bookings/${encodeURIComponent(id)}`);
}

export async function markAdminBookingReportReviewed(id: string) {
  return request<{ message: string }>(`/api/admin/bookings/${encodeURIComponent(id)}/report`, {
    method: "PATCH",
    body: JSON.stringify({ reviewed: true }),
  });
}
