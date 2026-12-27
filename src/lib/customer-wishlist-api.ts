import { API_BASE_URL, authenticatedFetch, readApiError } from "@/lib/authenticated-api";

export type WishlistPackage = {
  _id: string;
  categoryId: string;
  category: string;
  name: string;
  description: string;
  additionalInfo: string;
  image: string;
  pricePerPerson: number;
  minGuests: number | null;
  menuItems: Array<{
    _id?: string;
    name: string;
    description?: string;
    category?: string;
    image?: string;
  }>;
  isAvailable: boolean;
};

export type WishlistItem = {
  _id: string;
  packageId: string;
  createdAt: string | null;
  package: WishlistPackage | null;
};

export type WishlistResponse = {
  data: WishlistItem[];
  totalItems: number;
  packageIds: string[];
};

export async function fetchWishlist(): Promise<WishlistResponse> {
  const response = await authenticatedFetch(`${API_BASE_URL}/api/customer/wishlist`, {
    credentials: "include",
    cache: "no-store",
  });
  if (!response.ok) {
    throw new Error(await readApiError(response, "Unable to load your wishlist."));
  }
  const payload = await response.json() as Partial<WishlistResponse>;
  if (!Array.isArray(payload.data)) {
    throw new Error("The wishlist response was incomplete.");
  }
  return {
    data: payload.data,
    totalItems: payload.totalItems ?? payload.data.length,
    packageIds: Array.isArray(payload.packageIds) ? payload.packageIds : payload.data.map((item) => item.packageId),
  };
}

export async function addWishlistPackage(packageId: string) {
  const response = await authenticatedFetch(`${API_BASE_URL}/api/customer/wishlist`, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ packageId }),
  });
  if (!response.ok) {
    throw new Error(await readApiError(response, "Unable to add this package to your wishlist."));
  }
  return response.json() as Promise<{ success: boolean; alreadyExists?: boolean; message?: string }>;
}

export async function removeWishlistPackage(packageId: string) {
  const response = await authenticatedFetch(`${API_BASE_URL}/api/customer/wishlist/${encodeURIComponent(packageId)}`, {
    method: "DELETE",
    credentials: "include",
  });
  if (!response.ok) {
    throw new Error(await readApiError(response, "Unable to remove this package from your wishlist."));
  }
  return response.json() as Promise<{ success: boolean; message?: string }>;
}