import type { PublicECJwk } from "./crypto";

export interface DetachedSignatureFile {
  format: "securesign-signature";
  version: 1;
  document: {
    file_name: string;
    media_type: string;
    size_bytes: number;
    hash_algorithm: "SHA-256";
    sha256: string;
  };
  signature: {
    algorithm: "ECDSA";
    curve: "P-256";
    hash: "SHA-256";
    encoding: "IEEE-P1363";
    r_base64: string;
    s_base64: string;
    value_base64: string;
  };
  signer: {
    display_name: string;
    email: string;
    public_key_fingerprint: string;
  };
  public_key: PublicECJwk;
  metadata: {
    signed_at: string;
    application: "SecureSign";
  };
}

export type VerificationStatus = "VALID" | "INVALID" | "INDETERMINATE";
export type PublicKeyTrustStatus = "ACTIVE" | "REVOKED" | "UNREGISTERED";

export interface VerificationReport {
  status: VerificationStatus;
  mathematicalValid: boolean;
  hashMatches: boolean;
  selectedKeyMatchesSignatureKey: boolean;
  publicKeyTrustStatus: PublicKeyTrustStatus;
  failureCode: string;
  reasons: string[];
  documentName: string;
  actualSha256: string;
  actualSha256Base64: string;
  expectedSha256: string;
  selectedFingerprint: string;
  signatureFingerprint: string;
  claimedSignerName: string;
  claimedSignerEmail: string;
  claimedSignedAt: string;
  signatureFile?: DetachedSignatureFile;
}
