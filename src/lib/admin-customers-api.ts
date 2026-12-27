import { API_BASE_URL, authenticatedFetch, readApiError } from "@/lib/authenticated-api";

export type AdminCustomerRole = "customer" | "manager" | "admin";

export type AdminCustomer = {
  id: string;
  name: string;
  email: string;
  image: string | null;
  phone: string;
  role: AdminCustomerRole;
  roleLabel: string;
  isActive: boolean;
  createdAt: string | null;
};

export type AdminCustomerStats = {
  totalCustomers: number;
  activeCustomers: number;
  recentlyRegisteredCustomers: number;
};

export type AdminCustomersResponse = {
  data: AdminCustomer[];
  stats: AdminCustomerStats;
  pagination: {
    totalCustomers: number;
    currentPage: number;
    totalPages: number;
    limit: number;
  };
};

async function request<T>(path: string, init?: RequestInit) {
  const response = await authenticatedFetch(`${API_BASE_URL}${path}`, {
    ...init,
    credentials: "include",
    cache: "no-store",
    headers: {
      "Content-Type": "application/json",
      ...init?.headers,
    },
  });
  if (!response.ok) throw new Error(await readApiError(response, "Unable to complete the customer request."));
  return await response.json() as T;
}

export async function fetchAdminCustomers(query: { page?: number; limit?: number; search?: string; role?: "all" | AdminCustomerRole } = {}) {
  const params = new URLSearchParams({
    page: String(query.page || 1),
    limit: String(query.limit || 5),
    role: query.role || "all",
  });
  if (query.search?.trim()) params.set("search", query.search.trim());
  return request<AdminCustomersResponse>(`/api/admin/customers?${params.toString()}`);
}

export async function updateAdminCustomerRole(id: string, role: "customer" | "manager") {
  return request<{ message: string; data: AdminCustomer }>(`/api/admin/customers/${encodeURIComponent(id)}/role`, {
    method: "PATCH",
    body: JSON.stringify({ role }),
  });
}
