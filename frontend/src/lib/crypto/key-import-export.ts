import type { EncryptedSskeyFile, PrivateECJwk, PublicECJwk } from "@/types/crypto";
import { base64ToBytes, bytesToBase64, getWebCrypto, toArrayBuffer } from "./encoding";

export function extractPublicJwk(jwk: PublicECJwk | PrivateECJwk): PublicECJwk {
  if (jwk.kty !== "EC" || jwk.crv !== "P-256" || !jwk.x || !jwk.y) {
    throw new Error("Invalid ECDSA P-256 public JWK.");
  }
  return {
    kty: "EC",
    crv: "P-256",
    x: jwk.x,
    y: jwk.y,
  };
}

export async function importPublicJwk(jwk: PublicECJwk): Promise<CryptoKey> {
  const clean = extractPublicJwk(jwk);
  return getWebCrypto().subtle.importKey(
    "jwk",
    {
      ...clean,
      ext: true,
      key_ops: ["verify"],
    },
    { name: "ECDSA", namedCurve: "P-256" },
    true,
    ["verify"]
  );
}

export async function importPrivateJwk(jwk: PrivateECJwk): Promise<CryptoKey> {
  if (jwk.kty !== "EC" || jwk.crv !== "P-256" || !jwk.x || !jwk.y || !jwk.d) {
    throw new Error("Invalid ECDSA P-256 private JWK.");
  }
  return getWebCrypto().subtle.importKey(
    "jwk",
    {
      kty: "EC",
      crv: "P-256",
      x: jwk.x,
      y: jwk.y,
      d: jwk.d,
      ext: false,
      key_ops: ["sign"],
    },
    { name: "ECDSA", namedCurve: "P-256" },
    false,
    ["sign"]
  );
}

export function parsePublicJwkJson(rawJson: string): PublicECJwk {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    throw new Error("Public key file is not valid JSON.");
  }
  if (!parsed || typeof parsed !== "object") {
    throw new Error("Public key JSON must be an object.");
  }
  const obj = parsed as Record<string, unknown>;
  if ("d" in obj) {
    throw new Error("Detected private key ('d') inside public key import. Refusing to load.");
  }
  if (
    obj.kty !== "EC" ||
    obj.crv !== "P-256" ||
    typeof obj.x !== "string" ||
    typeof obj.y !== "string" ||
    !obj.x.trim() ||
    !obj.y.trim()
  ) {
    throw new Error("Public key JSON must be a valid EC P-256 JWK with kty, crv, x, and y.");
  }
  return {
    kty: "EC",
    crv: "P-256",
    x: obj.x.trim(),
    y: obj.y.trim(),
  };
}

/**
 * Exports an ECDSA P-256 Public JWK to standard SubjectPublicKeyInfo (SPKI) PEM format.
 */
export async function exportPublicJwkToPem(jwk: PublicECJwk): Promise<string> {
  const key = await importPublicJwk(jwk);
  const spki = await getWebCrypto().subtle.exportKey("spki", key);
  const b64 = bytesToBase64(new Uint8Array(spki));
  const lines = b64.match(/.{1,64}/g)?.join("\n") ?? b64;
  return `-----BEGIN PUBLIC KEY-----\n${lines}\n-----END PUBLIC KEY-----\n`;
}

/**
 * Parses a pasted or uploaded Public Key in EITHER JWK JSON or SPKI PEM format.
 */
export async function parsePublicKeyInput(rawInput: string): Promise<PublicECJwk> {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    throw new Error("Public key input is empty.");
  }

  if (trimmed.includes("-----BEGIN PUBLIC KEY-----")) {
    const body = trimmed
      .replace(/-----BEGIN PUBLIC KEY-----/g, "")
      .replace(/-----END PUBLIC KEY-----/g, "")
      .replace(/\s+/g, "");
    if (!body) {
      throw new Error("Empty PEM public key block.");
    }
    const derBytes = base64ToBytes(body);
    const cryptoKey = await getWebCrypto().subtle.importKey(
      "spki",
      toArrayBuffer(derBytes),
      { name: "ECDSA", namedCurve: "P-256" },
      true,
      ["verify"]
    );
    const exported = (await getWebCrypto().subtle.exportKey("jwk", cryptoKey)) as PublicECJwk;
    return extractPublicJwk(exported);
  }

  return parsePublicJwkJson(trimmed);
}

export function parseEncryptedSskeyJson(rawJson: string): EncryptedSskeyFile {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    throw new Error("Invalid .sskey file: malformed JSON.");
  }
  if (!parsed || typeof parsed !== "object") {
    throw new Error("Invalid .sskey file: root must be a JSON object.");
  }
  const obj = parsed as Record<string, unknown>;
  if (obj.format !== "securesign-encrypted-key") {
    throw new Error("Unsupported key format. Expected 'securesign-encrypted-key'.");
  }
  if (obj.version !== 1) {
    throw new Error(`Unsupported .sskey version: ${String(obj.version)}. Expected version 1.`);
  }
  const kdf = obj.kdf as Record<string, unknown> | undefined;
  const cipher = obj.cipher as Record<string, unknown> | undefined;
  if (
    !kdf ||
    kdf.name !== "PBKDF2" ||
    kdf.hash !== "SHA-256" ||
    typeof kdf.iterations !== "number" ||
    kdf.iterations < 10_000 ||
    kdf.iterations > 2_000_000 ||
    typeof kdf.salt !== "string" ||
    !kdf.salt
  ) {
    throw new Error("Invalid KDF parameters in .sskey file.");
  }
  if (
    !cipher ||
    cipher.name !== "AES-256-GCM" ||
    typeof cipher.iv !== "string" ||
    !cipher.iv
  ) {
    throw new Error("Invalid cipher parameters in .sskey file.");
  }
  if (typeof obj.encrypted_private_key !== "string" || !obj.encrypted_private_key) {
    throw new Error("Missing encrypted_private_key ciphertext in .sskey file.");
  }

  return {
    format: "securesign-encrypted-key",
    version: 1,
    kdf: {
      name: "PBKDF2",
      hash: "SHA-256",
      iterations: kdf.iterations,
      salt: kdf.salt,
    },
    cipher: {
      name: "AES-256-GCM",
      iv: cipher.iv,
    },
    encrypted_private_key: obj.encrypted_private_key,
  };
}
