import { API_BASE_URL, authenticatedFetch, readApiError } from "@/lib/authenticated-api";

export type AdminStatusDistribution = {
  status: "pending" | "confirmed" | "rejected" | "completed" | "cancelled";
  count: number;
};

export type AdminMonthlyRevenue = {
  key: string;
  month: string;
  amount: number;
};

export type AdminPopularPackage = {
  name: string;
  category: string;
  count: number;
};

export type AdminRecentActivity = {
  _id: string;
  bookingNumber: string;
  customerName: string;
  managerName: string;
  packageName: string;
  eventDate: string | null;
  bookingStatus: string;
  paymentStatus: string;
};

export type AdminDashboardData = {
  user: {
    name: string;
    email: string;
    image: string | null;
    role: "admin";
  };
  stats: {
    registeredCustomers: number;
    cateringManagers: number;
    cateringPackages: number;
    totalBookings: number;
    completedEvents: number;
    totalRevenueReceived: number;
  };
  bookingStatusDistribution: AdminStatusDistribution[];
  monthlyRevenue: AdminMonthlyRevenue[];
  popularPackages: AdminPopularPackage[];
  recentActivity: AdminRecentActivity[];
};

export async function fetchAdminDashboard() {
  const response = await authenticatedFetch(`${API_BASE_URL}/api/admin/dashboard`, {
    credentials: "include",
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(await readApiError(response, "Unable to load the admin dashboard."));
  }

  const payload = await response.json() as { data?: AdminDashboardData };
  if (!payload.data) throw new Error("The admin dashboard response was incomplete.");
  return payload.data;
}
