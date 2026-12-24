import { API_BASE_URL, readApiError } from "@/lib/auth-api";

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

export async function fetchCustomerDashboard() {
  const response = await fetch(`${API_BASE_URL}/api/customer/dashboard`, {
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
