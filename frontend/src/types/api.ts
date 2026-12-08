import type { PublicECJwk } from "./crypto";
import type { VerificationStatus } from "./signature";

export interface ApiError {
  code: string;
  message: string;
}

export interface ApiResponse<T> {
  data: T;
  meta?: {
    total: number;
    limit: number;
    offset: number;
  };
}

export interface User {
  id: number;
  full_name: string;
  email: string;
  account_status: string;
  created_at: string;
  updated_at: string;
}

export interface AuthPayload {
  user: User;
  session_token: string;
}

export interface UserSession {
  id: number;
  user_id: number;
  expires_at: string;
  revoked_at: string | null;
  created_at: string;
}

export interface PublicKeyRecord {
  id: number;
  user_id: number;
  owner?: User;
  key_name: string;
  algorithm: string;
  curve: string;
  public_jwk: PublicECJwk;
  fingerprint_sha256: string;
  status: "ACTIVE" | "REVOKED";
  created_at: string;
  revoked_at: string | null;
}

export interface SignatureRecord {
  id: number;
  signer_user_id: number;
  public_key_id: number;
  public_key?: PublicKeyRecord;
  document_name: string;
  document_size: number;
  document_sha256: string;
  hash_algorithm: string;
  signature_algorithm: string;
  curve: string;
  signature_r: string;
  signature_s: string;
  signature_encoding: string;
  client_signed_at: string;
  created_at: string;
}

export interface VerificationRecord {
  id: number;
  verifier_user_id: number;
  public_key_id: number | null;
  public_key?: PublicKeyRecord;
  signature_record_id: number | null;
  document_name: string;
  expected_sha256: string;
  actual_sha256: string;
  result: VerificationStatus;
  failure_code: string;
  verified_at: string;
}

export interface AuditLog {
  id: number;
  actor_user_id: number | null;
  action: string;
  target_type: string;
  target_id: string;
  details: Record<string, unknown> | null;
  created_at: string;
}

export interface DashboardSummary {
  documents_signed: number;
  successful_verifications: number;
  total_verifications: number;
  active_public_keys: number;
  revoked_public_keys: number;
  total_activities: number;
  recent_activities: AuditLog[];
}
