import { API_BASE_URL, authenticatedFetch, readApiError } from "@/lib/authenticated-api";

export type CustomerProfile = {
  id: string;
  name: string;
  email: string;
  image: string | null;
  role: string;
  phone: string;
  area: string;
  bio: string;
};

type ProfileResponse = {
  data?: CustomerProfile;
  message?: string;
};

export async function fetchCustomerProfile() {
  const response = await authenticatedFetch(`${API_BASE_URL}/api/customer/profile`, {
    credentials: "include",
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(await readApiError(response, "Unable to load your profile."));
  }

  const payload = await response.json() as ProfileResponse;
  if (!payload.data) {
    throw new Error("The profile response was incomplete.");
  }

  return payload.data;
}

export async function updateCustomerProfile(profile: Pick<CustomerProfile, "name" | "phone" | "area" | "bio" | "image">) {
  const response = await authenticatedFetch(`${API_BASE_URL}/api/customer/profile`, {
    method: "PATCH",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(profile),
  });

  if (!response.ok) {
    throw new Error(await readApiError(response, "Unable to update your profile."));
  }

  const payload = await response.json() as ProfileResponse;
  if (!payload.data) {
    throw new Error("The profile update response was incomplete.");
  }

  return payload.data;
}
