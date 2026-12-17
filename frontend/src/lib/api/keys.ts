import type { ApiResponse, PublicKeyRecord } from "@/types/api";
import type { PublicECJwk } from "@/types/crypto";
import { apiFetch, clearApiGetCache } from "./client";

export async function listPublicKeys(
  params?: {
    mine?: boolean;
    status?: "ACTIVE" | "REVOKED";
    q?: string;
  },
  options?: { signal?: AbortSignal; forceRefresh?: boolean }
): Promise<PublicKeyRecord[]> {
  const search = new URLSearchParams();
  if (params?.mine) search.set("mine", "true");
  if (params?.status) search.set("status", params.status);
  if (params?.q) search.set("q", params.q);
  const qs = search.toString() ? `?${search.toString()}` : "";
  const res = await apiFetch<ApiResponse<PublicKeyRecord[]>>(
    `/api/v1/public-keys${qs}`,
    {
      signal: options?.signal,
      cacheTtlMs: options?.forceRefresh ? 0 : 10_000,
    }
  );
  return res.data ?? [];
}

export async function registerPublicKey(input: {
  key_name: string;
  public_jwk: PublicECJwk;
}): Promise<PublicKeyRecord> {
  // Strictly transmit ONLY public JWK fields (kty, crv, x, y)
  const payload = {
    key_name: input.key_name,
    public_jwk: {
      kty: input.public_jwk.kty,
      crv: input.public_jwk.crv,
      x: input.public_jwk.x,
      y: input.public_jwk.y,
    },
  };
  const res = await apiFetch<ApiResponse<PublicKeyRecord>>("/api/v1/public-keys", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  clearApiGetCache("/api/v1/public-keys");
  clearApiGetCache("/api/v1/dashboard/summary");
  clearApiGetCache("/api/v1/audit-logs");
  return res.data;
}

export async function lookupPublicKeyByFingerprint(
  fingerprint: string
): Promise<PublicKeyRecord> {
  const res = await apiFetch<ApiResponse<PublicKeyRecord>>(
    `/api/v1/public-keys/fingerprint/${encodeURIComponent(fingerprint)}`,
    { cacheTtlMs: 10_000 }
  );
  return res.data;
}

export async function revokePublicKey(id: number): Promise<PublicKeyRecord> {
  const res = await apiFetch<ApiResponse<PublicKeyRecord>>(
    `/api/v1/public-keys/${id}/revoke`,
    { method: "POST" }
  );
  clearApiGetCache("/api/v1/public-keys");
  clearApiGetCache("/api/v1/dashboard/summary");
  clearApiGetCache("/api/v1/audit-logs");
  return res.data;
}
