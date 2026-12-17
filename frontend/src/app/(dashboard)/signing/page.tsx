"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import {
  Cpu,
  Download,
  Eye,
  EyeOff,
  FileSignature,
  KeyRound,
  Lock,
  Upload,
} from "lucide-react";
import type { PublicKeyRecord } from "@/types/api";
import type { DocumentHashResult, EncryptedSskeyFile } from "@/types/crypto";
import type { DocumentSigningOutput } from "@/lib/crypto/signing";
import { hashDocumentBytes, readFileAsUint8Array } from "@/lib/crypto/hash";
import { decryptSskeyToPrivateJwk } from "@/lib/crypto/key-encryption";
import { extractPublicJwk, parseEncryptedSskeyJson } from "@/lib/crypto/key-import-export";
import { computePublicKeyFingerprint, formatFingerprintShort } from "@/lib/crypto/fingerprint";
import { signDocumentBytes } from "@/lib/crypto/signing";
import { listPublicKeys } from "@/lib/api/keys";
import { saveSignatureMetadata } from "@/lib/api/signatures";
import { downloadJsonFile } from "@/lib/utils/format";
import { useApp } from "@/components/providers/app-provider";
import { HashBlocks } from "@/components/crypto-art/hash-blocks";
import { VerificationSeal } from "@/components/motion/verification-seal";
import { DocumentDropzone } from "@/components/signing/document-dropzone";
import { MetaBadge, StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { SectionPanel, SurfaceCard } from "@/components/ui/card";
import { CopyButton } from "@/components/ui/copy-button";
import { Input } from "@/components/ui/input";
import { APPLE_EASE, EXIT_FAST, INSTANT_TRANSITION, useMotionAllowed } from "@/lib/motion/presets";

/**
 * Signing Studio (/signing)
 * 2-Pane Apple Pro Workspace:
 * - Left (~58%): Tactile Document Canvas with Native Lightweight Preview & Signed Integrity Ribbon
 * - Right (~42%): Cryptographic Inspector (Key Selection, AES-GCM Passphrase, Live SHA-256, Morph Sign Action)
 */
export default function SigningPage() {
  const router = useRouter();
  const { user, localVaultKeys, setInspectedSignature, locale, t, pushToast } = useApp();
  const isEn = locale === "en";
  const motionAllowed = useMotionAllowed();

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [fileBytes, setFileBytes] = useState<Uint8Array | null>(null);
  const [docHash, setDocHash] = useState<DocumentHashResult | null>(null);

  const [myRegisteredKeys, setMyRegisteredKeys] = useState<PublicKeyRecord[]>([]);
  const [selectedVaultFingerprint, setSelectedVaultFingerprint] = useState<string>("");
  const [uploadedSskey, setUploadedSskey] = useState<EncryptedSskeyFile | null>(null);
  const [uploadedSskeyName, setUploadedSskeyName] = useState<string>("");

  const [keyPassword, setKeyPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [signingStage, setSigningStage] = useState<string | null>(null);
  const [signing, setSigning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [signedOutput, setSignedOutput] = useState<DocumentSigningOutput | null>(null);
  const [backendSaveNote, setBackendSaveNote] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    listPublicKeys({ mine: true, status: "ACTIVE" })
      .then((list) => setMyRegisteredKeys(list))
      .catch(() => setMyRegisteredKeys([]));
  }, [user]);

  useEffect(() => {
    if (!selectedVaultFingerprint && localVaultKeys.length > 0) {
      setSelectedVaultFingerprint(localVaultKeys[0].fingerprint);
    }
  }, [localVaultKeys, selectedVaultFingerprint]);

  const handleFileSelected = async (file: File | null) => {
    setError(null);
    setSignedOutput(null);
    setBackendSaveNote(null);
    setSelectedFile(file);
    if (!file) {
      setFileBytes(null);
      setDocHash(null);
      return;
    }
    try {
      const bytes = await readFileAsUint8Array(file);
      const digest = await hashDocumentBytes(bytes);
      setFileBytes(bytes);
      setDocHash(digest);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to read document bytes.");
    }
  };

  const activeSskey: EncryptedSskeyFile | null =
    uploadedSskey ??
    localVaultKeys.find((k) => k.fingerprint === selectedVaultFingerprint)?.sskey ??
    null;

  const handleSignDocument = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setBackendSaveNote(null);

    if (!selectedFile || !fileBytes) {
      setError(t.signing.errStep1);
      return;
    }
    if (!activeSskey) {
      setError(t.signing.errStep2);
      return;
    }
    if (!keyPassword) {
      setError(
        isEn
          ? "Enter your .sskey decryption passphrase to authorize signing."
          : "Masukkan sandi dekripsi .sskey untuk mengotorisasi penandatanganan."
      );
      return;
    }

    setSigning(true);
    try {
      setSigningStage(t.signing.stageDecrypt);
      const privateJwk = await decryptSskeyToPrivateJwk(activeSskey, keyPassword);
      const publicJwk = extractPublicJwk(privateJwk);
      const fingerprint = await computePublicKeyFingerprint(publicJwk);

      setSigningStage(t.signing.stageSign);
      const output = await signDocumentBytes({
        fileBytes,
        fileName: selectedFile.name,
        mediaType: selectedFile.type || "application/octet-stream",
        privateJwk,
        signerDisplayName: user?.full_name || "Local Signer",
        signerEmail: user?.email || "local@device",
      });

      setSignedOutput(output);
      setInspectedSignature(output.signatureFile);

      if (user) {
        const matchedPublicKey = myRegisteredKeys.find(
          (k) => k.fingerprint_sha256.toLowerCase() === fingerprint.toLowerCase()
        );
        if (matchedPublicKey) {
          setSigningStage(t.signing.stageSave);
          await saveSignatureMetadata({
            public_key_id: matchedPublicKey.id,
            document_name: output.signatureFile.document.file_name,
            document_size: output.signatureFile.document.size_bytes,
            document_sha256: output.hash.hex,
            hash_algorithm: "SHA-256",
            signature_algorithm: "ECDSA",
            curve: "P-256",
            signature_r: output.components.rBase64,
            signature_s: output.components.sBase64,
            signature_encoding: "IEEE-P1363",
            client_signed_at: output.signatureFile.metadata.signed_at,
          });
          setBackendSaveNote(t.signing.savedNote);
        } else {
          setBackendSaveNote(t.signing.localUnregisteredNote);
        }
      } else {
        setBackendSaveNote(t.signing.localGuestNote);
      }

      pushToast({
        tone: "success",
        title: t.signing.signatureReady,
        description: output.signatureFile.document.file_name,
      });
      setKeyPassword("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Signing operation failed.");
    } finally {
      setSigning(false);
      setSigningStage(null);
    }
  };

  const handleDownloadSignature = () => {
    if (!signedOutput) return;
    const baseName = signedOutput.signatureFile.document.file_name.replace(/\.[^/.]+$/, "");
    downloadJsonFile(`${baseName}.sig.json`, signedOutput.signatureFile);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-[-0.025em] text-[var(--text-primary)] sm:text-[28px]">
            {isEn ? "Signing Studio" : "Studio Penandatanganan"}
          </h1>
          <p className="text-sm text-[var(--text-secondary)]">
            {isEn
              ? "Compute raw SHA-256 bytes and generate a detached ECDSA P-256 signature locally in your browser."
              : "Hitung SHA-256 byte mentah dan buat tanda tangan digital ECDSA P-256 secara lokal di browser."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <MetaBadge tone="neutral" mono>
            ECDSA P-256 · SHA-256
          </MetaBadge>
          <Link href="/keys">
            <Button variant="secondary" size="sm" leftIcon={<KeyRound className="h-3.5 w-3.5" />}>
              {t.nav.keys}
            </Button>
          </Link>
        </div>
      </div>

      {/* Inline Error Alert */}
      <AnimatePresence>
        {error && (
          <motion.div
            key="signing-error"
            role="alert"
            initial={motionAllowed ? { opacity: 0, y: -4 } : false}
            animate={{ opacity: 1, y: 0 }}
            exit={motionAllowed ? { opacity: 0, y: -4 } : undefined}
            transition={motionAllowed ? EXIT_FAST : INSTANT_TRANSITION}
            className="rounded-[12px] border border-[var(--status-invalid-border)] bg-[var(--status-invalid-bg)] px-4 py-3 text-sm font-medium text-[var(--status-invalid)]"
          >
            {error}
          </motion.div>
        )}
      </AnimatePresence>

      {/* 2-Pane Apple Pro Workspace */}
      <form onSubmit={handleSignDocument} className="grid items-start gap-6 lg:grid-cols-12">
        {/* LEFT PANE (~58%): Tactile Document Canvas + Signed Integrity Ribbon */}
        <div className="space-y-5 lg:col-span-7">
          <SectionPanel
            specular
            title={isEn ? "Document Canvas" : "Kanvas Dokumen"}
            description={
              isEn
                ? "Select any supported file. SecureSign hashes unmodified raw file bytes locally."
                : "Pilih dokumen yang didukung. SecureSign memproses byte mentah file tanpa mengubah isinya."
            }
          >
            <DocumentDropzone
              label={isEn ? "Document to Sign" : "Dokumen yang Akan Ditandatangani"}
              selectedFile={selectedFile}
              onFileSelected={(file) => void handleFileSelected(file)}
              enablePreview
            />

            {/* Live SHA-256 Digest Block (appears smoothly once file is hashed) */}
            <AnimatePresence>
              {docHash && (
                <motion.div
                  key="live-sha256"
                  initial={motionAllowed ? { opacity: 0, y: 6 } : false}
                  animate={{ opacity: 1, y: 0 }}
                  exit={motionAllowed ? { opacity: 0, y: -4 } : undefined}
                  transition={motionAllowed ? { duration: 0.22, ease: APPLE_EASE } : INSTANT_TRANSITION}
                  className="surface-recessed mt-4 rounded-[12px] p-4"
                >
                  <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-[var(--text-primary)]">
                        Live SHA-256 Digest
                      </span>
                      <MetaBadge tone="valid" mono>
                        256-bit
                      </MetaBadge>
                    </div>
                    <CopyButton
                      value={docHash.hex}
                      label={isEn ? "Copy SHA-256" : "Salin SHA-256"}
                      copiedLabel={isEn ? "Copied" : "Disalin"}
                    />
                  </div>
                  <HashBlocks value={docHash.hex} />
                </motion.div>
              )}
            </AnimatePresence>
          </SectionPanel>

          {/* Signed Integrity Ribbon — Appears ONLY after actual Web Crypto signing succeeds */}
          <AnimatePresence>
            {signedOutput && (
              <motion.div
                key="signed-output"
                initial={motionAllowed ? { opacity: 0, y: 10, scale: 0.99 } : false}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={motionAllowed ? { opacity: 0, y: -6 } : undefined}
                transition={motionAllowed ? { duration: 0.28, ease: APPLE_EASE } : INSTANT_TRANSITION}
              >
                <SurfaceCard
                  elevated
                  specular
                  className="border-[var(--status-valid-border)] p-5"
                >
                  <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-center">
                    <VerificationSeal
                      state="VALID"
                      size="sm"
                      label={isEn ? "SIGNED" : "TERSEGEL"}
                    />
                    <div className="min-w-0 flex-1 space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-base font-semibold text-[var(--text-primary)]">
                          {t.signing.signatureReady}
                        </h2>
                        <StatusBadge status="VALID" label="IEEE-P1363 · 64B" />
                      </div>
                      <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                        {backendSaveNote}
                      </p>
                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        <Button
                          variant="primary"
                          size="sm"
                          leftIcon={<Download className="h-3.5 w-3.5" />}
                          onClick={handleDownloadSignature}
                        >
                          {isEn ? "Download .sig.json" : "Unduh .sig.json"}
                        </Button>
                        <Button
                          variant="secondary"
                          size="sm"
                          leftIcon={<Cpu className="h-3.5 w-3.5" />}
                          onClick={() => router.push("/inspector")}
                        >
                          {isEn ? "Open in Inspector" : "Buka di Inspector"}
                        </Button>
                      </div>
                    </div>
                  </div>
                </SurfaceCard>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* RIGHT PANE (~42%): Cryptographic Inspector & Authorization */}
        <div className="lg:col-span-5">
          <SectionPanel
            specular
            title={isEn ? "Cryptographic Authorization" : "Otorisasi Kriptografi"}
            description={
              isEn
                ? "Select an encrypted signing key and unlock it locally to sign."
                : "Pilih kunci penandatanganan terenkripsi dan buka secara lokal."
            }
          >
            <div className="space-y-5">
              {/* Step 1: Signing Key Source */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="signing-key-select"
                    className="text-xs font-medium text-[var(--text-secondary)]"
                  >
                    {isEn ? "Signing Key (Local RAM Vault)" : "Kunci Penandatanganan (RAM)"}
                  </label>
                  <Link
                    href="/keys?action=generate"
                    className="text-xs font-medium text-[var(--accent-text)] hover:underline"
                  >
                    {isEn ? "+ New Key" : "+ Buat Kunci"}
                  </Link>
                </div>

                {localVaultKeys.length > 0 ? (
                  <select
                    id="signing-key-select"
                    value={uploadedSskey ? "" : selectedVaultFingerprint}
                    onChange={(e) => {
                      setUploadedSskey(null);
                      setUploadedSskeyName("");
                      setSelectedVaultFingerprint(e.target.value);
                    }}
                    className="min-h-11 sm:min-h-10 w-full rounded-[10px] border border-[var(--border-default)] bg-[var(--glass-input-bg)] px-3 text-sm text-[var(--text-primary)]"
                  >
                    {localVaultKeys.map((entry) => (
                      <option key={entry.fingerprint} value={entry.fingerprint}>
                        {entry.keyName} ({formatFingerprintShort(entry.fingerprint)})
                      </option>
                    ))}
                  </select>
                ) : (
                  <div className="surface-recessed rounded-[10px] px-3.5 py-3 text-xs text-[var(--text-muted)]">
                    {isEn
                      ? "No keys loaded in browser RAM yet. Upload a .sskey file below or generate one in Key Vault."
                      : "Belum ada kunci di memori RAM. Unggah file .sskey di bawah atau buat baru di Brankas Kunci."}
                  </div>
                )}

                {/* Upload Standalone .sskey Fallback */}
                <div className="pt-1">
                  <label className="inline-flex min-h-9 items-center gap-2 rounded-[9px] border border-[var(--border-default)] bg-[var(--bg-subtle)] px-3 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)] cursor-pointer">
                    <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>
                      {uploadedSskeyName
                        ? uploadedSskeyName
                        : isEn
                          ? "Or load .sskey file from disk"
                          : "Atau muat file .sskey dari perangkat"}
                    </span>
                    <input
                      type="file"
                      accept=".sskey,.json"
                      className="sr-only"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        try {
                          const parsed = parseEncryptedSskeyJson(await file.text());
                          setUploadedSskey(parsed);
                          setUploadedSskeyName(file.name);
                          setError(null);
                        } catch (err) {
                          setError(
                            err instanceof Error ? err.message : "Invalid .sskey file format."
                          );
                        }
                      }}
                    />
                  </label>
                </div>
              </div>

              {/* Step 2: Decryption Passphrase */}
              <Input
                id="signing-passphrase"
                type={showPassword ? "text" : "password"}
                label={isEn ? "Private Key Passphrase (AES-256-GCM)" : "Sandi Dekripsi Private Key"}
                placeholder="••••••••••••"
                hint={
                  isEn
                    ? "Used transiently in browser memory to decrypt private JWK and cleared immediately after signing."
                    : "Digunakan sesaat di memori browser untuk dekripsi private JWK dan langsung dibersihkan."
                }
                autoComplete="off"
                value={keyPassword}
                onChange={(e) => setKeyPassword(e.target.value)}
                rightSlot={
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? t.auth.hidePassword : t.auth.showPassword}
                    className="flex h-9 w-9 items-center justify-center rounded-[8px] text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)] cursor-pointer"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Eye className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                }
              />

              {/* Step 3: Morph Sign Action Button */}
              <div className="space-y-3 border-t border-[var(--border-subtle)] pt-4">
                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  loading={signing}
                  loadingLabel={signingStage ?? (isEn ? "Signing…" : "Menandatangani…")}
                  success={Boolean(signedOutput && !signing)}
                  successLabel={isEn ? "Document Signed" : "Dokumen Ditandatangani"}
                  disabled={!selectedFile || !activeSskey || !keyPassword}
                  leftIcon={<FileSignature className="h-4 w-4" />}
                  className="w-full"
                >
                  {isEn ? "Sign Document Locally" : "Tandatangani Dokumen Lokal"}
                </Button>

                <p className="flex items-center justify-center gap-1.5 text-xs text-[var(--text-muted)]">
                  <Lock className="h-3.5 w-3.5 shrink-0 text-[var(--status-valid)]" aria-hidden="true" />
                  <span>
                    {isEn
                      ? "Private key & document never leave this device"
                      : "Private key & dokumen tidak pernah keluar dari perangkat"}
                  </span>
                </p>
              </div>
            </div>
          </SectionPanel>
        </div>
      </form>
    </div>
  );
}
