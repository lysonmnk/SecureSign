import type { GeneratedKeyPairBundle, PrivateECJwk, PublicECJwk } from "@/types/crypto";
import { getWebCrypto } from "./encoding";
import { computePublicKeyFingerprint } from "./fingerprint";

export async function generateEcdsaKeyPair(): Promise<GeneratedKeyPairBundle> {
  const subtle = getWebCrypto().subtle;

  const keyPair = await subtle.generateKey(
    {
      name: "ECDSA",
      namedCurve: "P-256",
    },
    true,
    ["sign", "verify"]
  );

  const rawPublic = await subtle.exportKey("jwk", keyPair.publicKey);
  const rawPrivate = await subtle.exportKey("jwk", keyPair.privateKey);

  if (
    rawPublic.kty !== "EC" ||
    rawPublic.crv !== "P-256" ||
    !rawPublic.x ||
    !rawPublic.y ||
    !rawPrivate.d
  ) {
    throw new Error("Generated key pair did not match ECDSA P-256 JWK format.");
  }

  const publicJwk: PublicECJwk = {
    kty: "EC",
    crv: "P-256",
    x: rawPublic.x,
    y: rawPublic.y,
  };

  const privateJwk: PrivateECJwk = {
    kty: "EC",
    crv: "P-256",
    x: rawPublic.x,
    y: rawPublic.y,
    d: rawPrivate.d,
    ext: true,
    key_ops: ["sign"],
  };

  const fingerprint = await computePublicKeyFingerprint(publicJwk);

  return {
    publicKey: keyPair.publicKey,
    privateKey: keyPair.privateKey,
    publicJwk,
    privateJwk,
    fingerprint,
  };
}
