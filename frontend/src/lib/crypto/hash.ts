import type { DocumentHashResult } from "@/types/crypto";
import { bytesToBase64, bytesToHex, getWebCrypto, toArrayBuffer } from "./encoding";

export async function hashDocumentBytes(fileBytes: Uint8Array): Promise<DocumentHashResult> {
  const digestBuf = await getWebCrypto().subtle.digest("SHA-256", toArrayBuffer(fileBytes));
  const digestBytes = new Uint8Array(digestBuf);
  return {
    algorithm: "SHA-256",
    hex: bytesToHex(digestBytes),
    base64: bytesToBase64(digestBytes),
    byteLength: fileBytes.byteLength,
  };
}

export async function readFileAsUint8Array(file: File): Promise<Uint8Array> {
  const buffer = await file.arrayBuffer();
  return new Uint8Array(buffer);
}

export interface Sha256AvalancheDiff {
  changedBits: number;
  totalBits: number;
  bitPercent: number;
  changedHexChars: number;
  totalHexChars: number;
}

/**
 * Computes exact bit-level Hamming distance and hex character differences
 * between two 64-char SHA-256 digests to visualize the cryptographic Avalanche Effect.
 */
export function computeSha256AvalancheDiff(
  expectedHex: string,
  actualHex: string
): Sha256AvalancheDiff | null {
  const a = expectedHex.trim().toLowerCase();
  const b = actualHex.trim().toLowerCase();
  if (!/^[0-9a-f]{64}$/.test(a) || !/^[0-9a-f]{64}$/.test(b)) {
    return null;
  }

  let changedBits = 0;
  let changedHexChars = 0;
  for (let i = 0; i < 64; i++) {
    const na = parseInt(a[i], 16);
    const nb = parseInt(b[i], 16);
    if (na !== nb) changedHexChars++;
    let xor = na ^ nb;
    while (xor > 0) {
      changedBits += xor & 1;
      xor >>= 1;
    }
  }

  return {
    changedBits,
    totalBits: 256,
    bitPercent: Number(((changedBits / 256) * 100).toFixed(1)),
    changedHexChars,
    totalHexChars: 64,
  };
}
