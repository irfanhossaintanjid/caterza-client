import { API_BASE_URL, authenticatedFetch, readApiError } from "@/lib/authenticated-api";

export type CustomerDashboardBooking = {
  _id: string;
  bookingNumber: string;
  packageName: string;
  eventDate: string | null;
  guestCount: number | null;
  totalAmount: number;
  bookingStatus: string;
  paymentStatus: string;
};

export type CustomerDashboardData = {
  user: {
    name: string;
    email: string;
    image: string | null;
    role: string;
  };
  stats: {
    totalBookings: number;
    pendingRequests: number;
    confirmedBookings: number;
    completedEvents: number;
    totalAmountPaid: number;
  };
  recentBookings: CustomerDashboardBooking[];
};

export type CustomerNotification = {
  _id: string;
  type: string;
  title: string;
  message: string;
  bookingId: string | null;
  bookingNumber: string | null;
  packageName: string | null;
  link: string | null;
  isRead: boolean;
  createdAt: string | null;
  readAt: string | null;
};

export type CustomerNotificationsResult = {
  notifications: CustomerNotification[];
  unreadCount: number;
};

export async function fetchCustomerDashboard() {
  const response = await authenticatedFetch(`${API_BASE_URL}/api/customer/dashboard`, {
    credentials: "include",
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(await readApiError(response, "Unable to load your customer dashboard."));
  }

  const payload = await response.json() as { data?: CustomerDashboardData };
  if (!payload.data) {
    throw new Error("The dashboard response was incomplete.");
  }

  return payload.data;
}

export async function fetchCustomerNotifications(limit = 10): Promise<CustomerNotificationsResult> {
  const response = await authenticatedFetch(`${API_BASE_URL}/api/customer/notifications?limit=${encodeURIComponent(String(limit))}`, {
    credentials: "include",
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(await readApiError(response, "Unable to load your notifications."));
  }

  const payload = await response.json() as { data?: CustomerNotification[]; unreadCount?: number };
  return {
    notifications: payload.data ?? [],
    unreadCount: payload.unreadCount ?? 0,
  };
}

export async function markCustomerNotificationRead(id: string) {
  const response = await authenticatedFetch(`${API_BASE_URL}/api/customer/notifications/${encodeURIComponent(id)}/read`, {
    method: "PATCH",
    credentials: "include",
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(await readApiError(response, "Unable to update this notification."));
  }

  return await response.json() as { message?: string; data?: CustomerNotification };
}

export async function markAllCustomerNotificationsRead() {
  const response = await authenticatedFetch(`${API_BASE_URL}/api/customer/notifications/read-all`, {
    method: "PATCH",
    credentials: "include",
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(await readApiError(response, "Unable to mark notifications as read."));
  }

  return await response.json() as { message?: string; modifiedCount?: number };
}
