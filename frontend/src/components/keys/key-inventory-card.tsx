"use client";

import React from "react";
import { Check, HardDrive, ShieldOff } from "lucide-react";
import type { PublicKeyRecord } from "@/types/api";
import { formatFingerprintShort } from "@/lib/crypto/fingerprint";
import { cn, formatTimestamp } from "@/lib/utils/format";
import { useApp } from "@/components/providers/app-provider";
import { PixelAvatarCrest } from "@/components/art/pixel-icons";
import { PixelBadge, PixelStatus } from "@/components/ui/pixel-badge";
import { GlassButton } from "@/components/ui/arcade-button";

export interface KeyInventoryCardProps {
  keyRecord: PublicKeyRecord;
  selected?: boolean;
  featured?: boolean;
  hasLocalSskey?: boolean;
  isOwner?: boolean;
  onSelect?: () => void;
  onExportSskey?: () => void;
  onRevoke?: () => void;
}

export function KeyInventoryCard({
  keyRecord,
  selected = false,
  featured = false,
  hasLocalSskey = false,
  isOwner = false,
  onSelect,
  onExportSskey,
  onRevoke,
}: KeyInventoryCardProps) {
  const { t } = useApp();
  const isRevoked = keyRecord.status === "REVOKED";

  if (featured) {
    return (
      <div
        className={cn(
          "glass-surface-elevated relative rounded-2xl p-6 transition-all",
          isRevoked ? "border-[var(--status-revoked)]/70" : "border-[#FFD15A]/70"
        )}
      >
        <span aria-hidden="true" className="absolute top-2 left-2 h-2 w-2 rounded-[1px] bg-[#FFD15A]" />
        <span aria-hidden="true" className="absolute top-2 right-2 h-2 w-2 rounded-[1px] bg-[#FFD15A]" />

        <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
          <div className="flex flex-col items-center gap-2 shrink-0">
            <div
              className={cn(
                "rounded-2xl border-2 p-2.5 backdrop-blur-md",
                isRevoked
                  ? "border-[var(--status-revoked)] bg-[var(--status-revoked-bg)]"
                  : "border-[#FFD15A]/80 bg-[var(--bg-secondary)]/70"
              )}
            >
              <PixelAvatarCrest
                fingerprint={keyRecord.fingerprint_sha256}
                status={keyRecord.status}
                className="h-24 w-24"
              />
            </div>
            <PixelBadge tone={isRevoked ? "pink" : "gold"} pixel>
              {isRevoked ? t.status.REVOKED : t.keys.equippedTag}
            </PixelBadge>
          </div>

          <div className="min-w-0 flex-1 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="font-display-heading text-2xl font-extrabold text-[var(--text-primary)]">
                  {keyRecord.key_name}
                </h3>
                {keyRecord.owner && (
                  <p className="text-xs text-[var(--text-secondary)]">
                    {t.keys.ownerLabel}: {keyRecord.owner.full_name} ({keyRecord.owner.email})
                  </p>
                )}
              </div>
              <PixelStatus status={keyRecord.status} size="md" />
            </div>

            <div className="flex flex-wrap gap-2">
              <PixelBadge tone="cyan">{keyRecord.algorithm}</PixelBadge>
              <PixelBadge tone="purple">{keyRecord.curve}</PixelBadge>
              {hasLocalSskey && (
                <PixelBadge tone="lime">
                  <HardDrive className="h-3 w-3" aria-hidden="true" />
                  {t.keys.sskeyLoadedTag}
                </PixelBadge>
              )}
            </div>

            <div className="glass-surface-subtle rounded-xl p-3">
              <span className="block font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                {t.keys.fingerprintLabel}
              </span>
              <code className="mt-1 block break-all font-mono text-xs text-[var(--accent-cyan)]">
                {keyRecord.fingerprint_sha256}
              </code>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <div className="font-mono text-xs text-[var(--text-secondary)]">
                {t.keys.registeredLabel}: {formatTimestamp(keyRecord.created_at)}
                {keyRecord.revoked_at && (
                  <span className="ml-3 text-[var(--status-revoked)]">
                    {t.keys.revokedLabel}: {formatTimestamp(keyRecord.revoked_at)}
                  </span>
                )}
              </div>

              <div className="flex flex-wrap gap-2">
                {hasLocalSskey && onExportSskey && (
                  <GlassButton variant="cyan" size="sm" onClick={onExportSskey}>
                    {t.keys.exportSskey}
                  </GlassButton>
                )}
                {isOwner && !isRevoked && onRevoke && (
                  <GlassButton
                    variant="danger"
                    size="sm"
                    leftIcon={<ShieldOff className="h-3.5 w-3.5" />}
                    onClick={onRevoke}
                  >
                    {t.keys.revokeKey}
                  </GlassButton>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={onSelect}
      className={cn(
        "glass-interactive group relative flex w-full flex-col rounded-2xl p-4 text-left cursor-pointer",
        selected
          ? "glass-surface-elevated border-[#FFD15A]"
          : "glass-surface-subtle hover:border-[var(--accent-cyan)]"
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="shrink-0 rounded-xl border border-[var(--glass-border)] bg-[var(--bg-secondary)]/80 p-1.5">
            <PixelAvatarCrest
              fingerprint={keyRecord.fingerprint_sha256}
              status={keyRecord.status}
              className="h-11 w-11"
            />
          </div>
          <div className="min-w-0">
            <h4 className="truncate font-display-heading text-base font-bold text-[var(--text-primary)]">
              {keyRecord.key_name}
            </h4>
            <p className="font-mono text-[11px] text-[var(--text-secondary)]">
              {keyRecord.algorithm} · {keyRecord.curve}
            </p>
          </div>
        </div>
        {selected && (
          <span
            aria-label="Selected key"
            className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[#FFD15A] text-[#070B18]"
          >
            <Check className="h-3.5 w-3.5 stroke-[3]" />
          </span>
        )}
      </div>

      <code className="mt-3 block truncate rounded-lg border border-[var(--glass-border)] bg-[var(--bg-secondary)]/65 px-2.5 py-1.5 font-mono text-[11px] text-[var(--accent-cyan)]">
        {formatFingerprintShort(keyRecord.fingerprint_sha256)}
      </code>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <PixelStatus status={keyRecord.status} />
        <span className="font-mono text-[10px] text-[var(--text-muted)]">
          {formatTimestamp(keyRecord.created_at).split(",")[0]}
        </span>
      </div>
    </button>
  );
}
