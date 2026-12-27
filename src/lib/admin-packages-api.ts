import { API_BASE_URL, authenticatedFetch, readApiError } from "@/lib/authenticated-api";

export type AdminPackageMenuItem = {
  id?: string;
  name: string;
  description: string;
  category: string;
  image?: string;
};

export type AdminPackageInput = {
  name: string;
  description: string;
  additionalInfo?: string;
  image: string;
  categoryId: string;
  pricePerPerson: number;
  minGuests: number;
  menuItems: Array<{ name: string; description: string; category: string; image?: string }>;
  isActive: boolean;
};

export type AdminPackage = {
  id: string;
  name: string;
  description: string;
  additionalInfo: string;
  image: string;
  categoryId: string;
  category: string;
  manager: {
    id: string;
    name: string;
    email: string;
    businessName: string;
    image: string | null;
  };
  pricePerPerson: number;
  minGuests: number | null;
  menuItemCount: number;
  menuItems: AdminPackageMenuItem[];
  isActive: boolean;
  createdAt: string | null;
  updatedAt: string | null;
};

export type AdminPackageFilterOption = {
  id: string;
  name: string;
  businessName?: string;
};

export type AdminPackagesResponse = {
  data: AdminPackage[];
  stats: {
    totalPackages: number;
    activePackages: number;
    inactivePackages: number;
  };
  filters: {
    categories: AdminPackageFilterOption[];
    managers: AdminPackageFilterOption[];
  };
  pagination: {
    totalPackages: number;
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
  if (!response.ok) throw new Error(await readApiError(response, "Unable to complete the package request."));
  return await response.json() as T;
}

export type AdminPackageQuery = {
  page?: number;
  limit?: number;
  search?: string;
  category?: string;
  manager?: string;
  visibility?: "all" | "active" | "inactive";
  sort?: "default" | "priceAsc" | "priceDesc";
};

export async function fetchAdminPackages(query: AdminPackageQuery = {}) {
  const params = new URLSearchParams({
    page: String(query.page || 1),
    limit: String(query.limit || 5),
    category: query.category || "all",
    manager: query.manager || "all",
    visibility: query.visibility || "all",
    sort: query.sort || "default",
  });
  if (query.search?.trim()) params.set("search", query.search.trim());
  return request<AdminPackagesResponse>(`/api/admin/packages?${params.toString()}`);
}

export async function updateAdminPackageVisibility(id: string, isActive: boolean) {
  return request<{ message: string }>(`/api/admin/packages/${encodeURIComponent(id)}/visibility`, {
    method: "PATCH",
    body: JSON.stringify({ isActive }),
  });
}

export async function updateAdminPackage(id: string, input: AdminPackageInput) {
  return request<{ message: string; data?: AdminPackage }>(`/api/admin/packages/${encodeURIComponent(id)}`, {
    method: "PATCH",
    body: JSON.stringify(input),
  });
}

export async function deleteAdminPackage(id: string) {
  return request<{ message: string }>(`/api/admin/packages/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
}
