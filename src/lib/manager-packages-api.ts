import { API_BASE_URL, authenticatedFetch, readApiError } from "@/lib/authenticated-api";
import type { CatalogCategory, CatalogMenuItem } from "@/lib/catalog-api";

export type ManagerPackage = {
  _id: string;
  categoryId: string;
  category: string;
  name: string;
  description: string;
  additionalInfo?: string;
  image: string;
  pricePerPerson: number;
  minGuests: number | null;
  menuItems: CatalogMenuItem[];
  isActive: boolean;
  createdAt: string | null;
  updatedAt: string | null;
};

export type ManagerPackageFilters = {
  page?: number;
  limit?: number;
  search?: string;
  category?: string;
  availability?: "all" | "active" | "inactive";
  sort?: "default" | "priceAsc" | "priceDesc";
};

export type ManagerPackageInput = {
  name: string;
  description: string;
  additionalInfo?: string;
  image: string;
  categoryId: string;
  pricePerPerson: number;
  minGuests: number;
  menuItems: Array<{ name: string; description: string; category: string; image?: string }>;
  isActive?: boolean;
};

export type ManagerPackagePagination = {
  totalPackages: number;
  currentPage: number;
  totalPages: number;
  limit: number;
};

function createQueryString(filters: ManagerPackageFilters) {
  const params = new URLSearchParams();

  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== "") params.set(key, String(value));
  });

  const query = params.toString();
  return query ? `?${query}` : "";
}

async function requestJson<T>(path: string, init?: RequestInit) {
  const response = await authenticatedFetch(`${API_BASE_URL}${path}`, {
    ...init,
    credentials: "include",
    headers: { "Content-Type": "application/json", ...(init?.headers || {}) },
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(await readApiError(response, "Unable to complete the package request."));
  }

  return response.json() as Promise<T>;
}

export async function fetchManagerPackages(filters: ManagerPackageFilters = {}) {
  const payload = await requestJson<{
    data?: ManagerPackage[];
    pagination?: ManagerPackagePagination;
    totalPackages?: number;
    currentPage?: number;
    totalPages?: number;
    limit?: number;
  }>(`/api/manager/packages${createQueryString(filters)}`);
  const packages = payload.data ?? [];

  return {
    packages,
    pagination: payload.pagination ?? {
      totalPackages: payload.totalPackages ?? packages.length,
      currentPage: payload.currentPage ?? filters.page ?? 1,
      totalPages: payload.totalPages ?? (packages.length ? 1 : 0),
      limit: payload.limit ?? filters.limit ?? 12,
    },
  };
}

export async function fetchManagerCategories() {
  const payload = await requestJson<{ data?: CatalogCategory[] }>("/api/categories");
  return payload.data ?? [];
}

export async function createManagerPackage(input: ManagerPackageInput) {
  const payload = await requestJson<{ data?: ManagerPackage }>("/api/manager/packages", {
    method: "POST",
    body: JSON.stringify(input),
  });

  if (!payload.data) throw new Error("The created package response was incomplete.");
  return payload.data;
}

export async function updateManagerPackage(id: string, input: ManagerPackageInput) {
  const payload = await requestJson<{ data?: ManagerPackage }>(`/api/manager/packages/${encodeURIComponent(id)}`, {
    method: "PATCH",
    body: JSON.stringify(input),
  });

  if (!payload.data) throw new Error("The updated package response was incomplete.");
  return payload.data;
}

export async function updateManagerPackageStatus(id: string, isActive: boolean) {
  return requestJson<{ message?: string }>(`/api/manager/packages/${encodeURIComponent(id)}/status`, {
    method: "PATCH",
    body: JSON.stringify({ isActive }),
  });
}

export async function deleteManagerPackage(id: string) {
  return requestJson<{ message?: string }>(`/api/manager/packages/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
}

export async function uploadManagerPackageImage(file: File) {
  const formData = new FormData();
  formData.append("image", file);
  const response = await authenticatedFetch(`${API_BASE_URL}/api/uploads/package-image`, {
    method: "POST",
    body: formData,
    credentials: "include",
  });

  if (!response.ok) {
    throw new Error(await readApiError(response, "Package image upload failed. Please try again."));
  }

  const payload = await response.json() as { data?: { imageUrl?: string } };
  if (!payload.data?.imageUrl) throw new Error("The package image upload response was incomplete.");
  return payload.data.imageUrl;
}
