import { API_BASE_URL, authenticatedFetch, readApiError } from "@/lib/authenticated-api";

export type ManagerDashboardBooking = {
  _id: string;
  bookingNumber: string;
  customer: {
    name: string;
    email: string | null;
    image: string | null;
  };
  packageName: string;
  packageImage: string | null;
  eventDate: string | null;
  eventLocation: string;
  guestCount: number | null;
  totalAmount: number;
  bookingStatus: string;
  paymentStatus: string;
  createdAt: string | null;
};

export type ManagerBooking = ManagerDashboardBooking & {
  category: string;
  eventType: string;
};

export type ManagerBookingQuery = {
  page?: number;
  limit?: number;
  search?: string;
  bookingStatus?: string;
  eventDate?: string;
  sort?: "newest" | "oldest" | "eventSoonest" | "eventLatest";
};

export type ManagerBookingStats = {
  totalRequests: number;
  pendingRequests: number;
  acceptedRequests: number;
  rejectedRequests: number;
};

export type ManagerBookingsResponse = {
  data: ManagerBooking[];
  stats: ManagerBookingStats;
  pagination: {
    totalBookings: number;
    currentPage: number;
    totalPages: number;
    limit: number;
  };
};

export type ManagerEventQuery = {
  page?: number;
  limit?: number;
  search?: string;
  status?: "confirmed" | "preparation" | "in_progress" | "completed" | "";
  eventDate?: string;
};

export type ManagerEventStats = {
  upcomingEvents: number;
  preparationEvents: number;
  inProgressEvents: number;
  completedEvents: number;
};

export type ManagerEventsResponse = {
  data: ManagerBooking[];
  stats: ManagerEventStats;
  pagination: {
    totalEvents: number;
    currentPage: number;
    totalPages: number;
    limit: number;
  };
};

export type ManagerPayment = {
  _id: string;
  transactionId: string;
  bookingId: string;
  bookingNumber: string;
  customer: {
    name: string;
    email: string | null;
    image: string | null;
  };
  packageName: string;
  paymentDate: string | null;
  paymentMethod: string;
  amount: number;
  status: string;
};

export type ManagerPaymentsQuery = {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
  paymentDate?: string;
  sort?: "newest" | "oldest";
};

export type ManagerPaymentStats = {
  totalRevenueReceived: number;
  successfulTransactions: number;
  pendingPayments: number;
  completedEventsAwaitingPayment: number;
};

export type ManagerPaymentsResponse = {
  data: ManagerPayment[];
  awaitingPaymentEvents: ManagerBooking[];
  stats: ManagerPaymentStats;
  pagination: {
    totalPayments: number;
    currentPage: number;
    totalPages: number;
    limit: number;
  };
};

export type ManagerBusinessProfile = {
  id: string | null;
  businessName: string;
  businessCategory: string;
  businessDescription: string;
  businessImage: string | null;
  businessAddress: string;
  contactPhone: string;
  manager: {
    name: string;
    email: string;
    phone: string;
    image: string | null;
  };
  role: "manager";
};

export type ManagerBusinessProfileInput = {
  businessName: string;
  businessCategory: string;
  businessDescription: string;
  businessAddress: string;
  contactPhone: string;
  managerName: string;
  managerPhone: string;
  businessImage: string | null;
};

export type ManagerDashboardData = {
  user: {
    name: string;
    email: string;
    image: string | null;
    role: string;
    businessName: string;
  };
  stats: {
    totalPackages: number;
    totalBookingRequests: number;
    confirmedBookings: number;
    completedEvents: number;
    totalRevenueReceived: number;
    completedAwaitingPayment: number;
  };
  revenue: {
    totalRevenueReceived: number;
    successfulTransactions: number;
    pendingCustomerPayments: number;
    pendingCustomerPaymentCount: number;
  };
  recentBookingRequests: ManagerDashboardBooking[];
  upcomingEvents: ManagerDashboardBooking[];
};

export async function fetchManagerDashboard() {
  const response = await authenticatedFetch(`${API_BASE_URL}/api/manager/dashboard`, {
    credentials: "include",
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(await readApiError(response, "Unable to load the manager dashboard."));
  }

  const payload = await response.json() as { data?: ManagerDashboardData };
  if (!payload.data) {
    throw new Error("The manager dashboard response was incomplete.");
  }

  return payload.data;
}

function createQueryString(query: ManagerBookingQuery) {
  const params = new URLSearchParams();

  Object.entries(query).forEach(([key, value]) => {
    if (value !== undefined && value !== "") params.set(key, String(value));
  });

  const queryString = params.toString();
  return queryString ? `?${queryString}` : "";
}

function createPaymentQueryString(query: ManagerPaymentsQuery) {
  const params = new URLSearchParams();

  Object.entries(query).forEach(([key, value]) => {
    if (value !== undefined && value !== "") params.set(key, String(value));
  });

  const queryString = params.toString();
  return queryString ? `?${queryString}` : "";
}

export async function fetchManagerBookings(query: ManagerBookingQuery = {}) {
  const response = await authenticatedFetch(`${API_BASE_URL}/api/manager/bookings${createQueryString(query)}`, {
    credentials: "include",
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(await readApiError(response, "Unable to load booking requests."));
  }

  const payload = await response.json() as Partial<ManagerBookingsResponse>;
  if (!payload.data || !payload.stats || !payload.pagination) {
    throw new Error("The booking requests response was incomplete.");
  }

  return payload as ManagerBookingsResponse;
}

export async function fetchManagerEvents(query: ManagerEventQuery = {}) {
  const response = await authenticatedFetch(`${API_BASE_URL}/api/manager/events${createQueryString(query)}`, {
    credentials: "include",
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(await readApiError(response, "Unable to load manager events."));
  }

  const payload = await response.json() as Partial<ManagerEventsResponse>;
  if (!payload.data || !payload.stats || !payload.pagination) {
    throw new Error("The manager events response was incomplete.");
  }

  return payload as ManagerEventsResponse;
}

export async function fetchManagerPayments(query: ManagerPaymentsQuery = {}) {
  const response = await authenticatedFetch(`${API_BASE_URL}/api/manager/payments${createPaymentQueryString(query)}`, {
    credentials: "include",
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(await readApiError(response, "Unable to load manager payments."));
  }

  const payload = await response.json() as Partial<ManagerPaymentsResponse>;
  if (!payload.data || !payload.awaitingPaymentEvents || !payload.stats || !payload.pagination) {
    throw new Error("The manager payments response was incomplete.");
  }

  return payload as ManagerPaymentsResponse;
}

export async function fetchManagerProfile() {
  const response = await authenticatedFetch(`${API_BASE_URL}/api/manager/profile`, {
    credentials: "include",
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(await readApiError(response, "Unable to load the business profile."));
  }

  const payload = await response.json() as { data?: ManagerBusinessProfile };
  if (!payload.data) throw new Error("The business profile response was incomplete.");
  return payload.data;
}

export async function updateManagerProfile(input: ManagerBusinessProfileInput) {
  const response = await authenticatedFetch(`${API_BASE_URL}/api/manager/profile`, {
    method: "PATCH",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });

  if (!response.ok) {
    throw new Error(await readApiError(response, "Unable to update the business profile."));
  }

  const payload = await response.json() as { data?: ManagerBusinessProfile };
  if (!payload.data) throw new Error("The updated business profile response was incomplete.");
  return payload.data;
}

export async function uploadManagerProfileImage(file: File) {
  const formData = new FormData();
  formData.append("image", file);
  const response = await authenticatedFetch(`${API_BASE_URL}/api/uploads/manager-profile-image`, {
    method: "POST",
    body: formData,
    credentials: "include",
  });

  if (!response.ok) {
    throw new Error(await readApiError(response, "Business image upload failed. Please try again."));
  }

  const payload = await response.json() as { data?: { imageUrl?: string } };
  if (!payload.data?.imageUrl) throw new Error("The business image upload response was incomplete.");
  return payload.data.imageUrl;
}

export async function updateManagerBookingStatus(bookingId: string, bookingStatus: string) {
  const response = await authenticatedFetch(`${API_BASE_URL}/api/manager/bookings/${encodeURIComponent(bookingId)}/status`, {
    method: "PATCH",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ bookingStatus }),
  });

  if (!response.ok) {
    throw new Error(await readApiError(response, "Unable to update this booking request."));
  }
}
