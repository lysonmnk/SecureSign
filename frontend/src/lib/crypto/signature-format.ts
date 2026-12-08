import type { PublicECJwk } from "@/types/crypto";
import type { DetachedSignatureFile } from "@/types/signature";
import { base64ToBytes, bytesToBase64, bytesToHex } from "./encoding";

export interface SplitSignatureComponents {
  rBytes: Uint8Array;
  sBytes: Uint8Array;
  rBase64: string;
  sBase64: string;
  rHex: string;
  sHex: string;
  fullBase64: string;
  fullHex: string;
}

export function splitIeeeP1363Signature(rawSignature: Uint8Array): SplitSignatureComponents {
  if (rawSignature.byteLength !== 64) {
    throw new Error(
      `Expected 64-byte IEEE-P1363 ECDSA P-256 signature, received ${rawSignature.byteLength} bytes.`
    );
  }
  const rBytes = rawSignature.slice(0, 32);
  const sBytes = rawSignature.slice(32, 64);

  return {
    rBytes,
    sBytes,
    rBase64: bytesToBase64(rBytes),
    sBase64: bytesToBase64(sBytes),
    rHex: bytesToHex(rBytes),
    sHex: bytesToHex(sBytes),
    fullBase64: bytesToBase64(rawSignature),
    fullHex: bytesToHex(rawSignature),
  };
}

export function reconstructIeeeP1363Signature(rBase64: string, sBase64: string): Uint8Array {
  const rBytes = base64ToBytes(rBase64);
  const sBytes = base64ToBytes(sBase64);
  if (rBytes.byteLength !== 32 || sBytes.byteLength !== 32) {
    throw new Error(
      `Invalid ECDSA P-256 signature component lengths (r=${rBytes.byteLength}B, s=${sBytes.byteLength}B; expected 32B each).`
    );
  }
  const combined = new Uint8Array(64);
  combined.set(rBytes, 0);
  combined.set(sBytes, 32);
  return combined;
}

export function buildDetachedSignatureFile(params: {
  fileName: string;
  mediaType: string;
  sizeBytes: number;
  documentSha256Hex: string;
  rawSignature: Uint8Array;
  signerDisplayName: string;
  signerEmail: string;
  publicKeyFingerprint: string;
  publicKey: PublicECJwk;
  signedAtIso?: string;
}): DetachedSignatureFile {
  const parts = splitIeeeP1363Signature(params.rawSignature);
  return {
    format: "securesign-signature",
    version: 1,
    document: {
      file_name: params.fileName,
      media_type: params.mediaType || "application/octet-stream",
      size_bytes: params.sizeBytes,
      hash_algorithm: "SHA-256",
      sha256: params.documentSha256Hex,
    },
    signature: {
      algorithm: "ECDSA",
      curve: "P-256",
      hash: "SHA-256",
      encoding: "IEEE-P1363",
      r_base64: parts.rBase64,
      s_base64: parts.sBase64,
      value_base64: parts.fullBase64,
    },
    signer: {
      display_name: params.signerDisplayName,
      email: params.signerEmail,
      public_key_fingerprint: params.publicKeyFingerprint,
    },
    public_key: {
      kty: "EC",
      crv: "P-256",
      x: params.publicKey.x,
      y: params.publicKey.y,
    },
    metadata: {
      signed_at: params.signedAtIso ?? new Date().toISOString(),
      application: "SecureSign",
    },
  };
}

export function parseDetachedSignatureJson(rawJson: string): DetachedSignatureFile {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    throw new Error("Signature file is not valid JSON.");
  }
  if (!parsed || typeof parsed !== "object") {
    throw new Error("Signature JSON root must be an object.");
  }
  const obj = parsed as Record<string, unknown>;
  if (obj.format !== "securesign-signature" || obj.version !== 1) {
    throw new Error("Unsupported signature format. Expected securesign-signature v1.");
  }

  const doc = obj.document as Record<string, unknown> | undefined;
  const sig = obj.signature as Record<string, unknown> | undefined;
  const signer = obj.signer as Record<string, unknown> | undefined;
  const pk = obj.public_key as Record<string, unknown> | undefined;
  const meta = obj.metadata as Record<string, unknown> | undefined;

  if (
    !doc ||
    typeof doc.file_name !== "string" ||
    typeof doc.sha256 !== "string" ||
    !/^[0-9a-fA-F]{64}$/.test(doc.sha256)
  ) {
    throw new Error("Signature file has missing or invalid document hash metadata.");
  }
  if (
    !sig ||
    sig.algorithm !== "ECDSA" ||
    sig.curve !== "P-256" ||
    sig.hash !== "SHA-256" ||
    sig.encoding !== "IEEE-P1363" ||
    typeof sig.r_base64 !== "string" ||
    typeof sig.s_base64 !== "string" ||
    typeof sig.value_base64 !== "string"
  ) {
    throw new Error("Signature file has unsupported algorithm, curve, or encoding.");
  }
  if (
    !pk ||
    pk.kty !== "EC" ||
    pk.crv !== "P-256" ||
    typeof pk.x !== "string" ||
    typeof pk.y !== "string"
  ) {
    throw new Error("Signature file contains an invalid EC P-256 public key block.");
  }
  if ("d" in pk) {
    throw new Error("Security violation: signature file must never include a private key ('d').");
  }

  // Validate signature lengths and r||s consistency
  const reconstructed = reconstructIeeeP1363Signature(sig.r_base64, sig.s_base64);
  const full = base64ToBytes(sig.value_base64);
  if (full.byteLength !== 64 || bytesToBase64(reconstructed) !== bytesToBase64(full)) {
    throw new Error("Corrupted signature file: r/s components do not match value_base64.");
  }

  return {
    format: "securesign-signature",
    version: 1,
    document: {
      file_name: doc.file_name,
      media_type: typeof doc.media_type === "string" ? doc.media_type : "application/octet-stream",
      size_bytes: typeof doc.size_bytes === "number" ? doc.size_bytes : 0,
      hash_algorithm: "SHA-256",
      sha256: doc.sha256.toLowerCase(),
    },
    signature: {
      algorithm: "ECDSA",
      curve: "P-256",
      hash: "SHA-256",
      encoding: "IEEE-P1363",
      r_base64: sig.r_base64,
      s_base64: sig.s_base64,
      value_base64: sig.value_base64,
    },
    signer: {
      display_name: typeof signer?.display_name === "string" ? signer.display_name : "Unknown",
      email: typeof signer?.email === "string" ? signer.email : "",
      public_key_fingerprint:
        typeof signer?.public_key_fingerprint === "string" ? signer.public_key_fingerprint : "",
    },
    public_key: {
      kty: "EC",
      crv: "P-256",
      x: pk.x,
      y: pk.y,
    },
    metadata: {
      signed_at: typeof meta?.signed_at === "string" ? meta.signed_at : "",
      application: "SecureSign",
    },
  };
}
