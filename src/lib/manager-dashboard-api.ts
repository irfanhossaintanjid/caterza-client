import { API_BASE_URL, readApiError } from "@/lib/auth-api";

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
  const response = await fetch(`${API_BASE_URL}/api/manager/dashboard`, {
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
