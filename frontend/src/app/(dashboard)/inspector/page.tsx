"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { ChevronDown, Cpu, FileSignature, ShieldCheck, Upload, X } from "lucide-react";
import type { DetachedSignatureFile } from "@/types/signature";
import { base64ToBytes, bytesToBase64, bytesToHex, hexToBytes } from "@/lib/crypto/encoding";
import { computePublicKeyFingerprint } from "@/lib/crypto/fingerprint";
import { parseDetachedSignatureJson } from "@/lib/crypto/signature-format";
import { cn, formatBytes, formatTimestamp } from "@/lib/utils/format";
import { useApp } from "@/components/providers/app-provider";
import { FingerprintGlyph } from "@/components/crypto-art/fingerprint-glyph";
import { HashBlocks, JwkSyntaxView } from "@/components/crypto-art/hash-blocks";
import { SegmentedControl } from "@/components/motion/segmented-control";
import { StaggerGroup, StaggerItem } from "@/components/motion/stagger";
import { MetaBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState, SectionPanel, SurfaceCard } from "@/components/ui/card";
import { CopyButton } from "@/components/ui/copy-button";
import { Textarea } from "@/components/ui/input";
import { APPLE_EASE, EXIT_FAST, INSTANT_TRANSITION, useMotionAllowed } from "@/lib/motion/presets";

/**
 * Crypto Inspector (/inspector)
 * Technical transparency for SHA-256 digest, ECDSA r & s (32B each), Public Key Q(x,y),
 * and RFC 7638 fingerprint with Shared-Element Hex/Base64 toggle & Staggered reveal.
 */
export default function InspectorPage() {
  const { inspectedSignature, setInspectedSignature, locale, t } = useApp();
  const isEn = locale === "en";
  const motionAllowed = useMotionAllowed();

  const [selectedSigName, setSelectedSigName] = useState("");
  const [rawJsonInput, setRawJsonInput] = useState("");
  const [parseError, setParseError] = useState<string | null>(null);
  const [computedFingerprint, setComputedFingerprint] = useState<string>("");
  const [encodingView, setEncodingView] = useState<"hex" | "base64">("hex");
  const [showRawJson, setShowRawJson] = useState(false);

  const activeSignature: DetachedSignatureFile | null = inspectedSignature;

  useEffect(() => {
    if (!activeSignature) {
      setComputedFingerprint("");
      return;
    }
    computePublicKeyFingerprint(activeSignature.public_key)
      .then((fp) => setComputedFingerprint(fp))
      .catch(() => setComputedFingerprint(""));
  }, [activeSignature]);

  const derived = useMemo(() => {
    if (!activeSignature) return null;
    try {
      const hashBase64 = bytesToBase64(hexToBytes(activeSignature.document.sha256));
      const rHex = bytesToHex(base64ToBytes(activeSignature.signature.r_base64));
      const sHex = bytesToHex(base64ToBytes(activeSignature.signature.s_base64));
      const fullHex = bytesToHex(base64ToBytes(activeSignature.signature.value_base64));
      return { hashBase64, rHex, sHex, fullHex };
    } catch {
      return null;
    }
  }, [activeSignature]);

  const handleLoadJson = (text: string) => {
    setParseError(null);
    try {
      const parsed = parseDetachedSignatureJson(text);
      setInspectedSignature(parsed);
    } catch (err) {
      setParseError(err instanceof Error ? err.message : "Invalid detached signature JSON.");
    }
  };

  const handleClear = () => {
    setSelectedSigName("");
    setRawJsonInput("");
    setParseError(null);
    setInspectedSignature(null);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-[-0.025em] text-[var(--text-primary)] sm:text-[28px]">
            {isEn ? "Crypto Inspector" : "Inspektor Kriptografi"}
          </h1>
          <p className="text-sm text-[var(--text-secondary)]">
            {isEn
              ? "Inspect raw SHA-256 digests, ECDSA P-256 signature components (r, s), Public Key Q(x, y), and RFC 7638 thumbprints."
              : "Periksa digest SHA-256, komponen tanda tangan ECDSA P-256 (r, s), Public Key Q(x, y), dan fingerprint RFC 7638."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <SegmentedControl
            layoutId="inspector-encoding-thumb"
            ariaLabel={isEn ? "Display encoding" : "Format tampilan"}
            size="sm"
            value={encodingView}
            onChange={setEncodingView}
            options={[
              { value: "hex", label: "Hex" },
              { value: "base64", label: "Base64" },
            ]}
          />
          {activeSignature && (
            <Button
              variant="secondary"
              size="sm"
              leftIcon={<X className="h-3.5 w-3.5" />}
              onClick={handleClear}
            >
              {isEn ? "Clear" : "Bersihkan"}
            </Button>
          )}
        </div>
      </div>

      {/* Signature Loader Panel */}
      <SectionPanel
        specular
        title={isEn ? "Load Detached Signature (.sig.json)" : "Muat File Detached Signature (.sig.json)"}
        headerRight={
          <label className="inline-flex min-h-9 items-center gap-1.5 rounded-[9px] border border-[var(--border-default)] bg-[var(--bg-subtle)] px-3 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer">
            <Upload className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{selectedSigName || (isEn ? "Choose .sig.json" : "Pilih .sig.json")}</span>
            <input
              type="file"
              accept=".json,.sig.json"
              className="sr-only"
              onChange={async (e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                setSelectedSigName(file.name);
                const text = await file.text();
                setRawJsonInput(text);
                handleLoadJson(text);
              }}
            />
          </label>
        }
      >
        <div className="space-y-3">
          <Textarea
            rows={3}
            className="font-mono text-xs"
            placeholder={
              isEn
                ? "Paste a SecureSign detached signature JSON here to parse…"
                : "Tempel isi JSON detached signature SecureSign di sini…"
            }
            value={rawJsonInput}
            onChange={(e) => setRawJsonInput(e.target.value)}
          />
          <div className="flex flex-wrap items-center justify-between gap-2">
            {parseError ? (
              <p role="alert" className="text-xs font-medium text-[var(--status-invalid)]">
                {parseError}
              </p>
            ) : (
              <span className="text-xs text-[var(--text-muted)]">
                {activeSignature
                  ? `${activeSignature.document.file_name} (${formatBytes(activeSignature.document.size_bytes)})`
                  : isEn
                    ? "Sign or verify a document to inspect it here automatically."
                    : "Tandatangani atau verifikasi dokumen untuk langsung memeriksanya di sini."}
              </span>
            )}
            <Button
              variant="primary"
              size="sm"
              disabled={!rawJsonInput.trim()}
              onClick={() => handleLoadJson(rawJsonInput)}
            >
              {isEn ? "Parse JSON" : "Urai JSON"}
            </Button>
          </div>
        </div>
      </SectionPanel>

      {/* Staggered 4 Technical Cryptographic Blocks */}
      <AnimatePresence mode="wait">
        {activeSignature && derived ? (
          <motion.div
            key={`${activeSignature.document.sha256}-${activeSignature.signature.value_base64}`}
            initial={motionAllowed ? { opacity: 0 } : false}
            animate={{ opacity: 1 }}
            exit={motionAllowed ? { opacity: 0 } : undefined}
            transition={motionAllowed ? EXIT_FAST : INSTANT_TRANSITION}
            className="space-y-5"
          >
            <StaggerGroup className="grid gap-5 lg:grid-cols-2">
              {/* Block 1: Document Metadata & SHA-256 */}
              <StaggerItem index={0}>
                <SurfaceCard specular className="h-full space-y-4 p-5">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                      {isEn ? "Document & SHA-256 Digest" : "Dokumen & Digest SHA-256"}
                    </h2>
                    <MetaBadge tone="accent" mono>
                      256-bit
                    </MetaBadge>
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div className="surface-recessed rounded-[10px] p-3">
                      <span className="text-[var(--text-muted)]">
                        {isEn ? "Filename" : "Nama File"}
                      </span>
                      <p className="mt-1 truncate font-medium text-[var(--text-primary)]">
                        {activeSignature.document.file_name}
                      </p>
                    </div>
                    <div className="surface-recessed rounded-[10px] p-3">
                      <span className="text-[var(--text-muted)]">
                        {isEn ? "Size & Signed At" : "Ukuran & Waktu"}
                      </span>
                      <p className="mt-1 truncate font-mono text-[var(--text-primary)]">
                        {formatBytes(activeSignature.document.size_bytes)} ·{" "}
                        {formatTimestamp(activeSignature.metadata.signed_at)}
                      </p>
                    </div>
                  </div>

                  <div className="surface-recessed rounded-[10px] p-3.5">
                    <div className="mb-1.5 flex items-center justify-between gap-2">
                      <span className="text-xs font-medium text-[var(--text-muted)]">
                        SHA-256 ({encodingView.toUpperCase()})
                      </span>
                      <CopyButton
                        value={
                          encodingView === "hex"
                            ? activeSignature.document.sha256
                            : derived.hashBase64
                        }
                        label={t.common.copy}
                        copiedLabel={t.common.copied}
                      />
                    </div>
                    <HashBlocks
                      value={
                        encodingView === "hex"
                          ? activeSignature.document.sha256
                          : derived.hashBase64
                      }
                    />
                  </div>
                </SurfaceCard>
              </StaggerItem>

              {/* Block 2: ECDSA Signature Components (r, s) */}
              <StaggerItem index={1}>
                <SurfaceCard specular className="h-full space-y-4 p-5">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                      ECDSA P-256 Signature (r || s)
                    </h2>
                    <MetaBadge tone="valid" mono>
                      IEEE-P1363 · 64B
                    </MetaBadge>
                  </div>

                  <div className="surface-recessed rounded-[10px] p-3.5">
                    <div className="mb-1.5 flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-medium text-[var(--text-muted)]">
                        Component r (32 bytes · {encodingView.toUpperCase()})
                      </span>
                      <CopyButton
                        value={
                          encodingView === "hex"
                            ? derived.rHex
                            : activeSignature.signature.r_base64
                        }
                        size="icon"
                      />
                    </div>
                    <HashBlocks
                      value={
                        encodingView === "hex"
                          ? derived.rHex
                          : activeSignature.signature.r_base64
                      }
                    />
                  </div>

                  <div className="surface-recessed rounded-[10px] p-3.5">
                    <div className="mb-1.5 flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-medium text-[var(--text-muted)]">
                        Component s (32 bytes · {encodingView.toUpperCase()})
                      </span>
                      <CopyButton
                        value={
                          encodingView === "hex"
                            ? derived.sHex
                            : activeSignature.signature.s_base64
                        }
                        size="icon"
                      />
                    </div>
                    <HashBlocks
                      value={
                        encodingView === "hex"
                          ? derived.sHex
                          : activeSignature.signature.s_base64
                      }
                    />
                  </div>
                </SurfaceCard>
              </StaggerItem>

              {/* Block 3: Public Key Point Q(x, y) + Deterministic Glyph */}
              <StaggerItem index={2}>
                <SurfaceCard specular className="h-full space-y-4 p-5">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <FingerprintGlyph
                        fingerprint={computedFingerprint}
                        status="ACTIVE"
                        size={36}
                      />
                      <div>
                        <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                          Public Key Point Q (x, y)
                        </h2>
                        <p className="font-mono text-xs text-[var(--text-muted)]">
                          kty: {activeSignature.public_key.kty} · crv: {activeSignature.public_key.crv}
                        </p>
                      </div>
                    </div>
                    <CopyButton
                      value={JSON.stringify(activeSignature.public_key, null, 2)}
                      label="JWK"
                      copiedLabel={t.common.copied}
                    />
                  </div>

                  <div className="surface-recessed rounded-[10px] p-3.5">
                    <JwkSyntaxView
                      jwk={activeSignature.public_key as unknown as Record<string, unknown>}
                    />
                  </div>
                </SurfaceCard>
              </StaggerItem>

              {/* Block 4: RFC 7638 Fingerprint & Signer Metadata */}
              <StaggerItem index={3}>
                <SurfaceCard specular className="h-full space-y-4 p-5">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                      RFC 7638 Key Thumbprint
                    </h2>
                    <CopyButton
                      value={computedFingerprint}
                      label={t.common.copy}
                      copiedLabel={t.common.copied}
                    />
                  </div>

                  <div className="surface-recessed rounded-[10px] p-3.5">
                    <HashBlocks value={computedFingerprint} />
                  </div>

                  <div className="surface-recessed space-y-1.5 rounded-[10px] p-3.5 text-xs">
                    <div className="flex justify-between gap-2">
                      <span className="text-[var(--text-muted)]">
                        {isEn ? "Signer" : "Penandatangan"}
                      </span>
                      <span className="font-medium text-[var(--text-primary)]">
                        {activeSignature.signer.display_name}
                        {activeSignature.signer.email ? ` (${activeSignature.signer.email})` : ""}
                      </span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-[var(--text-muted)]">Format</span>
                      <span className="font-mono text-[var(--text-secondary)]">
                        {activeSignature.format} v{activeSignature.version}
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setShowRawJson((p) => !p)}
                    aria-expanded={showRawJson}
                    className="inline-flex min-h-9 items-center gap-1.5 text-xs font-medium text-[var(--accent-text)] hover:underline cursor-pointer"
                  >
                    <span>
                      {showRawJson
                        ? isEn
                          ? "Hide Raw Detached JSON"
                          : "Sembunyikan JSON Mentah"
                        : isEn
                          ? "View Raw Detached JSON"
                          : "Lihat JSON Mentah"}
                    </span>
                    <ChevronDown
                      className={cn("h-3.5 w-3.5 transition-transform", showRawJson && "rotate-180")}
                      aria-hidden="true"
                    />
                  </button>

                  <AnimatePresence initial={false}>
                    {showRawJson && (
                      <motion.pre
                        initial={motionAllowed ? { opacity: 0, height: 0 } : false}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={motionAllowed ? { opacity: 0, height: 0 } : undefined}
                        transition={
                          motionAllowed ? { duration: 0.22, ease: APPLE_EASE } : INSTANT_TRANSITION
                        }
                        className="surface-recessed max-h-60 overflow-auto rounded-[10px] p-3.5 font-mono text-xs leading-relaxed text-[var(--text-secondary)]"
                      >
                        {JSON.stringify(activeSignature, null, 2)}
                      </motion.pre>
                    )}
                  </AnimatePresence>
                </SurfaceCard>
              </StaggerItem>
            </StaggerGroup>
          </motion.div>
        ) : (
          <EmptyState
            icon={<Cpu className="h-5 w-5" />}
            title={isEn ? "No signature loaded" : "Belum ada tanda tangan dimuat"}
            description={
              isEn
                ? "Upload a .sig.json file above, or sign/verify a document to automatically inspect its cryptographic components."
                : "Unggah file .sig.json di atas, atau tandatangani/verifikasi dokumen untuk langsung memeriksa detail kriptografinya."
            }
            action={
              <div className="flex flex-wrap justify-center gap-2">
                <Link href="/signing">
                  <Button variant="primary" size="sm" leftIcon={<FileSignature className="h-3.5 w-3.5" />}>
                    {t.dashboard.signDocument}
                  </Button>
                </Link>
                <Link href="/verification">
                  <Button variant="secondary" size="sm" leftIcon={<ShieldCheck className="h-3.5 w-3.5" />}>
                    {t.dashboard.verifyDocument}
                  </Button>
                </Link>
              </div>
            }
          />
        )}
      </AnimatePresence>
    </div>
  );
}
