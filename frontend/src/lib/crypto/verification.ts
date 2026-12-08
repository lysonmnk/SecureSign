import type { PublicECJwk } from "@/types/crypto";
import type { PublicKeyTrustStatus, VerificationReport } from "@/types/signature";
import { getWebCrypto, toArrayBuffer } from "./encoding";
import { computePublicKeyFingerprint } from "./fingerprint";
import { hashDocumentBytes } from "./hash";
import { importPublicJwk } from "./key-import-export";
import { parseDetachedSignatureJson, reconstructIeeeP1363Signature } from "./signature-format";

export async function verifyDocumentSignature(params: {
  fileBytes: Uint8Array;
  fileName: string;
  signatureJsonText: string;
  trustedPublicJwk: PublicECJwk;
  publicKeyTrustStatus: PublicKeyTrustStatus;
}): Promise<VerificationReport> {
  const actualHash = await hashDocumentBytes(params.fileBytes);

  let selectedFingerprint = "";
  let cryptoPublicKey: CryptoKey;
  try {
    selectedFingerprint = await computePublicKeyFingerprint(params.trustedPublicJwk);
    cryptoPublicKey = await importPublicJwk(params.trustedPublicJwk);
  } catch (err) {
    return {
      status: "INDETERMINATE",
      mathematicalValid: false,
      hashMatches: false,
      selectedKeyMatchesSignatureKey: false,
      publicKeyTrustStatus: params.publicKeyTrustStatus,
      failureCode: "INVALID_PUBLIC_KEY",
      reasons: [
        err instanceof Error ? err.message : "Selected public key could not be imported.",
      ],
      documentName: params.fileName,
      actualSha256: actualHash.hex,
      actualSha256Base64: actualHash.base64,
      expectedSha256: "",
      selectedFingerprint,
      signatureFingerprint: "",
      claimedSignerName: "",
      claimedSignerEmail: "",
      claimedSignedAt: "",
    };
  }

  let signatureFile;
  try {
    signatureFile = parseDetachedSignatureJson(params.signatureJsonText);
  } catch (err) {
    return {
      status: "INDETERMINATE",
      mathematicalValid: false,
      hashMatches: false,
      selectedKeyMatchesSignatureKey: false,
      publicKeyTrustStatus: params.publicKeyTrustStatus,
      failureCode: "CORRUPTED_SIGNATURE_FILE",
      reasons: [
        err instanceof Error ? err.message : "Signature JSON file is corrupted or unsupported.",
      ],
      documentName: params.fileName,
      actualSha256: actualHash.hex,
      actualSha256Base64: actualHash.base64,
      expectedSha256: "",
      selectedFingerprint,
      signatureFingerprint: "",
      claimedSignerName: "",
      claimedSignerEmail: "",
      claimedSignedAt: "",
    };
  }

  const signatureKeyFingerprint = await computePublicKeyFingerprint(signatureFile.public_key);
  const hashMatches = actualHash.hex.toLowerCase() === signatureFile.document.sha256.toLowerCase();
  const selectedKeyMatchesSignatureKey = selectedFingerprint === signatureKeyFingerprint;

  let rawSignature: Uint8Array;
  try {
    rawSignature = reconstructIeeeP1363Signature(
      signatureFile.signature.r_base64,
      signatureFile.signature.s_base64
    );
  } catch (err) {
    return {
      status: "INDETERMINATE",
      mathematicalValid: false,
      hashMatches,
      selectedKeyMatchesSignatureKey,
      publicKeyTrustStatus: params.publicKeyTrustStatus,
      failureCode: "MALFORMED_SIGNATURE_BYTES",
      reasons: [err instanceof Error ? err.message : "Failed to reconstruct r||s signature bytes."],
      documentName: params.fileName,
      actualSha256: actualHash.hex,
      actualSha256Base64: actualHash.base64,
      expectedSha256: signatureFile.document.sha256,
      selectedFingerprint,
      signatureFingerprint: signatureKeyFingerprint,
      claimedSignerName: signatureFile.signer.display_name,
      claimedSignerEmail: signatureFile.signer.email,
      claimedSignedAt: signatureFile.metadata.signed_at,
      signatureFile,
    };
  }

  // IMPORTANT: Pass raw fileBytes directly so Web Crypto hashes once internally with SHA-256.
  const mathematicalValid = await getWebCrypto().subtle.verify(
    {
      name: "ECDSA",
      hash: "SHA-256",
    },
    cryptoPublicKey,
    toArrayBuffer(rawSignature),
    toArrayBuffer(params.fileBytes)
  );

  const reasons: string[] = [];
  let failureCode = "";

  if (!hashMatches) {
    reasons.push("Document SHA-256 hash does not match the digest stored in the signature file (document modified or different file).");
  }
  if (!selectedKeyMatchesSignatureKey) {
    reasons.push("Selected trusted public key fingerprint differs from the public key referenced inside the signature file.");
  }
  if (!mathematicalValid) {
    reasons.push("ECDSA P-256 cryptographic signature check failed against the selected public key and raw document bytes.");
  }

  if (mathematicalValid && hashMatches) {
    return {
      status: "VALID",
      mathematicalValid: true,
      hashMatches: true,
      selectedKeyMatchesSignatureKey,
      publicKeyTrustStatus: params.publicKeyTrustStatus,
      failureCode: "",
      reasons: [
        "ECDSA P-256 signature mathematically verified against raw document bytes.",
        "Actual SHA-256 document hash matches the signature file digest.",
      ],
      documentName: params.fileName,
      actualSha256: actualHash.hex,
      actualSha256Base64: actualHash.base64,
      expectedSha256: signatureFile.document.sha256,
      selectedFingerprint,
      signatureFingerprint: signatureKeyFingerprint,
      claimedSignerName: signatureFile.signer.display_name,
      claimedSignerEmail: signatureFile.signer.email,
      claimedSignedAt: signatureFile.metadata.signed_at,
      signatureFile,
    };
  }

  if (!hashMatches && !mathematicalValid) {
    failureCode = "DOCUMENT_MODIFIED_OR_MISMATCH";
  } else if (!selectedKeyMatchesSignatureKey && !mathematicalValid) {
    failureCode = "WRONG_PUBLIC_KEY";
  } else if (!mathematicalValid) {
    failureCode = "SIGNATURE_MISMATCH";
  } else {
    failureCode = "HASH_METADATA_MISMATCH";
  }

  return {
    status: "INVALID",
    mathematicalValid,
    hashMatches,
    selectedKeyMatchesSignatureKey,
    publicKeyTrustStatus: params.publicKeyTrustStatus,
    failureCode,
    reasons,
    documentName: params.fileName,
    actualSha256: actualHash.hex,
    actualSha256Base64: actualHash.base64,
    expectedSha256: signatureFile.document.sha256,
    selectedFingerprint,
    signatureFingerprint: signatureKeyFingerprint,
    claimedSignerName: signatureFile.signer.display_name,
    claimedSignerEmail: signatureFile.signer.email,
    claimedSignedAt: signatureFile.metadata.signed_at,
    signatureFile,
  };
}
