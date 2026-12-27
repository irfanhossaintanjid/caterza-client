import { API_BASE_URL, authenticatedFetch, readApiError } from "@/lib/authenticated-api";

export type AdminCategory = {
  id: string;
  name: string;
  slug: string;
  description: string;
  image: string;
  packageCount: number;
  isActive: boolean;
  createdAt: string | null;
  updatedAt: string | null;
};

export type AdminCategoriesResponse = {
  data: AdminCategory[];
  stats: {
    totalCategories: number;
    activeCategories: number;
    inactiveCategories: number;
  };
  pagination: {
    totalCategories: number;
    currentPage: number;
    totalPages: number;
    limit: number;
  };
};

export type AdminCategoryInput = {
  name: string;
  description: string;
  image: string;
  isActive: boolean;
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
  if (!response.ok) throw new Error(await readApiError(response, "Unable to complete the category request."));
  return await response.json() as T;
}

export async function fetchAdminCategories(query: { page?: number; limit?: number; search?: string; status?: "all" | "active" | "inactive" } = {}) {
  const params = new URLSearchParams({
    page: String(query.page || 1),
    limit: String(query.limit || 10),
    status: query.status || "all",
  });
  if (query.search?.trim()) params.set("search", query.search.trim());
  return request<AdminCategoriesResponse>(`/api/admin/categories?${params.toString()}`);
}

export async function createAdminCategory(input: AdminCategoryInput) {
  return request<{ message: string; data: AdminCategory }>("/api/admin/categories", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export async function updateAdminCategory(id: string, input: AdminCategoryInput) {
  return request<{ message: string; data: AdminCategory }>(`/api/admin/categories/${encodeURIComponent(id)}`, {
    method: "PATCH",
    body: JSON.stringify(input),
  });
}

export async function deleteAdminCategory(id: string) {
  return request<{ message: string }>(`/api/admin/categories/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
}
