import { API_BASE_URL, authenticatedFetch, readApiError } from "@/lib/authenticated-api";

export type CustomerBooking = {
  _id: string;
  bookingNumber: string;
  packageId: string | null;
  packageName: string;
  packageImage: string | null;
  eventDate: string | null;
  guestCount: number | null;
  totalAmount: number;
  bookingStatus: string;
  paymentStatus: string;
  createdAt: string | null;
};

export type CustomerBookingDetails = CustomerBooking & {
  category: string;
  description: string;
  pricePerPerson: number;
  menuItems: Array<{
    _id?: string;
    name: string;
    description: string;
    category: string;
    image?: string;
  }>;
  eventType: string;
  eventLocation: string;
  specialRequirements: string;
  createdAt: string | null;
  updatedAt: string | null;
  manager: {
    name: string;
    businessName: string;
    image: string | null;
    contactPhone: string | null;
    contactEmail: string | null;
  };
};

export type CustomerBookingStats = {
  totalBookings: number;
  pendingRequests: number;
  confirmedBookings: number;
  completedEvents: number;
  cancelledBookings: number;
  totalAmountPaid: number;
};

export type CustomerBookingsQuery = {
  page?: number;
  limit?: number;
  search?: string;
  bookingStatus?: string;
  paymentStatus?: string;
  eventDate?: string;
};

export type CustomerBookingsPagination = {
  totalBookings: number;
  currentPage: number;
  totalPages: number;
  limit: number;
};

export type CustomerBookingsResponse = {
  user: {
    name: string;
    email: string;
    image: string | null;
    role: string;
  };
  data: CustomerBooking[];
  stats: CustomerBookingStats;
  pagination: CustomerBookingsPagination;
};

function createQueryString(query: CustomerBookingsQuery) {
  const params = new URLSearchParams();

  Object.entries(query).forEach(([key, value]) => {
    if (value !== undefined && value !== "") params.set(key, String(value));
  });

  const queryString = params.toString();
  return queryString ? `?${queryString}` : "";
}

export async function fetchCustomerBookings(query: CustomerBookingsQuery = {}) {
  const response = await authenticatedFetch(`${API_BASE_URL}/api/customer/bookings${createQueryString(query)}`, {
    credentials: "include",
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(await readApiError(response, "Unable to load your bookings."));
  }

  const payload = await response.json() as Partial<CustomerBookingsResponse>;
  if (!payload.data || !payload.pagination || !payload.stats || !payload.user) {
    throw new Error("The bookings response was incomplete.");
  }

  return payload as CustomerBookingsResponse;
}

export async function cancelCustomerBooking(bookingId: string) {
  const response = await authenticatedFetch(`${API_BASE_URL}/api/customer/bookings/${encodeURIComponent(bookingId)}/cancel`, {
    method: "PATCH",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: "{}",
  });

  if (!response.ok) {
    throw new Error(await readApiError(response, "Unable to cancel this booking."));
  }
}

export type CreateCustomerBookingInput = {
  packageId: string;
  eventType: string;
  eventDate: string;
  eventLocation: string;
  guestCount: number;
  specialRequirements: string;
};

export async function createCustomerBooking(input: CreateCustomerBookingInput, idempotencyKey: string) {
  const response = await authenticatedFetch(`${API_BASE_URL}/api/customer/bookings`, {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      "Idempotency-Key": idempotencyKey,
    },
    body: JSON.stringify(input),
  });

  if (!response.ok) {
    throw new Error(await readApiError(response, "Unable to submit your booking request."));
  }

  const payload = await response.json() as { data?: { _id?: string; bookingNumber?: string }; message?: string };
  if (!payload.data?._id) {
    throw new Error("The booking response was incomplete.");
  }

  return payload.data;
}

export async function fetchCustomerBooking(bookingId: string) {
  const response = await authenticatedFetch(`${API_BASE_URL}/api/customer/bookings/${encodeURIComponent(bookingId)}`, {
    credentials: "include",
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(await readApiError(response, "Unable to load this booking."));
  }

  const payload = await response.json() as { data?: CustomerBookingDetails };
  if (!payload.data) {
    throw new Error("The booking details response was incomplete.");
  }

  return payload.data;
}
