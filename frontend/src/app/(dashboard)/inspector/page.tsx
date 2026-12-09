"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Cpu, FileSignature, ShieldCheck, X } from "lucide-react";
import type { DetachedSignatureFile } from "@/types/signature";
import { base64ToBytes, bytesToBase64, bytesToHex, hexToBytes } from "@/lib/crypto/encoding";
import { computePublicKeyFingerprint } from "@/lib/crypto/fingerprint";
import { parseDetachedSignatureJson } from "@/lib/crypto/signature-format";
import { formatBytes, formatTimestamp } from "@/lib/utils/format";
import { useApp } from "@/components/providers/app-provider";
import { DocumentDropzone } from "@/components/signing/document-dropzone";
import { CryptoValueCard } from "@/components/inspector/crypto-value-card";
import { VoxelBlockText } from "@/components/art/securesign-block-wordmark";
import { GlassButton } from "@/components/ui/arcade-button";
import { GlassPanel } from "@/components/ui/arcade-card";
import { PixelBadge } from "@/components/ui/pixel-badge";

export default function InspectorPage() {
  const { inspectedSignature, setInspectedSignature, playSound, t } = useApp();

  const [selectedSigFile, setSelectedSigFile] = useState<File | null>(null);
  const [rawJsonInput, setRawJsonInput] = useState("");
  const [parseError, setParseError] = useState<string | null>(null);
  const [loadedNotice, setLoadedNotice] = useState<string | null>(null);
  const [computedFingerprint, setComputedFingerprint] = useState<string>("");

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
    setLoadedNotice(null);
    try {
      const parsed = parseDetachedSignatureJson(text);
      setInspectedSignature(parsed);
      setLoadedNotice(`${parsed.document.file_name} (${parsed.format} v${parsed.version})`);
      playSound("verifyValid");
    } catch (err) {
      playSound("error");
      setParseError(err instanceof Error ? err.message : "Invalid detached signature JSON.");
    }
  };

  const handleSigFileSelected = async (file: File | null) => {
    if (!file) {
      handleClearFile();
      return;
    }
    setSelectedSigFile(file);
    const text = await file.text();
    setRawJsonInput(text);
    handleLoadJson(text);
  };

  const handleClearFile = () => {
    setSelectedSigFile(null);
    setRawJsonInput("");
    setParseError(null);
    setLoadedNotice(null);
    setInspectedSignature(null);
  };

  return (
    <div className="space-y-6 pt-3">
      {/* Compact Overflowing Crystal Header: Giant 3D Crypto Crystal (160px) + Oversized Crypto Owl (208px) */}
      <div className="group relative mt-2 overflow-visible rounded-3xl p-5 sm:p-6">
        <div
          aria-hidden="true"
          className="glass-crystal-shell bg-gradient-to-r from-[#9C6AFF]/18 via-transparent to-[#45DDF5]/14"
        />
        <div className="relative z-10 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/props/voxel-crypto-crystal.png"
              alt="3D Cryptographic Crystal and Magnifier"
              className="animate-float-gentle -my-8 -ml-2 hidden h-36 w-36 shrink-0 object-contain drop-shadow-[0_18px_24px_rgba(3,10,24,0.48)] sm:block lg:h-40 lg:w-40"
            />
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <VoxelBlockText text={t.inspector.title} as="h1" size="page" tone="violet" align="left" />
                <PixelBadge tone="purple">IEEE-P1363 · RFC 7638 · JWK</PixelBadge>
              </div>
              <p className="mt-1.5 max-w-lg text-sm text-[var(--text-secondary)]">
                {t.inspector.subtitle}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <PixelBadge tone="purple">SHA-256</PixelBadge>
            <PixelBadge tone="cyan">ECDSA r || s</PixelBadge>
            <PixelBadge tone="gold">Q(x, y)</PixelBadge>
          </div>
        </div>
      </div>

      {/* Custom Glass Drag-and-Drop Loader Panel */}
      <GlassPanel
        title={t.inspector.loaderTitle}
        subtitle={t.inspector.loaderSub}
        accent="purple"
        headerRight={
          (selectedSigFile || activeSignature) && (
            <GlassButton
              variant="secondary"
              size="sm"
              leftIcon={<X className="h-3.5 w-3.5" />}
              onClick={handleClearFile}
            >
              {t.common.close}
            </GlassButton>
          )
        }
      >
        <div className="grid gap-5 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <DocumentDropzone
              label={t.inspector.selectFileLabel}
              compact
              accept=".json"
              acceptedTags={[".SIG.JSON", ".JSON"]}
              helperText={t.inspector.loaderSub}
              selectedFile={selectedSigFile}
              onFileSelected={(file) => void handleSigFileSelected(file)}
            />
          </div>

          <div className="flex flex-col justify-between space-y-2.5 lg:col-span-7">
            <label
              htmlFor="inspector-json-paste"
              className="block font-display-heading text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]"
            >
              {t.inspector.pasteLabel}
            </label>
            <textarea
              id="inspector-json-paste"
              rows={4}
              value={rawJsonInput}
              onChange={(e) => setRawJsonInput(e.target.value)}
              placeholder='{"format":"securesign-signature","version":1,...}'
              style={{ background: "var(--glass-input-bg)" }}
              className="w-full flex-1 rounded-xl border border-[var(--glass-border)] p-3 font-mono text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-cyan)] focus:outline-none"
            />
            <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
              {loadedNotice ? (
                <span
                  role="status"
                  className="font-mono text-xs font-semibold text-[var(--status-valid)]"
                >
                  ✓ {loadedNotice}
                </span>
              ) : (
                <span className="font-mono text-[11px] text-[var(--text-muted)]">
                  SecureSign v1 · IEEE-P1363 · JWK
                </span>
              )}
              <GlassButton
                variant="purple"
                size="md"
                pixelText
                leftIcon={<Cpu className="h-4 w-4" />}
                onClick={() => handleLoadJson(rawJsonInput)}
              >
                {t.inspector.inspectButton}
              </GlassButton>
            </div>
          </div>
        </div>

        {parseError && (
          <div
            role="alert"
            className="mt-3 rounded-xl border border-[var(--status-invalid)] bg-[var(--status-invalid-bg)] px-3.5 py-2.5 text-xs text-[var(--status-invalid)]"
          >
            {parseError}
          </div>
        )}
      </GlassPanel>

      {activeSignature && derived ? (
        <div className="space-y-6">
          <GlassPanel id="sha256-digest" title={t.inspector.sec1} accent="lime" className="scroll-mt-24">
            <div className="grid gap-3 lg:grid-cols-2">
              <CryptoValueCard
                label="Document SHA-256 (Hexadecimal)"
                sublabel="64 chars / 32 bytes"
                value={activeSignature.document.sha256}
                accentClass="text-[var(--accent-lime)]"
              />
              <CryptoValueCard
                label="Document SHA-256 (Base64)"
                sublabel="32 bytes"
                value={derived.hashBase64}
                accentClass="text-[var(--status-valid)]"
              />
            </div>
          </GlassPanel>

          <GlassPanel
            id="ecdsa-components"
            title={t.inspector.sec2}
            subtitle={t.inspector.sec2Sub}
            accent="cyan"
            className="scroll-mt-24"
            headerRight={
              <div className="flex flex-wrap gap-1.5">
                <PixelBadge tone="cyan">{activeSignature.signature.algorithm}</PixelBadge>
                <PixelBadge tone="purple">{activeSignature.signature.curve}</PixelBadge>
                <PixelBadge tone="blue">{activeSignature.signature.hash}</PixelBadge>
                <PixelBadge tone="gold">{activeSignature.signature.encoding}</PixelBadge>
              </div>
            }
          >
            <div className="grid gap-3 lg:grid-cols-2">
              <CryptoValueCard
                label="Signature Component r (Hex)"
                sublabel="32 bytes"
                value={derived.rHex}
                accentClass="text-[var(--accent-cyan)]"
              />
              <CryptoValueCard
                label="Signature Component r (Base64)"
                sublabel="32 bytes"
                value={activeSignature.signature.r_base64}
                accentClass="text-[var(--accent-cyan)]"
              />
              <CryptoValueCard
                label="Signature Component s (Hex)"
                sublabel="32 bytes"
                value={derived.sHex}
                accentClass="text-[var(--accent-violet)]"
              />
              <CryptoValueCard
                label="Signature Component s (Base64)"
                sublabel="32 bytes"
                value={activeSignature.signature.s_base64}
                accentClass="text-[var(--accent-violet)]"
              />
              <CryptoValueCard
                label="Full IEEE-P1363 Value (Base64)"
                sublabel="64 bytes"
                value={activeSignature.signature.value_base64}
                accentClass="text-[var(--accent-gold)]"
              />
              <CryptoValueCard
                label="Full IEEE-P1363 Value (Hex)"
                sublabel="128 hex chars"
                value={derived.fullHex}
                accentClass="text-[var(--accent-gold)]"
              />
            </div>
          </GlassPanel>

          <GlassPanel
            id="public-jwk"
            title={t.inspector.sec3}
            accent="gold"
            className="scroll-mt-24"
            headerRight={
              <div className="flex gap-1.5">
                <PixelBadge tone="gold">kty: {activeSignature.public_key.kty}</PixelBadge>
                <PixelBadge tone="cyan">crv: {activeSignature.public_key.crv}</PixelBadge>
              </div>
            }
          >
            <div className="grid gap-3 lg:grid-cols-2">
              <CryptoValueCard
                label="Coordinate X (Base64URL)"
                value={activeSignature.public_key.x}
                accentClass="text-[var(--accent-gold)]"
              />
              <CryptoValueCard
                label="Coordinate Y (Base64URL)"
                value={activeSignature.public_key.y}
                accentClass="text-[var(--accent-gold)]"
              />
            </div>
          </GlassPanel>

          <GlassPanel id="rfc7638-fingerprint" title={t.inspector.sec4} accent="blue" className="scroll-mt-24">
            <div className="grid gap-3 lg:grid-cols-2">
              <CryptoValueCard
                label="Live Computed RFC 7638 SHA-256 Thumbprint"
                value={computedFingerprint || t.common.loading}
                accentClass="text-[var(--status-valid)]"
              />
              <CryptoValueCard
                label="Declared Fingerprint in Signature Metadata"
                value={activeSignature.signer.public_key_fingerprint || "—"}
                accentClass="text-[var(--accent-cyan)]"
              />
            </div>
          </GlassPanel>

          <GlassPanel
            title={t.inspector.sec5}
            subtitle={t.inspector.sec5Sub}
            accent="neutral"
          >
            <dl className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 text-xs">
              <div className="glass-surface-subtle rounded-xl p-3">
                <dt className="font-mono text-[10px] uppercase text-[var(--text-muted)]">Document</dt>
                <dd className="mt-1 truncate font-semibold text-[var(--text-primary)]">
                  {activeSignature.document.file_name}
                </dd>
              </div>
              <div className="glass-surface-subtle rounded-xl p-3">
                <dt className="font-mono text-[10px] uppercase text-[var(--text-muted)]">Size &amp; MIME</dt>
                <dd className="mt-1 font-mono text-[var(--text-secondary)]">
                  {formatBytes(activeSignature.document.size_bytes)} · {activeSignature.document.media_type}
                </dd>
              </div>
              <div className="glass-surface-subtle rounded-xl p-3">
                <dt className="font-mono text-[10px] uppercase text-[var(--text-muted)]">Claimed Signer</dt>
                <dd className="mt-1 font-semibold text-[var(--text-primary)]">
                  {activeSignature.signer.display_name} ({activeSignature.signer.email || "n/a"})
                </dd>
              </div>
              <div className="glass-surface-subtle rounded-xl p-3">
                <dt className="font-mono text-[10px] uppercase text-[var(--text-muted)]">Client Signed At</dt>
                <dd className="mt-1 font-mono text-[var(--text-secondary)]">
                  {formatTimestamp(activeSignature.metadata.signed_at)}
                </dd>
              </div>
              <div className="glass-surface-subtle rounded-xl p-3">
                <dt className="font-mono text-[10px] uppercase text-[var(--text-muted)]">Envelope Format</dt>
                <dd className="mt-1 font-mono text-[var(--accent-cyan)]">
                  {activeSignature.format} v{activeSignature.version}
                </dd>
              </div>
              <div className="glass-surface-subtle rounded-xl p-3">
                <dt className="font-mono text-[10px] uppercase text-[var(--text-muted)]">Application</dt>
                <dd className="mt-1 font-mono text-[var(--accent-lime)]">
                  {activeSignature.metadata.application}
                </dd>
              </div>
            </dl>
          </GlassPanel>
        </div>
      ) : (
        /* Compact Horizontal 2-Column Empty State (Left: 3D Cryptographic Crystal | Right: Copy + Actions) */
        <div className="group relative overflow-visible rounded-3xl px-6 py-5">
          <div aria-hidden="true" className="glass-crystal-shell" />
          <div className="relative z-10 flex flex-col items-center gap-6 md:flex-row md:items-center">
            <div className="flex shrink-0 items-center justify-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/props/voxel-crypto-crystal.png"
                alt="3D Cryptographic Crystal"
                className="animate-float-gentle -my-2 h-36 w-36 object-contain drop-shadow-[0_16px_22px_rgba(3,10,24,0.44)] sm:h-40 sm:w-40"
              />
            </div>

            <div className="min-w-0 flex-1 space-y-2.5 text-center md:text-left">
              <h2 className="font-display-heading text-xl font-bold uppercase tracking-wide text-[var(--text-primary)] sm:text-2xl">
                {t.inspector.emptyTitle}
              </h2>
              <p className="max-w-2xl text-sm leading-relaxed text-[var(--text-secondary)]">
                {t.inspector.emptyDesc}
              </p>
              <div className="flex flex-wrap justify-center gap-2.5 pt-1 md:justify-start">
                <Link href="/signing">
                  <GlassButton
                    variant="lime"
                    size="sm"
                    pixelText
                    leftIcon={<FileSignature className="h-4 w-4" />}
                  >
                    {t.dashboard.signDocument}
                  </GlassButton>
                </Link>
                <Link href="/verification">
                  <GlassButton
                    variant="cyan"
                    size="sm"
                    pixelText
                    leftIcon={<ShieldCheck className="h-4 w-4" />}
                  >
                    {t.dashboard.verifyDocument}
                  </GlassButton>
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
