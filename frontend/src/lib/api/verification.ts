import type { ApiResponse, VerificationRecord } from "@/types/api";
import type { VerificationStatus } from "@/types/signature";
import { apiFetch, clearApiGetCache } from "./client";

export async function saveVerificationReport(input: {
  public_key_id: number | null;
  signature_record_id?: number | null;
  document_name: string;
  expected_sha256: string;
  actual_sha256: string;
  result: VerificationStatus;
  failure_code: string;
}): Promise<VerificationRecord> {
  const res = await apiFetch<ApiResponse<VerificationRecord>>("/api/v1/verifications", {
    method: "POST",
    body: JSON.stringify(input),
  });
  clearApiGetCache("/api/v1/dashboard/summary");
  clearApiGetCache("/api/v1/audit-logs");
  return res.data;
}

export async function listVerifications(limit = 20, offset = 0) {
  return apiFetch<ApiResponse<VerificationRecord[]>>(
    `/api/v1/verifications?limit=${limit}&offset=${offset}`,
    { cacheTtlMs: 10_000 }
  );
}
