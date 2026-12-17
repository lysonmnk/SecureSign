import { describe, expect, it } from "vitest";
import { computePublicKeyFingerprint } from "./fingerprint";
import { computeSha256AvalancheDiff } from "./hash";
import { generateEcdsaKeyPair } from "./key-generation";
import { decryptSskeyToPrivateJwk, encryptPrivateJwkToSskey } from "./key-encryption";
import { exportPublicJwkToPem, parsePublicKeyInput } from "./key-import-export";
import { signDocumentBytes } from "./signing";
import { verifyDocumentSignature } from "./verification";

describe("SecureSign Web Crypto Modules", () => {
  it("computes deterministic RFC 7638 canonical SHA-256 thumbprint", async () => {
    const fp1 = await computePublicKeyFingerprint({
      kty: "EC",
      crv: "P-256",
      x: "f83OJ3D2xF1Bg8vub9tLe1gHMzV76e8Tus9uPHvRVEU",
      y: "x_FEzRu9m36HLN_tue659LNpXW6pCyStikYjKIWI5a0",
    });
    const fp2 = await computePublicKeyFingerprint({
      y: "x_FEzRu9m36HLN_tue659LNpXW6pCyStikYjKIWI5a0",
      x: "f83OJ3D2xF1Bg8vub9tLe1gHMzV76e8Tus9uPHvRVEU",
      crv: "P-256",
      kty: "EC",
    });
    expect(fp1).toHaveLength(64);
    expect(fp1).toBe(fp2);
  });

  it("encrypts and decrypts .sskey with PBKDF2 + AES-256-GCM + AAD tamper detection", async () => {
    const bundle = await generateEcdsaKeyPair();
    // Use 15,000 iterations in unit test for fast execution while exercising real PBKDF2 + AES-GCM
    const sskey = await encryptPrivateJwkToSskey(bundle.privateJwk, "MyVaultPass!99", 15_000);
    expect(sskey.format).toBe("securesign-encrypted-key");
    expect(sskey.version).toBe(1);

    const decrypted = await decryptSskeyToPrivateJwk(sskey, "MyVaultPass!99");
    expect(decrypted.d).toBe(bundle.privateJwk.d);

    await expect(decryptSskeyToPrivateJwk(sskey, "WrongPassword")).rejects.toThrow();

    // Tamper with AAD metadata (iterations) -> AES-GCM authentication tag must fail
    const tampered = {
      ...sskey,
      kdf: { ...sskey.kdf, iterations: 15_001 },
    };
    await expect(decryptSskeyToPrivateJwk(tampered, "MyVaultPass!99")).rejects.toThrow();
  });

  it("signs raw bytes without double-hashing and distinguishes valid, tampered, wrong-key, revoked, and corrupted cases", async () => {
    const signer = await generateEcdsaKeyPair();
    const otherKey = await generateEcdsaKeyPair();
    const docBytes = new TextEncoder().encode("Official SecureSign Agreement v1.0");

    const signed = await signDocumentBytes({
      fileBytes: docBytes,
      fileName: "agreement.txt",
      mediaType: "text/plain",
      privateJwk: signer.privateJwk,
      signerDisplayName: "Alice",
      signerEmail: "alice@securesign.test",
    });

    const sigJson = JSON.stringify(signed.signatureFile);

    // 1. Valid document + active trusted key
    const validRes = await verifyDocumentSignature({
      fileBytes: docBytes,
      fileName: "agreement.txt",
      signatureJsonText: sigJson,
      trustedPublicJwk: signer.publicJwk,
      publicKeyTrustStatus: "ACTIVE",
    });
    expect(validRes.status).toBe("VALID");
    expect(validRes.mathematicalValid).toBe(true);
    expect(validRes.hashMatches).toBe(true);
    expect(validRes.publicKeyTrustStatus).toBe("ACTIVE");

    // 2. Valid mathematical signature with REVOKED key -> separates math validity from trust status
    const revokedRes = await verifyDocumentSignature({
      fileBytes: docBytes,
      fileName: "agreement.txt",
      signatureJsonText: sigJson,
      trustedPublicJwk: signer.publicJwk,
      publicKeyTrustStatus: "REVOKED",
    });
    expect(revokedRes.status).toBe("VALID");
    expect(revokedRes.mathematicalValid).toBe(true);
    expect(revokedRes.publicKeyTrustStatus).toBe("REVOKED");

    // 3. Modified 1 byte -> INVALID
    const tamperedBytes = new TextEncoder().encode("Official SecureSign Agreement v1.1");
    const tamperedRes = await verifyDocumentSignature({
      fileBytes: tamperedBytes,
      fileName: "agreement.txt",
      signatureJsonText: sigJson,
      trustedPublicJwk: signer.publicJwk,
      publicKeyTrustStatus: "ACTIVE",
    });
    expect(tamperedRes.status).toBe("INVALID");
    expect(tamperedRes.mathematicalValid).toBe(false);
    expect(tamperedRes.hashMatches).toBe(false);

    // 4. Wrong public key -> INVALID
    const wrongKeyRes = await verifyDocumentSignature({
      fileBytes: docBytes,
      fileName: "agreement.txt",
      signatureJsonText: sigJson,
      trustedPublicJwk: otherKey.publicJwk,
      publicKeyTrustStatus: "ACTIVE",
    });
    expect(wrongKeyRes.status).toBe("INVALID");
    expect(wrongKeyRes.mathematicalValid).toBe(false);
    expect(wrongKeyRes.selectedKeyMatchesSignatureKey).toBe(false);

    // 5. Corrupted JSON -> INDETERMINATE
    const corruptedRes = await verifyDocumentSignature({
      fileBytes: docBytes,
      fileName: "agreement.txt",
      signatureJsonText: "{broken-json",
      trustedPublicJwk: signer.publicJwk,
      publicKeyTrustStatus: "ACTIVE",
    });
    expect(corruptedRes.status).toBe("INDETERMINATE");
    expect(corruptedRes.failureCode).toBe("CORRUPTED_SIGNATURE_FILE");
  });

  it("exports/imports ECDSA P-256 public keys in SPKI PEM and proves SHA-256 avalanche effect on 1-space tamper", async () => {
    const alice = await generateEcdsaKeyPair();
    const bob = await generateEcdsaKeyPair();

    // SPKI PEM round-trip matches original JWK & RFC 7638 fingerprint
    const pem = await exportPublicJwkToPem(alice.publicJwk);
    expect(pem).toContain("-----BEGIN PUBLIC KEY-----");
    expect(pem).toContain("-----END PUBLIC KEY-----");

    const parsedFromPem = await parsePublicKeyInput(pem);
    expect(parsedFromPem).toEqual(alice.publicJwk);

    // Scenario 1: Original document verified via PEM-imported public key -> VALID
    const originalDoc = new TextEncoder().encode("Surat Perjanjian Skripsi SecureSign 2026.");
    const signed = await signDocumentBytes({
      fileBytes: originalDoc,
      fileName: "perjanjian.txt",
      mediaType: "text/plain",
      privateJwk: alice.privateJwk,
      signerDisplayName: "Alice",
      signerEmail: "alice@campus.edu",
    });
    const sigJson = JSON.stringify(signed.signatureFile);

    const scenario1 = await verifyDocumentSignature({
      fileBytes: originalDoc,
      fileName: "perjanjian.txt",
      signatureJsonText: sigJson,
      trustedPublicJwk: parsedFromPem,
      publicKeyTrustStatus: "ACTIVE",
    });
    expect(scenario1.status).toBe("VALID");
    expect(scenario1.hashMatches).toBe(true);
    expect(scenario1.mathematicalValid).toBe(true);

    // Scenario 2: Append 1 single space -> drastic SHA-256 Avalanche Effect + INVALID
    const tamperedDoc = new TextEncoder().encode("Surat Perjanjian Skripsi SecureSign 2026. ");
    const scenario2 = await verifyDocumentSignature({
      fileBytes: tamperedDoc,
      fileName: "perjanjian.txt",
      signatureJsonText: sigJson,
      trustedPublicJwk: parsedFromPem,
      publicKeyTrustStatus: "ACTIVE",
    });
    expect(scenario2.status).toBe("INVALID");
    expect(scenario2.hashMatches).toBe(false);
    expect(scenario2.mathematicalValid).toBe(false);

    const avalanche = computeSha256AvalancheDiff(scenario2.expectedSha256, scenario2.actualSha256);
    expect(avalanche).not.toBeNull();
    expect(avalanche!.changedBits).toBeGreaterThan(80); // ~128 bits (~50%) changed
    expect(avalanche!.changedHexChars).toBeGreaterThan(45);

    // Scenario 3A: Wrong public key (Bob's key used to verify Alice's signature) -> INVALID
    const scenario3WrongKey = await verifyDocumentSignature({
      fileBytes: originalDoc,
      fileName: "perjanjian.txt",
      signatureJsonText: sigJson,
      trustedPublicJwk: bob.publicJwk,
      publicKeyTrustStatus: "ACTIVE",
    });
    expect(scenario3WrongKey.status).toBe("INVALID");
    expect(scenario3WrongKey.selectedKeyMatchesSignatureKey).toBe(false);
    expect(scenario3WrongKey.mathematicalValid).toBe(false);

    // Scenario 3B: Signature from a different document -> INVALID
    const otherDoc = new TextEncoder().encode("Dokumen Lain yang Berbeda.");
    const otherSigned = await signDocumentBytes({
      fileBytes: otherDoc,
      fileName: "lain.txt",
      mediaType: "text/plain",
      privateJwk: alice.privateJwk,
      signerDisplayName: "Alice",
      signerEmail: "alice@campus.edu",
    });
    const scenario3WrongSig = await verifyDocumentSignature({
      fileBytes: originalDoc,
      fileName: "perjanjian.txt",
      signatureJsonText: JSON.stringify(otherSigned.signatureFile),
      trustedPublicJwk: alice.publicJwk,
      publicKeyTrustStatus: "ACTIVE",
    });
    expect(scenario3WrongSig.status).toBe("INVALID");
    expect(scenario3WrongSig.hashMatches).toBe(false);
    expect(scenario3WrongSig.mathematicalValid).toBe(false);
  });
});
