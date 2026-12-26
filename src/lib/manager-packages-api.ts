import { API_BASE_URL, readApiError } from "@/lib/auth-api";
import type { CatalogCategory, CatalogMenuItem } from "@/lib/catalog-api";

export type ManagerPackage = {
  _id: string;
  categoryId: string;
  category: string;
  name: string;
  description: string;
  image: string;
  pricePerPerson: number;
  minGuests: number | null;
  menuItems: CatalogMenuItem[];
  isActive: boolean;
  createdAt: string | null;
  updatedAt: string | null;
};

export type ManagerPackagesQuery = {
  page?: number;
  limit?: number;
  search?: string;
  category?: string;
  availability?: "all" | "active" | "inactive";
  sort?: "default" | "priceAsc" | "priceDesc";
};

export type ManagerPackagesResult = {
  packages: ManagerPackage[];
  categories: CatalogCategory[];
  pagination: {
    totalPackages: number;
    currentPage: number;
    totalPages: number;
    limit: number;
  };
};

function queryString(query: ManagerPackagesQuery) {
  const params = new URLSearchParams();
  Object.entries(query).forEach(([key, value]) => {
    if (value !== undefined && value !== "") params.set(key, String(value));
  });
  const value = params.toString();
  return value ? `?${value}` : "";
}

async function request<T>(path: string, init?: RequestInit) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    credentials: "include",
    cache: "no-store",
    headers: { "Content-Type": "application/json", ...init?.headers },
  });

  if (!response.ok) throw new Error(await readApiError(response, "Unable to complete the package request."));
  return response.json() as Promise<T>;
}

export async function fetchManagerPackages(query: ManagerPackagesQuery = {}): Promise<ManagerPackagesResult> {
  const payload = await request<{
    data?: ManagerPackage[];
    pagination?: ManagerPackagesResult["pagination"];
    totalPackages?: number;
    currentPage?: number;
    totalPages?: number;
    limit?: number;
  }>(`/api/manager/packages${queryString(query)}`);

  const packages = payload.data ?? [];
  const pagination = payload.pagination ?? {
    totalPackages: payload.totalPackages ?? packages.length,
    currentPage: payload.currentPage ?? query.page ?? 1,
    totalPages: payload.totalPages ?? (packages.length ? 1 : 0),
    limit: payload.limit ?? query.limit ?? packages.length,
  };

  return { packages, pagination, categories: [] };
}

export async function fetchManagerCategories() {
  const payload = await request<{ data?: CatalogCategory[] }>("/api/categories");
  return payload.data ?? [];
}

export type ManagerPackageInput = {
  name: string;
  description: string;
  image: string;
  categoryId: string;
  pricePerPerson: number;
  minGuests: number;
  menuItems: Array<{ name: string; description?: string; category?: string }>;
};

export async function createManagerPackage(input: ManagerPackageInput) {
  const payload = await request<{ data?: ManagerPackage }>("/api/manager/packages", { method: "POST", body: JSON.stringify(input) });
  if (!payload.data) throw new Error("The created package response was incomplete.");
  return payload.data;
}

export async function updateManagerPackage(id: string, input: ManagerPackageInput) {
  const payload = await request<{ data?: ManagerPackage }>(`/api/manager/packages/${encodeURIComponent(id)}`, { method: "PATCH", body: JSON.stringify(input) });
  if (!payload.data) throw new Error("The updated package response was incomplete.");
  return payload.data;
}

export async function setManagerPackageActive(id: string, isActive: boolean) {
  await request(`/api/manager/packages/${encodeURIComponent(id)}/status`, { method: "PATCH", body: JSON.stringify({ isActive }) });
}
