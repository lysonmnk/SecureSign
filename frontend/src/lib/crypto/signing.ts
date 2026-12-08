import type { DocumentHashResult, PrivateECJwk } from "@/types/crypto";
import type { DetachedSignatureFile } from "@/types/signature";
import { getWebCrypto, toArrayBuffer } from "./encoding";
import { computePublicKeyFingerprint } from "./fingerprint";
import { hashDocumentBytes } from "./hash";
import { extractPublicJwk, importPrivateJwk } from "./key-import-export";
import { buildDetachedSignatureFile, splitIeeeP1363Signature, type SplitSignatureComponents } from "./signature-format";

export interface DocumentSigningOutput {
  hash: DocumentHashResult;
  components: SplitSignatureComponents;
  signatureFile: DetachedSignatureFile;
}

/**
 * Signs raw document bytes with ECDSA P-256 + SHA-256.
 * IMPORTANT: Web Crypto subtle.sign() hashes fileBytes internally using SHA-256.
 * Never pass the SHA-256 digest into subtle.sign() to avoid double hashing.
 */
export async function signDocumentBytes(params: {
  fileBytes: Uint8Array;
  fileName: string;
  mediaType: string;
  privateJwk: PrivateECJwk;
  signerDisplayName: string;
  signerEmail: string;
}): Promise<DocumentSigningOutput> {
  const hash = await hashDocumentBytes(params.fileBytes);
  const publicJwk = extractPublicJwk(params.privateJwk);
  const fingerprint = await computePublicKeyFingerprint(publicJwk);
  const cryptoPrivateKey = await importPrivateJwk(params.privateJwk);

  const signatureBuffer = await getWebCrypto().subtle.sign(
    {
      name: "ECDSA",
      hash: "SHA-256",
    },
    cryptoPrivateKey,
    toArrayBuffer(params.fileBytes)
  );

  const rawSignature = new Uint8Array(signatureBuffer);
  const components = splitIeeeP1363Signature(rawSignature);
  const signatureFile = buildDetachedSignatureFile({
    fileName: params.fileName,
    mediaType: params.mediaType,
    sizeBytes: params.fileBytes.byteLength,
    documentSha256Hex: hash.hex,
    rawSignature,
    signerDisplayName: params.signerDisplayName,
    signerEmail: params.signerEmail,
    publicKeyFingerprint: fingerprint,
    publicKey: publicJwk,
  });

  return {
    hash,
    components,
    signatureFile,
  };
}
