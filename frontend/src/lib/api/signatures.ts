import type { ApiResponse, AuditLog, DashboardSummary, SignatureRecord } from "@/types/api";
import { apiFetch, clearApiGetCache } from "./client";

export async function saveSignatureMetadata(input: {
  public_key_id: number;
  document_name: string;
  document_size: number;
  document_sha256: string;
  hash_algorithm: "SHA-256";
  signature_algorithm: "ECDSA";
  curve: "P-256";
  signature_r: string;
  signature_s: string;
  signature_encoding: "IEEE-P1363";
  client_signed_at: string;
}): Promise<SignatureRecord> {
  const res = await apiFetch<ApiResponse<SignatureRecord>>("/api/v1/signatures", {
    method: "POST",
    body: JSON.stringify(input),
  });
  clearApiGetCache("/api/v1/dashboard/summary");
  clearApiGetCache("/api/v1/audit-logs");
  return res.data;
}

export async function listSignatures(limit = 20, offset = 0) {
  return apiFetch<ApiResponse<SignatureRecord[]>>(
    `/api/v1/signatures?limit=${limit}&offset=${offset}`,
    { cacheTtlMs: 10_000 }
  );
}

export async function fetchDashboardSummary(options?: {
  signal?: AbortSignal;
}): Promise<DashboardSummary> {
  const res = await apiFetch<ApiResponse<DashboardSummary>>("/api/v1/dashboard/summary", {
    signal: options?.signal,
    cacheTtlMs: 10_000,
  });
  return res.data;
}

export async function fetchAuditLogs(
  params?: {
    action?: string;
    q?: string;
    limit?: number;
    offset?: number;
  },
  options?: { signal?: AbortSignal }
) {
  const search = new URLSearchParams();
  if (params?.action && params.action !== "ALL") search.set("action", params.action);
  if (params?.q) search.set("q", params.q);
  if (params?.limit) search.set("limit", String(params.limit));
  if (params?.offset) search.set("offset", String(params.offset));
  const qs = search.toString() ? `?${search.toString()}` : "";
  return apiFetch<ApiResponse<AuditLog[]>>(`/api/v1/audit-logs${qs}`, {
    signal: options?.signal,
    cacheTtlMs: 8_000,
  });
}
