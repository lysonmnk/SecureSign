import { describe, expect, it } from "vitest";
import { computePublicKeyFingerprint } from "./fingerprint";
import { generateEcdsaKeyPair } from "./key-generation";
import { decryptSskeyToPrivateJwk, encryptPrivateJwkToSskey } from "./key-encryption";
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
});
