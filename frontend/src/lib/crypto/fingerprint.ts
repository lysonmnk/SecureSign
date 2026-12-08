import type { PublicECJwk } from "@/types/crypto";
import { bytesToHex, getWebCrypto, toArrayBuffer } from "./encoding";

/**
 * Computes RFC 7638 canonical JWK thumbprint using SHA-256 (lowercase hex).
 * Exact lexicographical property order for EC keys: crv, kty, x, y.
 */
export async function computePublicKeyFingerprint(jwk: PublicECJwk): Promise<string> {
  if (jwk.kty !== "EC" || jwk.crv !== "P-256" || !jwk.x || !jwk.y) {
    throw new Error("Only EC P-256 public JWKs are supported for fingerprinting.");
  }

  const canonicalJson = JSON.stringify({
    crv: jwk.crv,
    kty: jwk.kty,
    x: jwk.x,
    y: jwk.y,
  });

  const encoded = new TextEncoder().encode(canonicalJson);
  const digest = await getWebCrypto().subtle.digest("SHA-256", toArrayBuffer(encoded));
  return bytesToHex(new Uint8Array(digest));
}

export function formatFingerprintShort(fp: string): string {
  if (fp.length <= 16) return fp;
  return `${fp.slice(0, 8)}...${fp.slice(-8)}`;
}
