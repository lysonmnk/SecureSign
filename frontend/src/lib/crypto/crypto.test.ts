import { describe, expect, it } from "vitest";
import { computePublicKeyFingerprint } from "./fingerprint";
import { generateEcdsaKeyPair } from "./key-generation";
import { decryptSskeyToPrivateJwk, encryptPrivateJwkToSskey } from "./key-encryption";
import { signDocumentBytes } from "./signing";
import { verifyDocumentSignature } from "./verification";
import { hashDocumentBytes } from "./hash";
import { parseEncryptedSskeyJson } from "./key-import-export";

describe("SecureSign Web Crypto Modules", () => {
  it("matches the independent SHA-256 known-answer vector for abc", async () => {
    const result = await hashDocumentBytes(new TextEncoder().encode("abc"));
    expect(result.hex).toBe("ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad");
  });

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

    const ciphertext = Uint8Array.from(Buffer.from(sskey.encrypted_private_key, "base64"));
    ciphertext[0] ^= 1;
    await expect(decryptSskeyToPrivateJwk({
      ...sskey,
      encrypted_private_key: Buffer.from(ciphertext).toString("base64"),
    }, "MyVaultPass!99")).rejects.toThrow(/Decryption failed/);

    await expect(decryptSskeyToPrivateJwk({
      ...sskey,
      cipher: { ...sskey.cipher, iv: Buffer.alloc(12, 7).toString("base64") },
    }, "MyVaultPass!99")).rejects.toThrow(/Decryption failed/);
    await expect(decryptSskeyToPrivateJwk({
      ...sskey,
      kdf: { ...sskey.kdf, salt: Buffer.alloc(15, 7).toString("base64") },
    }, "MyVaultPass!99")).rejects.toThrow(/salt length/);
    await expect(decryptSskeyToPrivateJwk({ ...sskey, version: 2 } as never, "MyVaultPass!99"))
      .rejects.toThrow(/Unsupported .sskey version/);
    await expect(decryptSskeyToPrivateJwk({ ...sskey, kdf: undefined } as never, "MyVaultPass!99"))
      .rejects.toThrow(/Invalid KDF/);
    expect(() => parseEncryptedSskeyJson("{bad json")).toThrow(/malformed JSON/);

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
    const repeatedValidRes = await verifyDocumentSignature({
      fileBytes: docBytes,
      fileName: "agreement.txt",
      signatureJsonText: sigJson,
      trustedPublicJwk: signer.publicJwk,
      publicKeyTrustStatus: "ACTIVE",
    });
    expect(repeatedValidRes.status).toBe(validRes.status);
    expect(repeatedValidRes.actualSha256).toBe(validRes.actualSha256);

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

    const otherDoc = new TextEncoder().encode("A different document");
    const otherSigned = await signDocumentBytes({
      fileBytes: otherDoc,
      fileName: "other.txt",
      mediaType: "text/plain",
      privateJwk: signer.privateJwk,
      signerDisplayName: "Alice",
      signerEmail: "alice@securesign.test",
    });
    const otherDocRes = await verifyDocumentSignature({
      fileBytes: docBytes,
      fileName: "agreement.txt",
      signatureJsonText: JSON.stringify(otherSigned.signatureFile),
      trustedPublicJwk: signer.publicJwk,
      publicKeyTrustStatus: "ACTIVE",
    });
    expect(otherDocRes.status).toBe("INVALID");

    const malformed = structuredClone(signed.signatureFile);
    malformed.signature.r_base64 = "AA==";
    const malformedRes = await verifyDocumentSignature({
      fileBytes: docBytes,
      fileName: "agreement.txt",
      signatureJsonText: JSON.stringify(malformed),
      trustedPublicJwk: signer.publicJwk,
      publicKeyTrustStatus: "ACTIVE",
    });
    expect(malformedRes.status).toBe("INDETERMINATE");
    expect(malformedRes.failureCode).toBe("CORRUPTED_SIGNATURE_FILE");

    const unsupported = structuredClone(signed.signatureFile);
    (unsupported.signature as { curve: string }).curve = "P-384";
    const unsupportedRes = await verifyDocumentSignature({
      fileBytes: docBytes,
      fileName: "agreement.txt",
      signatureJsonText: JSON.stringify(unsupported),
      trustedPublicJwk: signer.publicJwk,
      publicKeyTrustStatus: "ACTIVE",
    });
    expect(unsupportedRes.status).toBe("INDETERMINATE");

    const invalidKeyRes = await verifyDocumentSignature({
      fileBytes: docBytes,
      fileName: "agreement.txt",
      signatureJsonText: sigJson,
      trustedPublicJwk: { ...signer.publicJwk, crv: "P-384" } as never,
      publicKeyTrustStatus: "ACTIVE",
    });
    expect(invalidKeyRes.status).toBe("INDETERMINATE");
    expect(invalidKeyRes.failureCode).toBe("INVALID_PUBLIC_KEY");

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
