import { API_BASE_URL, authenticatedFetch, readApiError } from "@/lib/authenticated-api";

export type AdminManager = {
  id: string;
  name: string;
  email: string;
  image: string | null;
  phone: string;
  businessName: string;
  businessAddress: string;
  status: "active" | "inactive";
  isActive: boolean;
  createdAt: string | null;
};

export type AdminManagerStats = {
  totalManagers: number;
  activeManagers: number;
  inactiveManagers: number;
};

export type AdminManagersResponse = {
  data: AdminManager[];
  stats: AdminManagerStats;
  pagination: {
    totalManagers: number;
    currentPage: number;
    totalPages: number;
    limit: number;
  };
};

export type AdminManagerQuery = {
  page?: number;
  limit?: number;
  search?: string;
  status?: "all" | "active" | "inactive";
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

  if (!response.ok) throw new Error(await readApiError(response, "Unable to complete the manager request."));
  return await response.json() as T;
}

export async function fetchAdminManagers(query: AdminManagerQuery = {}) {
  const params = new URLSearchParams({
    page: String(query.page || 1),
    limit: String(query.limit || 5),
    status: query.status || "all",
  });
  if (query.search?.trim()) params.set("search", query.search.trim());

  return request<AdminManagersResponse>(`/api/admin/managers?${params.toString()}`);
}

export async function authorizeAdminManager(input: { email: string; businessName: string; contactPhone: string; businessAddress: string }) {
  return request<{ message: string; data: AdminManager }>("/api/admin/managers", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export async function updateAdminManagerStatus(id: string, isActive: boolean) {
  return request<{ message: string; data: AdminManager }>(`/api/admin/managers/${encodeURIComponent(id)}/status`, {
    method: "PATCH",
    body: JSON.stringify({ isActive }),
  });
}
