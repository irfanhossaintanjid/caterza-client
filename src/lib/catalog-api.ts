export type CatalogMenuItem = {
  _id?: string;
  name: string;
  description?: string;
  category?: string;
  image?: string;
};

export type PublicPackageManager = {
  id: string | null;
  name: string;
  businessName: string;
  businessCategory: string;
  businessDescription: string;
  businessAddress: string;
  businessImage: string | null;
  image: string | null;
  contactPhone: string | null;
  contactEmail: string | null;
};

export type PublicPackageReview = {
  _id: string;
  packageId: string | null;
  packageName: string;
  packageImage: string;
  packageCategory: string;
  customerName: string;
  rating: number;
  comment: string;
  createdAt: string | null;
};

export type CatalogPackage = {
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
  manager?: PublicPackageManager | null;
  reviews?: PublicPackageReview[];
  reviewSummary?: {
    count: number;
    averageRating: number;
  };
};

export type CatalogCategory = {
  _id: string;
  name: string;
  description: string;
  image: string;
};

export type CatalogQuery = {
  page?: number;
  limit?: number;
  search?: string;
  category?: string;
  guestRange?: string;
  priceRange?: string;
  minPrice?: string;
  maxPrice?: string;
  sort?: string;
};

export type CatalogPagination = {
  totalPackages: number;
  currentPage: number;
  totalPages: number;
  limit: number;
};

const apiUrl = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000").replace(/\/$/, "");

function createQueryString(query: CatalogQuery) {
  const params = new URLSearchParams();

  Object.entries(query).forEach(([key, value]) => {
    if (value !== undefined && value !== "") params.set(key, String(value));
  });

  const queryString = params.toString();
  return queryString ? `?${queryString}` : "";
}

async function getJson<T>(path: string) {
  const response = await fetch(`${apiUrl}${path}`, { cache: "no-store" });

  if (!response.ok) {
    throw new Error(`Unable to load data from the Caterza API (${response.status}).`);
  }

  return (await response.json()) as T;
}

type PackagesPayload = {
  data?: CatalogPackage[];
  totalPackages?: number;
  currentPage?: number;
  totalPages?: number;
  limit?: number;
  pagination?: CatalogPagination;
};

export async function fetchPackages(query: CatalogQuery = {}) {
  const payload = await getJson<PackagesPayload>(`/api/packages${createQueryString(query)}`);
  const packages = payload.data ?? [];
  const pagination = payload.pagination ?? {
    totalPackages: payload.totalPackages ?? packages.length,
    currentPage: payload.currentPage ?? query.page ?? 1,
    totalPages: payload.totalPages ?? (packages.length > 0 ? 1 : 0),
    limit: payload.limit ?? query.limit ?? packages.length,
  };

  return { packages, pagination };
}

export async function fetchCategories() {
  const payload = await getJson<{ data?: CatalogCategory[] }>("/api/categories");
  return payload.data ?? [];
}

export async function fetchCatalog(query: CatalogQuery = {}) {
  const [packageResult, categories] = await Promise.all([fetchPackages(query), fetchCategories()]);
  return { packages: packageResult.packages, categories, pagination: packageResult.pagination };
}

export async function fetchPackageById(id: string) {
  const payload = await getJson<{ data?: CatalogPackage }>(`/api/packages/${encodeURIComponent(id)}`);

  if (!payload.data) throw new Error("Package not found.");
  return payload.data;
}

export async function fetchFeaturedReviews(limit = 6) {
  try {
    const payload = await getJson<{ data?: PublicPackageReview[] }>(`/api/reviews/featured?limit=${encodeURIComponent(String(limit))}`);
    return payload.data ?? [];
  } catch {
    return [];
  }
}
