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
