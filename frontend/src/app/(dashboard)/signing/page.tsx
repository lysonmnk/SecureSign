"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  Cpu,
  Download,
  Eye,
  EyeOff,
  FileSignature,
  KeyRound,
  Lock,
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
import { downloadJsonFile, formatBytes } from "@/lib/utils/format";
import { useApp } from "@/components/providers/app-provider";
import { MissionProgress } from "@/components/signing/mission-progress";
import { DocumentDropzone } from "@/components/signing/document-dropzone";
import { CryptoValueCard } from "@/components/inspector/crypto-value-card";
import { SecureSignMascot, type MascotMood } from "@/components/mascots/securesign-mascot";
import { GlassButton } from "@/components/ui/arcade-button";
import { GlassPanel } from "@/components/ui/arcade-card";
import { PixelBadge } from "@/components/ui/pixel-badge";

export default function SigningPage() {
  const router = useRouter();
  const { user, localVaultKeys, setInspectedSignature, t, pushToast, playSound } = useApp();

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [fileBytes, setFileBytes] = useState<Uint8Array | null>(null);
  const [docHash, setDocHash] = useState<DocumentHashResult | null>(null);
  const [hashingFile, setHashingFile] = useState(false);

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
    setHashingFile(true);
    try {
      const bytes = await readFileAsUint8Array(file);
      const digest = await hashDocumentBytes(bytes);
      setFileBytes(bytes);
      setDocHash(digest);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to read document bytes.");
    } finally {
      setHashingFile(false);
    }
  };

  const activeSskey: EncryptedSskeyFile | null =
    uploadedSskey ??
    localVaultKeys.find((k) => k.fingerprint === selectedVaultFingerprint)?.sskey ??
    null;

  const currentStep = signedOutput
    ? 4
    : signing
      ? 3
      : activeSskey && keyPassword.length > 0
        ? 3
        : activeSskey
          ? 2
          : selectedFile
            ? 1
            : 0;

  const slimeMood: MascotMood =
    hashingFile || signing
      ? "working"
      : error
        ? "warning"
        : signedOutput
          ? "happy"
          : "idle";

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
      setError(t.signing.errStep3);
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

      playSound("sign");
      pushToast({
        tone: "success",
        title: t.signing.signatureReady,
        description: output.signatureFile.document.file_name,
      });
      setKeyPassword("");
    } catch (err) {
      playSound("error");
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
    playSound("download");
  };

  return (
    <div className="space-y-6 pt-3">
      {/* Compact Overflowing Crystal Header: Giant 3D Document Seal (160px) + Oversized Hash Slime (208px) */}
      <div className="group relative mt-2 overflow-visible rounded-3xl p-5 sm:p-6">
        <div
          aria-hidden="true"
          className="glass-crystal-shell bg-gradient-to-r from-[#C9F34A]/18 via-transparent to-[#45DDF5]/14"
        />
        <div className="relative z-10 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/props/voxel-document-seal.png"
              alt="3D Voxel Digital Document and Signature Seal"
              className="animate-float-gentle -my-8 -ml-2 hidden h-36 w-36 shrink-0 object-contain drop-shadow-[0_18px_24px_rgba(3,10,24,0.48)] sm:block lg:h-40 lg:w-40"
            />
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="voxel-page-title">
                  {t.signing.title}
                </h1>
                <PixelBadge tone="cyan">{t.common.zeroUpload}</PixelBadge>
              </div>
              <p className="mt-1.5 max-w-lg text-sm text-[var(--text-secondary)]">
                {t.signing.subtitle}
              </p>
            </div>
          </div>
          <div className="relative lg:-my-10">
            <SecureSignMascot
              character="hash-slime"
              mood={slimeMood}
              size="lg"
              className="max-w-lg"
            />
          </div>
        </div>
      </div>

      <MissionProgress steps={t.signing.steps} currentStep={currentStep} />

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-[var(--status-invalid)] bg-[var(--status-invalid-bg)] px-4 py-3 text-sm text-[var(--status-invalid)]"
        >
          {error}
        </div>
      )}

      <form onSubmit={handleSignDocument} className="space-y-6">
        {/* STEP 01 */}
        <GlassPanel title={t.signing.step1Title} subtitle={t.signing.step1Sub} accent="blue">
          <DocumentDropzone
            label={t.signing.docLabel}
            selectedFile={selectedFile}
            onFileSelected={handleFileSelected}
          />
          {docHash && selectedFile && (
            <div className="mt-4">
              <CryptoValueCard
                label={t.signing.computedHash}
                sublabel={`${formatBytes(docHash.byteLength)} ${t.signing.rawBytes}`}
                value={docHash.hex}
                accentClass="text-[var(--accent-lime)]"
              />
            </div>
          )}
        </GlassPanel>

        {/* STEP 02 */}
        <GlassPanel
          title={t.signing.step2Title}
          subtitle={t.signing.step2Sub}
          accent="gold"
          headerRight={
            <Link href="/keys" className="font-mono text-xs text-[var(--accent-gold)] hover:underline">
              {t.signing.openVault}
            </Link>
          }
        >
          <div className="space-y-4">
            {localVaultKeys.length > 0 && (
              <div className="space-y-2">
                <span className="block font-display-heading text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                  {t.signing.vaultKeysLabel}
                </span>
                <div className="grid gap-3 sm:grid-cols-2">
                  {localVaultKeys.map((entry) => {
                    const isSelected = !uploadedSskey && selectedVaultFingerprint === entry.fingerprint;
                    return (
                      <button
                        key={entry.fingerprint}
                        type="button"
                        onClick={() => {
                          setUploadedSskey(null);
                          setUploadedSskeyName("");
                          setSelectedVaultFingerprint(entry.fingerprint);
                        }}
                        className={`rounded-xl border p-3.5 text-left transition-all cursor-pointer ${
                          isSelected
                            ? "glass-surface-elevated border-[#FFD15A]"
                            : "glass-surface-subtle hover:border-[var(--accent-cyan)]"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-display-heading text-sm font-bold text-[var(--text-primary)]">
                            {entry.keyName}
                          </span>
                          <PixelBadge tone={isSelected ? "gold" : "neutral"}>
                            {isSelected ? t.signing.selectedTag : "ECDSA P-256"}
                          </PixelBadge>
                        </div>
                        <code className="mt-1.5 block font-mono text-[11px] text-[var(--accent-cyan)]">
                          {formatFingerprintShort(entry.fingerprint)}
                        </code>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="glass-surface-subtle rounded-xl border-dashed p-4">
              <label
                htmlFor="signing-sskey-upload"
                className="flex items-center gap-2 font-display-heading text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]"
              >
                <KeyRound className="h-4 w-4 text-[var(--accent-gold)]" aria-hidden="true" />
                {t.signing.uploadSskeyLabel}
              </label>
              <input
                id="signing-sskey-upload"
                type="file"
                accept=".sskey,.json"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  setError(null);
                  try {
                    const parsed = parseEncryptedSskeyJson(await file.text());
                    setUploadedSskey(parsed);
                    setUploadedSskeyName(file.name);
                  } catch (err) {
                    setUploadedSskey(null);
                    setError(err instanceof Error ? err.message : "Invalid .sskey file.");
                  }
                }}
                className="mt-2.5 w-full text-xs text-[var(--text-secondary)] file:mr-3 file:rounded-lg file:border-0 file:bg-[#FFD15A] file:px-3 file:py-1.5 file:font-semibold file:text-[#070B18]"
              />
              {uploadedSskeyName && (
                <p className="mt-2 font-mono text-xs text-[var(--status-valid)]">
                  {t.signing.loadedSskeyPrefix} {uploadedSskeyName}
                </p>
              )}
            </div>
          </div>
        </GlassPanel>

        {/* STEP 03 & 04 */}
        <GlassPanel title={t.signing.step3Title} subtitle={t.signing.step3Sub} accent="purple">
          <div className="grid gap-4 sm:grid-cols-12 sm:items-end">
            <div className="space-y-1.5 sm:col-span-8">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="signing-key-password"
                  className="flex items-center gap-1.5 font-display-heading text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]"
                >
                  <Lock className="h-3.5 w-3.5 text-[var(--accent-violet)]" aria-hidden="true" />
                  {t.signing.passLabel}
                </label>
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="inline-flex items-center gap-1 font-mono text-[11px] text-[var(--accent-cyan)] hover:underline cursor-pointer"
                >
                  {showPassword ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                  {showPassword ? t.auth.hidePassword : t.auth.showPassword}
                </button>
              </div>
              <input
                id="signing-key-password"
                type={showPassword ? "text" : "password"}
                placeholder={t.signing.passPlaceholder}
                value={keyPassword}
                onChange={(e) => setKeyPassword(e.target.value)}
                style={{ background: "var(--glass-input-bg)" }}
                className="w-full rounded-xl border border-[var(--glass-border)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-cyan)] focus:outline-none"
              />
            </div>

            <div className="sm:col-span-4">
              <GlassButton
                type="submit"
                variant="lime"
                size="lg"
                pixelText
                loading={signing}
                disabled={!selectedFile || !activeSskey || !keyPassword}
                leftIcon={<FileSignature className="h-4 w-4" />}
                className="w-full"
              >
                {t.signing.signButton}
              </GlassButton>
            </div>
          </div>

          {signingStage && (
            <div
              role="status"
              className="mt-4 rounded-xl border border-[var(--accent-cyan)]/60 bg-[var(--accent-cyan)]/10 px-3.5 py-2.5 font-mono text-xs text-[var(--accent-cyan)]"
            >
              ▶ {signingStage}
            </div>
          )}
        </GlassPanel>
      </form>

      {/* STEP 05 + Pixel Frog Courier */}
      {signedOutput && (
        <GlassPanel
          title={t.signing.step5Title}
          subtitle={t.signing.step5Sub}
          accent="lime"
          headerRight={
            <div className="flex flex-wrap gap-2">
              <GlassButton
                variant="lime"
                size="sm"
                pixelText
                leftIcon={<Download className="h-4 w-4" />}
                onClick={handleDownloadSignature}
              >
                {t.signing.downloadButton}
              </GlassButton>
              <GlassButton
                variant="cyan"
                size="sm"
                pixelText
                leftIcon={<Cpu className="h-4 w-4" />}
                onClick={() => router.push("/inspector")}
              >
                {t.signing.inspectButton}
              </GlassButton>
            </div>
          }
        >
          <div className="mb-4 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2.5 rounded-xl border border-[var(--status-valid)]/70 bg-[var(--status-valid-bg)] px-3.5 py-2.5 text-xs text-[var(--text-primary)]">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--status-valid)]" aria-hidden="true" />
              <span>
                <strong>{t.signing.signatureReady}</strong> {signedOutput.signatureFile.document.file_name} ·{" "}
                {backendSaveNote}
              </span>
            </div>
            <SecureSignMascot character="pixel-frog" mood="happy" size="sm" className="max-w-sm" />
          </div>

          <div className="grid gap-3 md:grid-cols-2">
            <CryptoValueCard
              label="Document SHA-256 (Hex)"
              value={signedOutput.hash.hex}
              accentClass="text-[var(--status-valid)]"
            />
            <CryptoValueCard
              label="Public Key Fingerprint (RFC 7638)"
              value={signedOutput.signatureFile.signer.public_key_fingerprint}
              accentClass="text-[var(--accent-gold)]"
            />
            <CryptoValueCard
              label="Signature Component r (Base64)"
              sublabel="32 bytes"
              value={signedOutput.components.rBase64}
              accentClass="text-[var(--accent-cyan)]"
            />
            <CryptoValueCard
              label="Signature Component s (Base64)"
              sublabel="32 bytes"
              value={signedOutput.components.sBase64}
              accentClass="text-[var(--accent-violet)]"
            />
          </div>
        </GlassPanel>
      )}
    </div>
  );
}
