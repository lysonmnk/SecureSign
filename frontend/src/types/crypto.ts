export interface PublicECJwk {
  kty: "EC";
  crv: "P-256";
  x: string;
  y: string;
}

export interface PrivateECJwk extends PublicECJwk {
  d: string;
  ext?: boolean;
  key_ops?: string[];
}

export interface EncryptedSskeyFile {
  format: "securesign-encrypted-key";
  version: 1;
  kdf: {
    name: "PBKDF2";
    hash: "SHA-256";
    iterations: number;
    salt: string;
  };
  cipher: {
    name: "AES-256-GCM";
    iv: string;
  };
  encrypted_private_key: string;
}

export interface GeneratedKeyPairBundle {
  publicKey: CryptoKey;
  privateKey: CryptoKey;
  publicJwk: PublicECJwk;
  privateJwk: PrivateECJwk;
  fingerprint: string;
}

export interface LocalVaultEntry {
  id: string;
  keyName: string;
  fingerprint: string;
  publicJwk: PublicECJwk;
  sskey: EncryptedSskeyFile;
  createdAt: string;
  backendPublicKeyId?: number;
}

export interface DocumentHashResult {
  algorithm: "SHA-256";
  hex: string;
  base64: string;
  byteLength: number;
}
