"use client";

import { useCallback, useEffect, useState } from "react";
import { API_BASE_URL, readApiError } from "@/lib/auth-api";
import { clearAuthenticatedToken } from "@/lib/authenticated-api";
import { getUserFacingError, showError, showSuccess } from "@/lib/notifications/toast";

export type AuthUser = {
  id: string;
  name?: string | null;
  email?: string | null;
  image?: string | null;
  role?: string | null;
};

type SessionPayload = {
  user?: AuthUser | null;
} | null;

async function fetchCurrentUser() {
  const response = await fetch(`${API_BASE_URL}/api/auth/get-session`, {
    credentials: "include",
    cache: "no-store",
  });

  if (!response.ok) {
    return null;
  }

  const payload = await response.json().catch(() => null) as SessionPayload;
  return payload?.user ?? null;
}

export function useAuthSession() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const currentUser = await fetchCurrentUser();
      setUser(currentUser);
      if (!currentUser) clearAuthenticatedToken();
      return currentUser;
    } catch {
      setUser(null);
      clearAuthenticatedToken();
      return null;
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    fetchCurrentUser()
      .then((currentUser) => {
        if (active) {
          setUser(currentUser);
          if (!currentUser) clearAuthenticatedToken();
          setIsLoading(false);
        }
      })
      .catch(() => {
        if (active) {
          setUser(null);
          clearAuthenticatedToken();
          setIsLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const signOut = useCallback(async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/sign-out`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: "{}",
      });

      if (!response.ok) {
        throw new Error(await readApiError(response, "Unable to sign out. Please try again."));
      }

      clearAuthenticatedToken();
      setUser(null);
      showSuccess("Signed out successfully.");
    } catch (signOutError) {
      const message = getUserFacingError(signOutError, "Unable to sign out. Please try again.");
      showError(message);
      throw signOutError;
    }
  }, []);

  return { user, isLoading, refresh, signOut };
}
