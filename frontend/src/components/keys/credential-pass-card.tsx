"use client";

import React, { useEffect, useMemo } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import {
  Ban,
  Check,
  ChevronDown,
  Copy,
  KeyRound,
  Maximize2,
  ShieldCheck,
  X,
} from "lucide-react";
import type { PublicKeyRecord } from "@/types/api";
import { cn, formatTimestamp } from "@/lib/utils/format";
import { HashBlocks, JwkSyntaxView } from "@/components/crypto-art/hash-blocks";
import { CopyButton } from "@/components/ui/copy-button";
import {
  APPLE_EASE,
  EXIT_FAST,
  INSTANT_TRANSITION,
  SPRING_SHARED,
  STAGGER_MAX_ITEMS,
  STAGGER_STEP,
  useMotionAllowed,
} from "@/lib/motion/presets";

export interface CredentialPassCardProps {
  record: PublicKeyRecord;
  index: number;
  inRam: boolean;
  isOwner: boolean;
  expanded: boolean;
  isEn: boolean;
  activeLabel: string;
  revokedLabel: string;
  onToggleExpand: (id: number) => void;
  onOpenDetail: (record: PublicKeyRecord) => void;
  onRequestRevoke: (record: PublicKeyRecord) => void;
}

/**
 * Deterministic SVG barcode mathematically derived from the key's 256-bit SHA-256 fingerprint.
 * Uses adaptive --ticket-barcode-ink for crisp contrast in both Light Mode and Dark Mode.
 */
export function EditorialBarcode({
  fingerprint,
  height = 32,
  barCount = 44,
}: {
  fingerprint: string;
  height?: number;
  barCount?: number;
}) {
  const { bars, totalWidth } = useMemo(() => {
    const clean = fingerprint.replace(/[^0-9a-f]/gi, "").toLowerCase();
    const source = clean.length >= 16 ? clean : "58fee8ac2633808fe041f7cb300eef71";
    const items: Array<{ x: number; w: number }> = [];
    let x = 0;

    items.push({ x, w: 2.0 });
    x += 3.4;
    items.push({ x, w: 1.0 });
    x += 2.4;

    const count = Math.min(source.length, barCount);
    for (let i = 0; i < count; i++) {
      const val = parseInt(source[i % source.length], 16) || 0;
      const barW = val % 4 === 0 ? 2.8 : val % 3 === 0 ? 1.9 : 1.0;
      const gapW = (val >> 2) % 3 === 0 ? 2.1 : 1.25;
      items.push({ x, w: barW });
      x += barW + gapW;
    }

    items.push({ x, w: 1.0 });
    x += 2.3;
    items.push({ x, w: 2.2 });
    x += 2.2;

    return { bars: items, totalWidth: x };
  }, [fingerprint, barCount]);

  return (
    <svg
      viewBox={`0 0 ${totalWidth.toFixed(1)} ${height}`}
      preserveAspectRatio="none"
      style={{ height: `${height}px`, color: "var(--ticket-barcode-ink)" }}
      className="block w-full"
      role="img"
      aria-label={`Cryptographic barcode ${fingerprint.slice(0, 10)}`}
    >
      {bars.map((bar, idx) => (
        <rect
          key={idx}
          x={bar.x.toFixed(1)}
          y="0"
          width={bar.w.toFixed(1)}
          height={height}
          fill="currentColor"
        />
      ))}
    </svg>
  );
}

function formatTicketDateTime(iso: string): { date: string; time: string } {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) {
    return { date: "--/--/--", time: "--H--" };
  }
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const yy = String(d.getFullYear()).slice(-2);
  const hh = String(d.getHours()).padStart(2, "0");
  const min = String(d.getMinutes()).padStart(2, "0");
  return {
    date: `${dd}/${mm}/${yy}`,
    time: `${hh}H${min}`,
  };
}

function TicketCopyButton({
  value,
  label,
  copiedLabel,
}: {
  value: string;
  label: string;
  copiedLabel: string;
}) {
  const [copied, setCopied] = React.useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      // Clipboard unavailable
    }
  };

  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        void handleCopy();
      }}
      style={
        copied
          ? undefined
          : {
              backgroundColor: "var(--ticket-control-bg)",
              borderColor: "var(--ticket-control-border)",
              color: "var(--ticket-control-text)",
            }
      }
      className={cn(
        "inline-flex min-h-8 items-center gap-1.5 rounded-[8px] border px-2.5 text-[11.5px] font-medium transition-colors cursor-pointer",
        copied
          ? "border-[var(--status-valid-border)] bg-[var(--status-valid-bg)] text-[var(--status-valid)]"
          : "hover:opacity-85 active:scale-[0.98]"
      )}
    >
      {copied ? (
        <Check className="h-3.5 w-3.5" aria-hidden="true" />
      ) : (
        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
      )}
      <span>{copied ? copiedLabel : label}</span>
    </button>
  );
}

/**
 * SecureSign — Apple Design Language Scalloped Editorial Digital Key Pass.
 * Connected via Shared Element (`layoutId="ticket-shell-${record.id}"`) to CredentialPassDetailOverlay.
 */
export const CredentialPassCard = React.memo(function CredentialPassCard({
  record,
  index,
  inRam,
  isOwner,
  expanded,
  isEn,
  activeLabel,
  revokedLabel,
  onToggleExpand,
  onOpenDetail,
  onRequestRevoke,
}: CredentialPassCardProps) {
  const motionAllowed = useMotionAllowed();
  const isRevoked = record.status === "REVOKED";
  const ownerDisplay =
    record.owner?.full_name ?? record.owner?.email ?? `User #${record.user_id}`;
  const { date, time } = formatTicketDateTime(record.created_at);
  const paddedId = `#${String(record.id).padStart(2, "0")}`;
  const fpClean = record.fingerprint_sha256;
  const fpCompact =
    fpClean.length >= 16
      ? `${fpClean.slice(0, 6)}…${fpClean.slice(-6)}`
      : fpClean;

  return (
    <motion.div
      layout={motionAllowed ? "position" : undefined}
      initial={motionAllowed ? { opacity: 0, y: 10 } : false}
      animate={{ opacity: 1, y: 0 }}
      exit={motionAllowed ? { opacity: 0, scale: 0.96 } : undefined}
      transition={
        motionAllowed
          ? {
              duration: 0.24,
              delay: index < STAGGER_MAX_ITEMS ? index * STAGGER_STEP : 0,
              ease: APPLE_EASE,
            }
          : INSTANT_TRANSITION
      }
      className="group relative"
    >
      {/* Subtle Diffused Editorial Halo behind ticket */}
      <div
        aria-hidden="true"
        style={{
          opacity: "var(--ticket-halo-opacity)",
          background: isRevoked
            ? "radial-gradient(circle at 22% 48%, rgba(220, 38, 38, 0.48), transparent 64%), radial-gradient(circle at 86% 88%, rgba(255, 102, 46, 0.38), transparent 60%)"
            : "radial-gradient(circle at 18% 46%, rgba(37, 99, 235, 0.52), transparent 62%), radial-gradient(circle at 86% 88%, rgba(255, 76, 48, 0.4), rgba(236, 72, 153, 0.28) 46%, transparent 72%)",
        }}
        className="pointer-events-none absolute -inset-1 rounded-[22px] blur-lg transition-opacity duration-300 group-hover:opacity-75"
      />

      {/* Shared Element Scalloped Ticket Body */}
      <motion.div
        layoutId={motionAllowed ? `ticket-shell-${record.id}` : undefined}
        transition={motionAllowed ? SPRING_SHARED : INSTANT_TRANSITION}
        style={{
          backgroundColor: "var(--ticket-surface)",
          color: "var(--ticket-body)",
          boxShadow: "var(--ticket-shadow)",
        }}
        className="editorial-ticket-mask relative overflow-hidden rounded-[18px] transition-transform duration-200 group-hover:-translate-y-0.5"
      >
        {/* UPPER STUB — Clicking opens Apple Wallet Shared Element Detail View */}
        <button
          type="button"
          onClick={() => onOpenDetail(record)}
          aria-label={
            isEn
              ? `Inspect details for ${record.key_name}`
              : `Lihat detail tiket ${record.key_name}`
          }
          className="relative flex min-h-[80px] w-full items-start justify-between gap-2 px-4 pt-4 pb-2.5 text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--accent-ring)]"
        >
          <div className="min-w-0 pr-1">
            <p
              style={{ color: "var(--ticket-title)" }}
              className="font-display truncate text-[13px] font-bold italic leading-[1.2] tracking-[-0.01em] uppercase"
            >
              {isEn ? "KEY CREDENTIAL" : "KREDENSIAL KUNCI"}
            </p>
            <p
              title={record.key_name}
              style={{ color: "var(--ticket-secondary)" }}
              className="mt-1 truncate text-[12px] font-medium leading-[1.3]"
            >
              {record.key_name}
            </p>
            <p
              style={{ color: "var(--ticket-muted)" }}
              className="mt-0.5 truncate font-mono text-[11px] leading-[1.3]"
            >
              RFC 7638 · {paddedId} · {inRam ? "RAM" : "DIR"}
            </p>
          </div>

          <span
            style={{
              color: isRevoked ? "var(--ticket-revoked)" : "var(--ticket-secondary)",
            }}
            className="shrink-0 select-none pt-0.5 text-[11px] font-semibold tracking-[0.14em] uppercase [writing-mode:vertical-rl]"
          >
            {isRevoked ? revokedLabel : activeLabel}
          </span>
        </button>

        {/* MAIN EDITORIAL BODY */}
        <div className="px-4 pt-3 pb-2.5">
          <div
            style={{ backgroundColor: "var(--ticket-rule)" }}
            className="h-[1.5px] w-[78%]"
            aria-hidden="true"
          />

          <div className="mt-2 flex items-center justify-between gap-2">
            <h3
              style={{
                color: isRevoked ? "var(--ticket-revoked)" : "var(--ticket-title)",
              }}
              className="font-display truncate text-[15px] font-bold italic leading-[1.2] tracking-[-0.015em] uppercase"
            >
              {isRevoked
                ? isEn
                  ? "REVOKED PASS*"
                  : "KUNCI DICABUT*"
                : "DIGITAL KEY PASS*"}
            </h3>

            <button
              type="button"
              onClick={() => onOpenDetail(record)}
              aria-label={isEn ? "Expand ticket detail" : "Perbesar detail tiket"}
              title={isEn ? "Open ticket detail" : "Buka detail tiket"}
              style={{ color: "var(--ticket-muted)" }}
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[7px] transition-colors hover:bg-[var(--ticket-control-bg)] hover:text-[var(--ticket-title)] cursor-pointer"
            >
              <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          {/* Structured Cryptographic Metadata Rows (Apple HIG >= 11px floor) */}
          <div className="mt-3 space-y-2.5">
            <div className="min-w-0">
              <span
                style={{ color: "var(--ticket-muted)" }}
                className="block text-[11px] font-semibold leading-[1.25] tracking-[0.05em] uppercase"
              >
                {isEn ? "OWNER" : "PEMILIK"}
              </span>
              <p
                title={ownerDisplay}
                style={{ color: "var(--ticket-body)" }}
                className="mt-0.5 truncate text-[12px] font-medium leading-[1.35]"
              >
                {ownerDisplay}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="min-w-0">
                <span
                  style={{ color: "var(--ticket-muted)" }}
                  className="block text-[11px] font-semibold leading-[1.25] tracking-[0.05em] uppercase"
                >
                  {isEn ? "ISSUED" : "DIBUAT"}
                </span>
                <span
                  style={{ color: "var(--ticket-body)" }}
                  className="mt-0.5 block font-mono text-[12px] font-medium leading-[1.35] tabular-nums"
                >
                  {date}
                </span>
              </div>
              <div className="min-w-0 text-right">
                <span
                  style={{ color: "var(--ticket-muted)" }}
                  className="block text-[11px] font-semibold leading-[1.25] tracking-[0.05em] uppercase"
                >
                  {isEn ? "TIME" : "WAKTU"}
                </span>
                <span
                  style={{ color: "var(--ticket-body)" }}
                  className="mt-0.5 block font-mono text-[12px] font-medium leading-[1.35] tabular-nums"
                >
                  {time}
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <span
                  style={{ color: "var(--ticket-muted)" }}
                  className="block text-[11px] font-semibold leading-[1.25] tracking-[0.05em] uppercase"
                >
                  {isEn ? "ALGORITHM" : "ALGORITMA"}
                </span>
                <span
                  style={{ color: "var(--ticket-body)" }}
                  className="mt-0.5 block truncate font-mono text-[12px] font-medium leading-[1.35]"
                >
                  {record.algorithm} {record.curve}
                </span>
              </div>
              {isRevoked ? (
                <Ban
                  style={{ color: "var(--ticket-revoked)" }}
                  className="h-[18px] w-[18px] shrink-0"
                  aria-hidden="true"
                />
              ) : (
                <KeyRound
                  style={{ color: "var(--ticket-title)" }}
                  className="h-[18px] w-[18px] shrink-0"
                  aria-hidden="true"
                />
              )}
            </div>

            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <span
                  style={{ color: "var(--ticket-muted)" }}
                  className="block text-[11px] font-semibold leading-[1.25] tracking-[0.05em] uppercase"
                >
                  FINGERPRINT
                </span>
                <span
                  title={record.fingerprint_sha256}
                  style={{ color: "var(--ticket-secondary)" }}
                  className="mt-0.5 block truncate font-mono text-[12px] leading-[1.35]"
                >
                  {fpCompact}
                </span>
              </div>
              <TicketCopyButton
                value={record.fingerprint_sha256}
                label={isEn ? "Copy" : "Salin"}
                copiedLabel={isEn ? "Copied" : "Tersalin"}
              />
            </div>
          </div>

          {/* Circular Cryptographic Emblem Lockup */}
          <div className="mt-3.5 flex items-center gap-2.5 py-0.5">
            <span
              aria-hidden="true"
              style={{
                borderColor: isRevoked ? "var(--ticket-revoked)" : "var(--ticket-title)",
                color: isRevoked ? "var(--ticket-revoked)" : "var(--ticket-title)",
              }}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-[1.5px]"
            >
              <ShieldCheck className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <p
                style={{ color: "var(--ticket-title)" }}
                className="font-display truncate text-[13px] font-bold leading-none tracking-[0.06em] uppercase"
              >
                SECURESIGN
              </p>
              <p
                style={{ color: "var(--ticket-secondary)" }}
                className="mt-1 truncate font-mono text-[11px] font-semibold leading-none tracking-[0.08em] uppercase"
              >
                {record.algorithm} · {record.curve}
              </p>
            </div>
          </div>

          {/* Inline Progressive Disclosure: Public JWK + Full SHA-256 */}
          <AnimatePresence initial={false}>
            {expanded && (
              <motion.div
                initial={motionAllowed ? { opacity: 0, height: 0 } : false}
                animate={{ opacity: 1, height: "auto" }}
                exit={motionAllowed ? { opacity: 0, height: 0 } : undefined}
                transition={
                  motionAllowed
                    ? { duration: 0.22, ease: APPLE_EASE }
                    : INSTANT_TRANSITION
                }
                className="overflow-hidden"
              >
                <div
                  style={{
                    backgroundColor: "var(--ticket-inset)",
                    borderColor: "var(--ticket-divider)",
                  }}
                  className="mt-3 space-y-2.5 rounded-[12px] border p-3 text-left"
                >
                  <div>
                    <span
                      style={{ color: "var(--ticket-muted)" }}
                      className="mb-1 block text-[11px] font-semibold tracking-[0.04em] uppercase"
                    >
                      RFC 7638 SHA-256
                    </span>
                    <HashBlocks value={record.fingerprint_sha256} />
                  </div>
                  <div
                    style={{ borderColor: "var(--ticket-divider)" }}
                    className="border-t pt-2.5"
                  >
                    <div className="mb-1.5 flex items-center justify-between gap-2">
                      <span
                        style={{ color: "var(--ticket-accent)" }}
                        className="text-[11px] font-semibold tracking-[0.04em] uppercase"
                      >
                        Public JWK
                      </span>
                      <CopyButton
                        value={JSON.stringify(record.public_jwk, null, 2)}
                        label={isEn ? "Copy JWK" : "Salin JWK"}
                        copiedLabel={isEn ? "Copied" : "Tersalin"}
                      />
                    </div>
                    <JwkSyntaxView
                      jwk={record.public_jwk as unknown as Record<string, unknown>}
                    />
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Action Footer */}
          <div
            style={{ borderColor: "var(--ticket-divider)" }}
            className="mt-3 flex flex-wrap items-center justify-between gap-1.5 border-t pt-2.5"
          >
            <button
              type="button"
              onClick={() => onToggleExpand(record.id)}
              aria-expanded={expanded}
              style={{ color: "var(--ticket-accent)" }}
              className="inline-flex min-h-8 items-center gap-1 rounded-[8px] px-2 text-[12px] font-medium transition-colors hover:bg-[var(--accent-soft)] cursor-pointer"
            >
              <span>{expanded ? (isEn ? "Hide JWK" : "Tutup JWK") : "Public JWK"}</span>
              <ChevronDown
                className={cn(
                  "h-3.5 w-3.5 transition-transform duration-200",
                  expanded && "rotate-180"
                )}
                aria-hidden="true"
              />
            </button>

            <div className="flex items-center gap-1.5">
              {inRam && !isRevoked && (
                <Link
                  href="/signing"
                  style={{
                    backgroundColor: "var(--ticket-control-bg)",
                    borderColor: "var(--ticket-control-border)",
                    color: "var(--ticket-control-text)",
                  }}
                  className="inline-flex min-h-8 items-center rounded-[8px] border px-2.5 text-[11.5px] font-medium transition-opacity hover:opacity-85"
                >
                  {isEn ? "Sign" : "Tanda Tangani"}
                </Link>
              )}
              {isOwner && !isRevoked && (
                <button
                  type="button"
                  onClick={() => onRequestRevoke(record)}
                  style={{ color: "var(--ticket-revoked)" }}
                  className="inline-flex min-h-8 items-center gap-1 rounded-[8px] px-2 text-[12px] font-medium transition-colors hover:bg-[var(--status-invalid-bg)] cursor-pointer"
                >
                  <Ban className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{isEn ? "Revoke" : "Cabut"}</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* BOTTOM BARCODE STRIP */}
        <div className="px-3.5 pt-1.5">
          <div
            style={{ backgroundColor: "var(--ticket-barcode-bg)" }}
            className="px-2 pt-1.5 pb-2.5"
          >
            <EditorialBarcode fingerprint={record.fingerprint_sha256} height={32} barCount={44} />
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
});

export interface CredentialPassDetailOverlayProps {
  record: PublicKeyRecord | null;
  inRam: boolean;
  isOwner: boolean;
  isEn: boolean;
  activeLabel: string;
  revokedLabel: string;
  onClose: () => void;
  onRequestRevoke: (record: PublicKeyRecord) => void;
}

/**
 * Apple Wallet Shared Element Detail View for a selected Credential Pass.
 * Smoothly expands from the clicked grid card via `layoutId="ticket-shell-${record.id}"`
 * and returns cleanly to its grid position on Escape, backdrop click, or Close button.
 */
export function CredentialPassDetailOverlay({
  record,
  inRam,
  isOwner,
  isEn,
  activeLabel,
  revokedLabel,
  onClose,
  onRequestRevoke,
}: CredentialPassDetailOverlayProps) {
  const motionAllowed = useMotionAllowed();

  useEffect(() => {
    if (!record) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [record, onClose]);

  return (
    <AnimatePresence>
      {record && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={record.key_name}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
        >
          {/* Liquid Glass Backdrop */}
          <motion.div
            key="ticket-detail-backdrop"
            initial={motionAllowed ? { opacity: 0 } : false}
            animate={{ opacity: 1 }}
            exit={motionAllowed ? { opacity: 0 } : undefined}
            transition={motionAllowed ? EXIT_FAST : INSTANT_TRANSITION}
            onClick={onClose}
            className="fixed inset-0 bg-[var(--dialog-backdrop)] backdrop-blur-md"
            aria-hidden="true"
          />

          {/* Shared Element Expanded Ticket Pass */}
          <div className="relative z-10 max-h-[90vh] w-full max-w-[520px] overflow-y-auto rounded-[24px] py-1">
            {(() => {
              const isRevoked = record.status === "REVOKED";
              const ownerDisplay =
                record.owner?.full_name ?? record.owner?.email ?? `User #${record.user_id}`;
              const paddedId = `#${String(record.id).padStart(2, "0")}`;

              return (
                <motion.div
                  layoutId={motionAllowed ? `ticket-shell-${record.id}` : undefined}
                  transition={motionAllowed ? SPRING_SHARED : INSTANT_TRANSITION}
                  style={{
                    backgroundColor: "var(--ticket-surface)",
                    color: "var(--ticket-body)",
                    boxShadow: "var(--shadow-floating)",
                  }}
                  className="editorial-ticket-mask relative overflow-hidden rounded-[22px]"
                >
                  {/* Upper Stub with Close Control */}
                  <div className="flex min-h-[84px] items-start justify-between gap-3 px-6 pt-5 pb-3">
                    <div className="min-w-0">
                      <p
                        style={{ color: "var(--ticket-title)" }}
                        className="font-display text-[14px] font-bold italic tracking-[-0.01em] uppercase"
                      >
                        {isEn ? "KEY CREDENTIAL DETAIL" : "DETAIL KREDENSIAL KUNCI"}
                      </p>
                      <p
                        style={{ color: "var(--ticket-secondary)" }}
                        className="mt-1 break-all text-[13px] font-medium"
                      >
                        {record.key_name}
                      </p>
                      <p
                        style={{ color: "var(--ticket-muted)" }}
                        className="mt-0.5 font-mono text-[11px]"
                      >
                        RFC 7638 · {paddedId} · {inRam ? (isEn ? "Browser RAM" : "RAM Lokal") : isEn ? "Directory" : "Direktori"}
                      </p>
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                      <span
                        style={{
                          color: isRevoked ? "var(--ticket-revoked)" : "var(--ticket-valid)",
                        }}
                        className="rounded-full border border-current/25 px-2.5 py-0.5 text-[11px] font-semibold tracking-[0.08em] uppercase"
                      >
                        {isRevoked ? revokedLabel : activeLabel}
                      </span>
                      <button
                        type="button"
                        onClick={onClose}
                        aria-label={isEn ? "Close ticket detail" : "Tutup detail tiket"}
                        style={{
                          backgroundColor: "var(--ticket-control-bg)",
                          borderColor: "var(--ticket-control-border)",
                          color: "var(--ticket-control-text)",
                        }}
                        className="flex h-9 w-9 items-center justify-center rounded-full border transition-opacity hover:opacity-80 cursor-pointer"
                      >
                        <X className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  {/* Expanded Body */}
                  <div className="space-y-4 px-6 pt-3 pb-4">
                    <div
                      style={{ backgroundColor: "var(--ticket-rule)" }}
                      className="h-[1.5px] w-full opacity-90"
                      aria-hidden="true"
                    />

                    {/* Key & Owner Metadata Grid */}
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div>
                        <span
                          style={{ color: "var(--ticket-muted)" }}
                          className="block text-[11px] font-semibold tracking-[0.05em] uppercase"
                        >
                          {isEn ? "OWNER" : "PEMILIK"}
                        </span>
                        <p
                          style={{ color: "var(--ticket-title)" }}
                          className="mt-0.5 text-[13px] font-semibold"
                        >
                          {ownerDisplay}
                        </p>
                        {record.owner?.email && record.owner.email !== ownerDisplay && (
                          <p
                            style={{ color: "var(--ticket-muted)" }}
                            className="font-mono text-[11px]"
                          >
                            {record.owner.email}
                          </p>
                        )}
                      </div>

                      <div className="sm:text-right">
                        <span
                          style={{ color: "var(--ticket-muted)" }}
                          className="block text-[11px] font-semibold tracking-[0.05em] uppercase"
                        >
                          {isEn ? "ALGORITHM & ISSUED" : "ALGORITMA & WAKTU"}
                        </span>
                        <p
                          style={{ color: "var(--ticket-title)" }}
                          className="mt-0.5 font-mono text-[13px] font-semibold"
                        >
                          {record.algorithm} {record.curve} · SHA-256
                        </p>
                        <p
                          style={{ color: "var(--ticket-muted)" }}
                          className="font-mono text-[11px]"
                        >
                          {formatTimestamp(record.created_at)}
                        </p>
                      </div>
                    </div>

                    {/* Full 64-char RFC 7638 SHA-256 Fingerprint */}
                    <div
                      style={{
                        backgroundColor: "var(--ticket-inset)",
                        borderColor: "var(--ticket-divider)",
                      }}
                      className="rounded-[14px] border p-3.5"
                    >
                      <div className="mb-2 flex items-center justify-between gap-2">
                        <span
                          style={{ color: "var(--ticket-muted)" }}
                          className="text-[11px] font-semibold tracking-[0.04em] uppercase"
                        >
                          RFC 7638 Fingerprint (SHA-256)
                        </span>
                        <TicketCopyButton
                          value={record.fingerprint_sha256}
                          label={isEn ? "Copy" : "Salin"}
                          copiedLabel={isEn ? "Copied" : "Tersalin"}
                        />
                      </div>
                      <HashBlocks value={record.fingerprint_sha256} />
                    </div>

                    {/* Full Public JWK */}
                    <div
                      style={{
                        backgroundColor: "var(--ticket-inset)",
                        borderColor: "var(--ticket-divider)",
                      }}
                      className="rounded-[14px] border p-3.5"
                    >
                      <div className="mb-2 flex items-center justify-between gap-2">
                        <span
                          style={{ color: "var(--ticket-accent)" }}
                          className="text-[11px] font-semibold tracking-[0.04em] uppercase"
                        >
                          Public JWK ({record.algorithm} {record.curve})
                        </span>
                        <CopyButton
                          value={JSON.stringify(record.public_jwk, null, 2)}
                          label={isEn ? "Copy JWK" : "Salin JWK"}
                          copiedLabel={isEn ? "Copied" : "Tersalin"}
                        />
                      </div>
                      <JwkSyntaxView
                        jwk={record.public_jwk as unknown as Record<string, unknown>}
                      />
                    </div>

                    {/* Detail Action Bar */}
                    <div
                      style={{ borderColor: "var(--ticket-divider)" }}
                      className="flex flex-wrap items-center justify-between gap-2 border-t pt-3"
                    >
                      <div className="flex items-center gap-2">
                        <ShieldCheck
                          style={{ color: isRevoked ? "var(--ticket-revoked)" : "var(--ticket-title)" }}
                          className="h-4 w-4"
                          aria-hidden="true"
                        />
                        <span
                          style={{ color: "var(--ticket-secondary)" }}
                          className="font-mono text-[11px] font-semibold tracking-[0.08em] uppercase"
                        >
                          SECURESIGN · {paddedId}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        {inRam && !isRevoked && (
                          <Link
                            href="/signing"
                            onClick={onClose}
                            style={{
                              backgroundColor: "var(--accent-fill)",
                              color: "#ffffff",
                            }}
                            className="inline-flex min-h-9 items-center rounded-[9px] px-3.5 text-xs font-semibold transition-opacity hover:opacity-90"
                          >
                            {isEn ? "Sign Document" : "Tandatangani Dokumen"}
                          </Link>
                        )}
                        {isOwner && !isRevoked && (
                          <button
                            type="button"
                            onClick={() => {
                              onClose();
                              onRequestRevoke(record);
                            }}
                            style={{ color: "var(--ticket-revoked)" }}
                            className="inline-flex min-h-9 items-center gap-1.5 rounded-[9px] px-3 text-xs font-semibold transition-colors hover:bg-[var(--status-invalid-bg)] cursor-pointer"
                          >
                            <Ban className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>{isEn ? "Revoke Key" : "Cabut Kunci"}</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Full-Width Deterministic Barcode Strip Bitten by Bottom Scalloped Teeth */}
                  <div className="px-5 pt-1">
                    <div
                      style={{ backgroundColor: "var(--ticket-barcode-bg)" }}
                      className="px-3 pt-2 pb-3.5"
                    >
                      <EditorialBarcode
                        fingerprint={record.fingerprint_sha256}
                        height={46}
                        barCount={54}
                      />
                    </div>
                  </div>
                </motion.div>
              );
            })()}
          </div>
        </div>
      )}
    </AnimatePresence>
  );
}
