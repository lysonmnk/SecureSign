import type { ApiResponse, AuthPayload, User, UserSession } from "@/types/api";
import { apiFetch, clearApiGetCache, setInMemorySessionToken } from "./client";

export async function registerAccount(input: {
  full_name: string;
  email: string;
  password: string;
}): Promise<AuthPayload> {
  const res = await apiFetch<ApiResponse<AuthPayload>>("/api/v1/auth/register", {
    method: "POST",
    body: JSON.stringify(input),
  });
  setInMemorySessionToken(res.data.session_token);
  clearApiGetCache();
  return res.data;
}

export async function loginAccount(input: {
  email: string;
  password: string;
}): Promise<AuthPayload> {
  const res = await apiFetch<ApiResponse<AuthPayload>>("/api/v1/auth/login", {
    method: "POST",
    body: JSON.stringify(input),
  });
  setInMemorySessionToken(res.data.session_token);
  clearApiGetCache();
  return res.data;
}

export async function logoutAccount(): Promise<void> {
  try {
    await apiFetch<ApiResponse<{ logged_out: boolean }>>("/api/v1/auth/logout", {
      method: "POST",
    });
  } finally {
    setInMemorySessionToken(null);
    clearApiGetCache();
  }
}

export async function fetchCurrentUser(): Promise<{
  user: User;
  current_session_id: number;
}> {
  const res = await apiFetch<ApiResponse<{ user: User; current_session_id: number }>>(
    "/api/v1/auth/me"
  );
  return res.data;
}

export async function updateUserProfile(full_name: string): Promise<User> {
  const res = await apiFetch<ApiResponse<User>>("/api/v1/auth/profile", {
    method: "PATCH",
    body: JSON.stringify({ full_name }),
  });
  clearApiGetCache("/api/v1/public-keys");
  return res.data;
}

export async function fetchActiveSessions(): Promise<{
  sessions: UserSession[];
  current_session_id: number;
}> {
  const res = await apiFetch<
    ApiResponse<{ sessions: UserSession[]; current_session_id: number }>
  >("/api/v1/auth/sessions");
  return res.data;
}

export async function revokeUserSession(sessionId: number): Promise<void> {
  await apiFetch<ApiResponse<{ revoked: boolean }>>(
    `/api/v1/auth/sessions/${sessionId}/revoke`,
    { method: "POST" }
  );
}
