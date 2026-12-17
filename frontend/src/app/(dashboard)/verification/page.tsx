"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import {
  CheckCircle2,
  Cpu,
  KeyRound,
  Search,
  ShieldAlert,
  ShieldCheck,
  Upload,
} from "lucide-react";
import type { PublicKeyRecord } from "@/types/api";
import type { PublicECJwk } from "@/types/crypto";
import type { PublicKeyTrustStatus, VerificationReport } from "@/types/signature";
import { readFileAsUint8Array } from "@/lib/crypto/hash";
import { parsePublicKeyInput } from "@/lib/crypto/key-import-export";
import { formatFingerprintShort } from "@/lib/crypto/fingerprint";
import { verifyDocumentSignature } from "@/lib/crypto/verification";
import { listPublicKeys } from "@/lib/api/keys";
import { isAbortError } from "@/lib/api/client";
import { saveVerificationReport } from "@/lib/api/verification";
import { formatTimestamp } from "@/lib/utils/format";
import { useApp } from "@/components/providers/app-provider";
import { FingerprintGlyph } from "@/components/crypto-art/fingerprint-glyph";
import { HashBlocks } from "@/components/crypto-art/hash-blocks";
import { SegmentedControl } from "@/components/motion/segmented-control";
import {
  VerificationSeal,
  type VerificationSealState,
} from "@/components/motion/verification-seal";
import { DocumentDropzone } from "@/components/signing/document-dropzone";
import { MetaBadge, StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { SectionPanel, SurfaceCard } from "@/components/ui/card";
import { CopyButton } from "@/components/ui/copy-button";
import { Textarea } from "@/components/ui/input";
import { APPLE_EASE, EXIT_FAST, INSTANT_TRANSITION, useMotionAllowed } from "@/lib/motion/presets";

/**
 * Verification Experience (/verification)
 * Features SecureSign's Signature Element: Chronograph-Grade Verification Seal
 * that morphs ONLY after actual client-side Web Crypto API verification resolves.
 */
export default function VerificationPage() {
  const router = useRouter();
  const { user, setInspectedSignature, locale, t, pushToast } = useApp();
  const isEn = locale === "en";
  const motionAllowed = useMotionAllowed();

  const [docFile, setDocFile] = useState<File | null>(null);
  const [sigFile, setSigFile] = useState<File | null>(null);
  const [sigText, setSigText] = useState("");

  const [keyMode, setKeyMode] = useState<"directory" | "manual">("directory");
  const [directoryKeys, setDirectoryKeys] = useState<PublicKeyRecord[]>([]);
  const [keySearch, setKeySearch] = useState("");
  const [debouncedKeySearch, setDebouncedKeySearch] = useState("");
  const [selectedKeyId, setSelectedKeyId] = useState<number | null>(null);
  const [manualJwkText, setManualJwkText] = useState("");

  const [verifying, setVerifying] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [report, setReport] = useState<VerificationReport | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedKeySearch(keySearch), 250);
    return () => clearTimeout(timer);
  }, [keySearch]);

  useEffect(() => {
    const controller = new AbortController();
    listPublicKeys(
      { q: debouncedKeySearch.trim() || undefined },
      { signal: controller.signal }
    )
      .then((list) => {
        setDirectoryKeys(list);
        setSelectedKeyId((prev) => {
          if (prev !== null && list.some((k) => k.id === prev)) return prev;
          return list.length > 0 ? list[0].id : null;
        });
      })
      .catch((err) => {
        if (!isAbortError(err)) setDirectoryKeys([]);
      });
    return () => controller.abort();
  }, [debouncedKeySearch]);

  const handleSignatureFileSelected = async (file: File | null) => {
    setSigFile(file);
    setReport(null);
    if (!file) {
      setSigText("");
      return;
    }
    setSigText(await file.text());
  };

  const handleStartVerification = async () => {
    setError(null);
    setReport(null);

    if (!docFile) {
      setError(t.verification.errNoDoc);
      return;
    }
    if (!sigText.trim()) {
      setError(t.verification.errNoSig);
      return;
    }

    let trustedPublicJwk: PublicECJwk;
    let trustStatus: PublicKeyTrustStatus;
    let matchedKeyId: number | null = null;

    if (keyMode === "directory") {
      const selectedRecord = directoryKeys.find((k) => k.id === selectedKeyId);
      if (!selectedRecord) {
        setError(t.verification.errNoKey);
        return;
      }
      trustedPublicJwk = selectedRecord.public_jwk;
      trustStatus = selectedRecord.status;
      matchedKeyId = selectedRecord.id;
    } else {
      try {
        trustedPublicJwk = await parsePublicKeyInput(manualJwkText);
        trustStatus = "UNREGISTERED";
      } catch (err) {
        setReport({
          status: "INDETERMINATE",
          mathematicalValid: false,
          hashMatches: false,
          selectedKeyMatchesSignatureKey: false,
          publicKeyTrustStatus: "UNREGISTERED",
          failureCode: "INVALID_PUBLIC_KEY",
          reasons: [err instanceof Error ? err.message : "Invalid public JWK JSON."],
          documentName: docFile.name,
          actualSha256: "",
          actualSha256Base64: "",
          expectedSha256: "",
          selectedFingerprint: "",
          signatureFingerprint: "",
          claimedSignerName: "",
          claimedSignerEmail: "",
          claimedSignedAt: "",
        });
        return;
      }
    }

    setVerifying(true);
    try {
      const fileBytes = await readFileAsUint8Array(docFile);
      const result = await verifyDocumentSignature({
        fileBytes,
        fileName: docFile.name,
        signatureJsonText: sigText,
        trustedPublicJwk,
        publicKeyTrustStatus: trustStatus,
      });

      setReport(result);

      if (result.signatureFile) {
        setInspectedSignature(result.signatureFile);
      }

      pushToast({
        tone: result.status === "VALID" ? "success" : "error",
        title: t.status[result.status],
        description: result.documentName,
      });

      if (user) {
        try {
          await saveVerificationReport({
            public_key_id: matchedKeyId,
            document_name: result.documentName,
            expected_sha256: result.expectedSha256,
            actual_sha256: result.actualSha256,
            result: result.status,
            failure_code: result.failureCode,
          });
        } catch {
          // Keep authentic client-side Web Crypto verification result intact
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unexpected verification error.");
    } finally {
      setVerifying(false);
    }
  };

  const sealState: VerificationSealState = verifying
    ? "verifying"
    : report
      ? report.status
      : "idle";

  const selectedDirRecord = directoryKeys.find((k) => k.id === selectedKeyId) ?? null;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-[-0.025em] text-[var(--text-primary)] sm:text-[28px]">
            {isEn ? "Signature Verification" : "Verifikasi Tanda Tangan"}
          </h1>
          <p className="text-sm text-[var(--text-secondary)]">
            {isEn
              ? "Validate document integrity and ECDSA P-256 signature authenticity locally via Web Crypto API."
              : "Validasi keutuhan dokumen dan keaslian tanda tangan ECDSA P-256 secara lokal melalui Web Crypto API."}
          </p>
        </div>
        <MetaBadge tone="neutral" mono>
          SHA-256 · ECDSA P-256 · RFC 7638
        </MetaBadge>
      </div>

      <AnimatePresence>
        {error && (
          <motion.div
            key="verify-err"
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

      {/* Split Workspace: Inputs (6 cols) | Verification Seal & Diagnostics (6 cols) */}
      <div className="grid items-start gap-6 lg:grid-cols-12">
        {/* LEFT: Verification Inputs */}
        <div className="space-y-5 lg:col-span-6">
          <SectionPanel
            specular
            title={isEn ? "Verification Inputs" : "Input Verifikasi"}
            description={
              isEn
                ? "Provide the original document, detached signature JSON, and signer public key."
                : "Sediakan dokumen asli, file detached signature JSON, dan public key penandatangan."
            }
          >
            <div className="space-y-5">
              {/* 1. Original Document */}
              <DocumentDropzone
                label={isEn ? "1. Original Document" : "1. Dokumen Asli"}
                selectedFile={docFile}
                onFileSelected={(file) => {
                  setDocFile(file);
                  setReport(null);
                  setError(null);
                }}
                compact
              />

              {/* 2. Detached Signature JSON */}
              <div className="space-y-2 border-t border-[var(--border-subtle)] pt-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label
                    htmlFor="verify-sig-json"
                    className="text-xs font-medium text-[var(--text-secondary)]"
                  >
                    {isEn ? "2. Detached Signature (.sig.json)" : "2. File Tanda Tangan (.sig.json)"}
                  </label>
                  <label className="inline-flex min-h-8 items-center gap-1.5 rounded-[8px] border border-[var(--border-default)] bg-[var(--bg-subtle)] px-2.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer">
                    <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{sigFile ? sigFile.name : isEn ? "Load .sig.json" : "Muat .sig.json"}</span>
                    <input
                      type="file"
                      accept=".json,.sig.json"
                      className="sr-only"
                      onChange={(e) => void handleSignatureFileSelected(e.target.files?.[0] ?? null)}
                    />
                  </label>
                </div>

                <Textarea
                  id="verify-sig-json"
                  rows={4}
                  className="font-mono text-xs"
                  placeholder='{"format":"securesign-detached-signature", ...}'
                  value={sigText}
                  onChange={(e) => {
                    setSigText(e.target.value);
                    setReport(null);
                  }}
                />
              </div>

              {/* 3. Public Key Source */}
              <div className="space-y-3 border-t border-[var(--border-subtle)] pt-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-medium text-[var(--text-secondary)]">
                    {isEn ? "3. Trusted Public Key" : "3. Public Key Penandatangan"}
                  </span>
                  <SegmentedControl
                    layoutId="verify-key-mode-thumb"
                    ariaLabel={isEn ? "Public key source" : "Sumber public key"}
                    size="sm"
                    value={keyMode}
                    onChange={(v) => {
                      setKeyMode(v);
                      setReport(null);
                    }}
                    options={[
                      { value: "directory", label: isEn ? "Directory" : "Direktori" },
                      { value: "manual", label: isEn ? "Paste JWK" : "Tempel JWK" },
                    ]}
                  />
                </div>

                {keyMode === "directory" ? (
                  <div className="space-y-2.5">
                    <div className="relative">
                      <Search
                        className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
                        aria-hidden="true"
                      />
                      <input
                        type="search"
                        value={keySearch}
                        onChange={(e) => setKeySearch(e.target.value)}
                        placeholder={isEn ? "Filter directory keys…" : "Cari kunci di direktori…"}
                        className="min-h-10 w-full rounded-[10px] border border-[var(--border-default)] bg-[var(--glass-input-bg)] pr-3 pl-9 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
                      />
                    </div>

                    {directoryKeys.length > 0 ? (
                      <select
                        aria-label={isEn ? "Select registered public key" : "Pilih public key terdaftar"}
                        value={selectedKeyId ?? ""}
                        onChange={(e) => {
                          setSelectedKeyId(Number(e.target.value));
                          setReport(null);
                        }}
                        className="min-h-11 sm:min-h-10 w-full rounded-[10px] border border-[var(--border-default)] bg-[var(--glass-input-bg)] px-3 text-sm text-[var(--text-primary)]"
                      >
                        {directoryKeys.map((k) => (
                          <option key={k.id} value={k.id}>
                            {k.key_name} ({k.status}) — {formatFingerprintShort(k.fingerprint_sha256)}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <p className="surface-recessed rounded-[10px] px-3.5 py-3 text-xs text-[var(--text-muted)]">
                        {isEn
                          ? "No directory keys loaded. Switch to Paste JWK to verify offline."
                          : "Tidak ada kunci direktori. Beralih ke Tempel JWK untuk verifikasi offline."}
                      </p>
                    )}

                    {selectedDirRecord && (
                      <div className="surface-recessed flex items-center gap-3 rounded-[10px] p-3">
                        <FingerprintGlyph
                          fingerprint={selectedDirRecord.fingerprint_sha256}
                          status={selectedDirRecord.status === "REVOKED" ? "REVOKED" : "ACTIVE"}
                          size={34}
                        />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-xs font-semibold text-[var(--text-primary)]">
                            {selectedDirRecord.key_name}
                          </p>
                          <p className="truncate font-mono text-xs text-[var(--text-muted)]">
                            {selectedDirRecord.fingerprint_sha256.slice(0, 24)}…
                          </p>
                        </div>
                        <StatusBadge
                          status={selectedDirRecord.status === "REVOKED" ? "REVOKED" : "ACTIVE"}
                        />
                      </div>
                    )}
                  </div>
                ) : (
                  <Textarea
                    rows={5}
                    className="font-mono text-xs"
                    placeholder='{"kty":"EC","crv":"P-256","x":"...","y":"..."}'
                    value={manualJwkText}
                    onChange={(e) => {
                      setManualJwkText(e.target.value);
                      setReport(null);
                    }}
                  />
                )}
              </div>

              {/* Verify Action */}
              <div className="border-t border-[var(--border-subtle)] pt-4">
                <Button
                  variant="primary"
                  size="lg"
                  loading={verifying}
                  loadingLabel={isEn ? "Verifying locally…" : "Memverifikasi lokal…"}
                  leftIcon={<ShieldCheck className="h-4 w-4" />}
                  onClick={() => void handleStartVerification()}
                  className="w-full"
                >
                  {isEn ? "Verify Cryptographically" : "Verifikasi Secara Kriptografis"}
                </Button>
              </div>
            </div>
          </SectionPanel>
        </div>

        {/* RIGHT: Cryptographic Verification Seal & Detailed Diagnostics */}
        <div className="lg:col-span-6">
          <SurfaceCard elevated specular className="p-6 sm:p-7">
            <div className="flex flex-col items-center border-b border-[var(--border-subtle)] pb-6 text-center">
              <VerificationSeal
                state={sealState}
                label={
                  sealState === "idle"
                    ? isEn
                      ? "AWAITING INPUT"
                      : "MENUNGGU INPUT"
                    : sealState === "verifying"
                      ? isEn
                        ? "COMPUTING ECDSA"
                        : "MEMVERIFIKASI"
                      : t.status[sealState]
                }
              />

              <h2 className="mt-4 text-lg font-semibold tracking-[-0.015em] text-[var(--text-primary)]">
                {!report
                  ? isEn
                    ? "Ready to verify document authenticity"
                    : "Siap memverifikasi keaslian dokumen"
                  : report.status === "VALID"
                    ? isEn
                      ? "Signature & Document Integrity Verified"
                      : "Tanda Tangan & Keutuhan Dokumen Valid"
                    : report.status === "INVALID"
                      ? isEn
                        ? "Verification Failed — Integrity Mismatch"
                        : "Verifikasi Gagal — Integritas Tidak Cocok"
                      : isEn
                        ? "Verification Indeterminate"
                        : "Status Verifikasi Tidak Dapat Dipastikan"}
              </h2>

              <p className="mt-1 max-w-md text-xs leading-relaxed text-[var(--text-secondary)]">
                {!report
                  ? isEn
                    ? "The cryptographic seal unlocks only after Web Crypto API verifies both the raw SHA-256 digest and the ECDSA P-256 signature."
                    : "Segel kriptografi hanya akan mengunci setelah Web Crypto API selesai memeriksa digest SHA-256 dan tanda tangan ECDSA P-256."
                  : report.reasons[0] ??
                    (report.status === "VALID"
                      ? isEn
                        ? "Exact raw file bytes match the signed SHA-256 digest and ECDSA P-256 signature."
                        : "Byte mentah dokumen cocok 100% dengan hash SHA-256 dan tanda tangan ECDSA P-256."
                      : "")}
              </p>
            </div>

            {/* Detailed Verification Breakdown */}
            <AnimatePresence mode="wait">
              {report ? (
                <motion.div
                  key={`report-${report.status}-${report.actualSha256}`}
                  initial={motionAllowed ? { opacity: 0, y: 8 } : false}
                  animate={{ opacity: 1, y: 0 }}
                  exit={motionAllowed ? { opacity: 0 } : undefined}
                  transition={motionAllowed ? { duration: 0.24, ease: APPLE_EASE } : INSTANT_TRANSITION}
                  className="mt-5 space-y-4"
                >
                  {/* 3 Boolean Checks Strip */}
                  <div className="grid gap-2.5 sm:grid-cols-3">
                    {[
                      {
                        label: isEn ? "SHA-256 Hash" : "Hash SHA-256",
                        ok: report.hashMatches,
                      },
                      {
                        label: "ECDSA P-256",
                        ok: report.mathematicalValid,
                      },
                      {
                        label: isEn ? "Key Match" : "Kecocokan Kunci",
                        ok: report.selectedKeyMatchesSignatureKey,
                      },
                    ].map((chk) => (
                      <div
                        key={chk.label}
                        className="surface-recessed flex items-center justify-between gap-2 rounded-[10px] px-3 py-2.5 text-xs"
                      >
                        <span className="font-medium text-[var(--text-secondary)]">
                          {chk.label}
                        </span>
                        {chk.ok ? (
                          <CheckCircle2
                            className="h-4 w-4 shrink-0 text-[var(--status-valid)]"
                            aria-label="Passed"
                          />
                        ) : (
                          <ShieldAlert
                            className="h-4 w-4 shrink-0 text-[var(--status-invalid)]"
                            aria-label="Failed"
                          />
                        )}
                      </div>
                    ))}
                  </div>

                  {/* Expected vs Actual SHA-256 Diff Highlighting */}
                  {report.expectedSha256 && (
                    <div className="surface-recessed space-y-3 rounded-[12px] p-4">
                      <div>
                        <div className="mb-1 flex items-center justify-between gap-2">
                          <span className="text-xs font-medium text-[var(--text-muted)]">
                            {isEn ? "Expected SHA-256 (from Signature)" : "SHA-256 Harapan (dari Tanda Tangan)"}
                          </span>
                          <CopyButton value={report.expectedSha256} size="icon" />
                        </div>
                        <HashBlocks value={report.expectedSha256} />
                      </div>

                      <div className="border-t border-[var(--border-subtle)] pt-3">
                        <div className="mb-1 flex items-center justify-between gap-2">
                          <span className="text-xs font-medium text-[var(--text-muted)]">
                            {isEn ? "Actual SHA-256 (computed from Document)" : "SHA-256 Aktual (dihitung dari Dokumen)"}
                          </span>
                          <CopyButton value={report.actualSha256} size="icon" />
                        </div>
                        <HashBlocks
                          value={report.actualSha256}
                          compareWith={report.expectedSha256}
                        />
                      </div>
                    </div>
                  )}

                  {/* Trust Status & Signer Metadata */}
                  <div className="surface-recessed space-y-2 rounded-[12px] p-4 text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[var(--text-muted)]">
                        {isEn ? "Public Key Directory Status" : "Status Public Key di Direktori"}
                      </span>
                      <StatusBadge status={report.publicKeyTrustStatus} />
                    </div>
                    {report.claimedSignerName && (
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-[var(--text-muted)]">
                          {isEn ? "Claimed Signer" : "Klaim Penandatangan"}
                        </span>
                        <span className="font-medium text-[var(--text-primary)]">
                          {report.claimedSignerName}
                          {report.claimedSignerEmail ? ` (${report.claimedSignerEmail})` : ""}
                        </span>
                      </div>
                    )}
                    {report.claimedSignedAt && (
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-[var(--text-muted)]">
                          {isEn ? "Client Timestamp" : "Waktu Penandatanganan"}
                        </span>
                        <span className="font-mono text-[var(--text-secondary)]">
                          {formatTimestamp(report.claimedSignedAt)}
                        </span>
                      </div>
                    )}
                    {report.failureCode && (
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-[var(--text-muted)]">
                          {isEn ? "Diagnostic Code" : "Kode Diagnostik"}
                        </span>
                        <MetaBadge tone="invalid" mono>
                          {report.failureCode}
                        </MetaBadge>
                      </div>
                    )}
                  </div>

                  {/* Additional Diagnostic Reasons */}
                  {report.reasons.length > 1 && (
                    <ul className="space-y-1.5 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-recessed)] p-3.5 text-xs text-[var(--text-secondary)]">
                      {report.reasons.map((r, i) => (
                        <li key={i} className="leading-relaxed">
                          • {r}
                        </li>
                      ))}
                    </ul>
                  )}

                  {report.signatureFile && (
                    <div className="flex justify-end pt-1">
                      <Button
                        variant="secondary"
                        size="sm"
                        leftIcon={<Cpu className="h-3.5 w-3.5" />}
                        onClick={() => router.push("/inspector")}
                      >
                        {isEn ? "Inspect Signature Components" : "Inspeksi Komponen Tanda Tangan"}
                      </Button>
                    </div>
                  )}
                </motion.div>
              ) : (
                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  <div className="surface-recessed flex items-start gap-3 rounded-[12px] p-3.5 text-xs">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[9px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--accent-text)]">
                      <KeyRound className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <p className="font-semibold text-[var(--text-primary)]">
                        {isEn ? "Authentication" : "Autentikasi"}
                      </p>
                      <p className="mt-1 leading-relaxed text-[var(--text-muted)]">
                        {isEn
                          ? "Confirms the signature was produced by the matching ECDSA P-256 private key."
                          : "Membuktikan tanda tangan dibuat dengan private key ECDSA P-256 yang sesuai."}
                      </p>
                    </div>
                  </div>
                  <div className="surface-recessed flex items-start gap-3 rounded-[12px] p-3.5 text-xs">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[9px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--status-valid)]">
                      <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <p className="font-semibold text-[var(--text-primary)]">
                        {isEn ? "Byte-Level Integrity" : "Integritas Tingkat Byte"}
                      </p>
                      <p className="mt-1 leading-relaxed text-[var(--text-muted)]">
                        {isEn
                          ? "Even a single modified byte alters the SHA-256 digest and fails verification."
                          : "Perubahan satu byte saja akan mengubah digest SHA-256 dan menggagalkan verifikasi."}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </AnimatePresence>
          </SurfaceCard>
        </div>
      </div>
    </div>
  );
}
