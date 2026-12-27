"use client";

import { createAuthClient } from "better-auth/client";
import { jwtClient } from "better-auth/client/plugins";
import { API_BASE_URL } from "@/lib/auth-api";

/**
 * The browser-side Better Auth client. The JWT plugin is used only to access
 * Better Auth's supported token/JWKS APIs; session cookies remain the primary
 * Better Auth session mechanism.
 */
export const authClient = createAuthClient({
  baseURL: `${API_BASE_URL}/api/auth`,
  plugins: [jwtClient()],
  fetchOptions: {
    credentials: "include",
  },
});
