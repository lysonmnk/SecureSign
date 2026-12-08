import type { EncryptedSskeyFile, PrivateECJwk } from "@/types/crypto";
import { base64ToBytes, bytesToBase64, getWebCrypto, toArrayBuffer } from "./encoding";
import { parseEncryptedSskeyJson } from "./key-import-export";

export const DEFAULT_PBKDF2_ITERATIONS = 600_000;

function buildCanonicalAAD(meta: Omit<EncryptedSskeyFile, "encrypted_private_key">): Uint8Array {
  const canonical = JSON.stringify({
    format: meta.format,
    version: meta.version,
    kdf: {
      name: meta.kdf.name,
      hash: meta.kdf.hash,
      iterations: meta.kdf.iterations,
      salt: meta.kdf.salt,
    },
    cipher: {
      name: meta.cipher.name,
      iv: meta.cipher.iv,
    },
  });
  return new TextEncoder().encode(canonical);
}

async function deriveAesKey(
  password: string,
  salt: Uint8Array,
  iterations: number,
  usage: KeyUsage[]
): Promise<CryptoKey> {
  const subtle = getWebCrypto().subtle;
  const keyMaterial = await subtle.importKey(
    "raw",
    toArrayBuffer(new TextEncoder().encode(password)),
    "PBKDF2",
    false,
    ["deriveKey"]
  );

  return subtle.deriveKey(
    {
      name: "PBKDF2",
      hash: "SHA-256",
      salt: toArrayBuffer(salt),
      iterations,
    },
    keyMaterial,
    {
      name: "AES-GCM",
      length: 256,
    },
    false,
    usage
  );
}

export async function encryptPrivateJwkToSskey(
  privateJwk: PrivateECJwk,
  password: string,
  iterations: number = DEFAULT_PBKDF2_ITERATIONS
): Promise<EncryptedSskeyFile> {
  if (!password || password.length < 6) {
    throw new Error("Key encryption password must be at least 6 characters.");
  }

  const cryptoApi = getWebCrypto();
  const salt = cryptoApi.getRandomValues(new Uint8Array(16));
  const iv = cryptoApi.getRandomValues(new Uint8Array(12));

  const metadata: Omit<EncryptedSskeyFile, "encrypted_private_key"> = {
    format: "securesign-encrypted-key",
    version: 1,
    kdf: {
      name: "PBKDF2",
      hash: "SHA-256",
      iterations,
      salt: bytesToBase64(salt),
    },
    cipher: {
      name: "AES-256-GCM",
      iv: bytesToBase64(iv),
    },
  };

  const aesKey = await deriveAesKey(password, salt, iterations, ["encrypt"]);
  const plaintext = new TextEncoder().encode(JSON.stringify(privateJwk));
  const aad = buildCanonicalAAD(metadata);

  const ciphertextBuf = await cryptoApi.subtle.encrypt(
    {
      name: "AES-GCM",
      iv: toArrayBuffer(iv),
      additionalData: toArrayBuffer(aad),
      tagLength: 128,
    },
    aesKey,
    toArrayBuffer(plaintext)
  );

  return {
    ...metadata,
    encrypted_private_key: bytesToBase64(new Uint8Array(ciphertextBuf)),
  };
}

export async function decryptSskeyToPrivateJwk(
  sskeyInput: EncryptedSskeyFile | string,
  password: string
): Promise<PrivateECJwk> {
  if (!password) {
    throw new Error("Password is required to decrypt the .sskey file.");
  }

  const sskey =
    typeof sskeyInput === "string"
      ? parseEncryptedSskeyJson(sskeyInput)
      : parseEncryptedSskeyJson(JSON.stringify(sskeyInput));

  const salt = base64ToBytes(sskey.kdf.salt);
  const iv = base64ToBytes(sskey.cipher.iv);
  const ciphertext = base64ToBytes(sskey.encrypted_private_key);

  if (salt.byteLength !== 16) {
    throw new Error("Invalid .sskey salt length (expected 16 bytes).");
  }
  if (iv.byteLength !== 12) {
    throw new Error("Invalid .sskey IV length (expected 12 bytes).");
  }

  const aesKey = await deriveAesKey(password, salt, sskey.kdf.iterations, ["decrypt"]);
  const aad = buildCanonicalAAD({
    format: sskey.format,
    version: sskey.version,
    kdf: sskey.kdf,
    cipher: sskey.cipher,
  });

  let plaintextBuf: ArrayBuffer;
  try {
    plaintextBuf = await getWebCrypto().subtle.decrypt(
      {
        name: "AES-GCM",
        iv: toArrayBuffer(iv),
        additionalData: toArrayBuffer(aad),
        tagLength: 128,
      },
      aesKey,
      toArrayBuffer(ciphertext)
    );
  } catch {
    throw new Error(
      "Decryption failed: incorrect password, tampered ciphertext, or modified .sskey metadata."
    );
  }

  const decoded = new TextDecoder().decode(plaintextBuf);
  const parsed = JSON.parse(decoded) as PrivateECJwk;
  if (parsed.kty !== "EC" || parsed.crv !== "P-256" || !parsed.x || !parsed.y || !parsed.d) {
    throw new Error("Decrypted payload is not a valid ECDSA P-256 private JWK.");
  }
  return parsed;
}
