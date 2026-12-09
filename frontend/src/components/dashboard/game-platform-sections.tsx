"use client";

import React from "react";
import Link from "next/link";
import {
  Activity,
  Clock,
  FileSignature,
  HardDrive,
  KeyRound,
  Lock,
  ShieldCheck,
  UserCheck,
} from "lucide-react";
import type { AuditLog, DashboardSummary } from "@/types/api";
import { useApp } from "@/components/providers/app-provider";
import { VoxelBlockText } from "@/components/art/securesign-block-wordmark";
import { SecureSignModuleFolderGrid } from "@/components/dashboard/securesign-module-folder";
import { GlassButton } from "@/components/ui/arcade-button";
import { GlassCard } from "@/components/ui/arcade-card";
import { PixelBadge, PixelStatus } from "@/components/ui/pixel-badge";
import { formatTimestamp } from "@/lib/utils/format";

/**
 * LEFT COLUMN — Compact Digital Security Overview panel
 * (Inspired by the left column of the game platform layout, strictly digital security telemetry)
 */
export function DigitalSecurityOverview({
  summary,
  loading = false,
  className = "",
}: {
  summary: DashboardSummary | null;
  loading?: boolean;
  className?: string;
}) {
  const { user, localVaultKeys, t } = useApp();

  const rows = [
    {
      label: t.platform.activeKeys,
      value: loading ? "—" : user ? String(summary?.active_public_keys ?? 0).padStart(2, "0") : "—",
      icon: <KeyRound className="h-4 w-4 text-[var(--accent-gold)]" />,
      tone: "text-[var(--accent-gold)]",
    },
    {
      label: t.platform.localVault,
      value:
        localVaultKeys.length > 0
          ? `${String(localVaultKeys.length).padStart(2, "0")} RAM`
          : t.platform.vaultReady,
      icon: <HardDrive className="h-4 w-4 text-[var(--accent-cyan)]" />,
      tone: "text-[var(--accent-cyan)]",
    },
    {
      label: t.platform.docsSigned,
      value: loading ? "—" : user ? String(summary?.documents_signed ?? 0).padStart(2, "0") : "—",
      icon: <FileSignature className="h-4 w-4 text-[var(--accent-lime)]" />,
      tone: "text-[var(--accent-lime)]",
    },
    {
      label: t.platform.verification,
      value: loading
        ? "—"
        : user
          ? `${summary?.successful_verifications ?? 0}/${summary?.total_verifications ?? 0}`
          : t.status.ACTIVE,
      icon: <ShieldCheck className="h-4 w-4 text-[var(--status-valid)]" />,
      tone: "text-[var(--status-valid)]",
    },
    {
      label: t.platform.account,
      value: user ? t.platform.accountSecure : t.platform.accountGuest,
      icon: <UserCheck className="h-4 w-4 text-[var(--accent-violet)]" />,
      tone: user ? "text-[var(--status-valid)]" : "text-[var(--accent-gold)]",
    },
  ];

  return (
    <GlassCard accent="cyan" className={`flex flex-col justify-between p-4 ${className}`}>
      <div>
        <div className="flex items-center justify-between gap-2 border-b border-[var(--glass-border)] pb-2.5">
          <h2 className="font-pixel-label text-[11px] text-[var(--accent-cyan)]">
            {t.platform.securityTitle}
          </h2>
          <Lock className="h-3.5 w-3.5 text-[var(--status-valid)]" aria-hidden="true" />
        </div>

        <ul className="mt-3 space-y-2">
          {rows.map((row) => (
            <li
              key={row.label}
              className="glass-surface-subtle flex items-center justify-between gap-2 rounded-xl px-3 py-2"
            >
              <span className="flex min-w-0 items-center gap-2">
                {row.icon}
                <span className="truncate font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                  {row.label}
                </span>
              </span>
              <span className={`tabular-hud shrink-0 font-mono text-xs font-bold ${row.tone}`}>
                {row.value}
              </span>
            </li>
          ))}
        </ul>

        {/* Compact Cryptographic Protection Note */}
        <div className="glass-surface-subtle mt-3 rounded-xl px-3 py-2.5 text-[11px] leading-relaxed text-[var(--text-secondary)]">
          <div className="mb-1 flex items-center justify-between gap-2">
            <span className="font-mono text-[9.5px] font-bold uppercase tracking-wider text-[var(--accent-cyan)]">
              {t.common.localReady}
            </span>
            <span className="font-mono text-[9.5px] font-bold text-[var(--status-valid)]">
              100%
            </span>
          </div>
          <p className="text-[11px] leading-snug text-[var(--text-secondary)]">
            {t.nav.vaultNote}
          </p>
        </div>
      </div>

      <div className="mt-4 space-y-2.5 border-t border-[var(--glass-border)] pt-3">
        <div className="flex items-center justify-between text-[11px]">
          <span className="font-medium text-[var(--text-secondary)]">Web Crypto API</span>
          <PixelStatus status="ACTIVE" />
        </div>
        <Link href="/keys" className="block">
          <GlassButton variant="gold" size="sm" pixelText className="w-full">
            {t.dashboard.manageKeys}
          </GlassButton>
        </Link>
      </div>
    </GlassCard>
  );
}

/**
 * RIGHT COLUMN — Clean Mascot-Free Mission Feed & System Telemetry
 */
export function MissionFeedPanel({
  logs,
  loading = false,
  error = null,
  className = "",
}: {
  logs: AuditLog[];
  loading?: boolean;
  error?: string | null;
  className?: string;
}) {
  const { t } = useApp();

  return (
    <GlassCard accent="purple" className={`flex flex-col justify-between p-4 ${className}`}>
      <div className="flex min-h-0 flex-1 flex-col">
        <div className="flex items-center justify-between gap-2 border-b border-[var(--glass-border)] pb-2.5">
          <div>
            <h2 className="font-pixel-label text-[11px] text-[var(--accent-violet)]">
              {t.platform.missionFeedTitle}
            </h2>
            <p className="mt-0.5 text-[11px] text-[var(--text-secondary)]">
              {t.platform.missionFeedSub}
            </p>
          </div>
          <Link href="/history" className="font-mono text-[10px] font-semibold text-[var(--accent-cyan)] hover:underline">
            {t.common.all} →
          </Link>
        </div>

        {/* Compact System Status Information Card (No Mascots — Clean Lucide Security Telemetry) */}
        <div className="glass-surface-subtle my-3 flex items-center gap-3 rounded-xl px-3 py-2.5">
          <span
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[var(--accent-cyan)]/40 bg-[var(--accent-cyan)]/12 text-[var(--accent-cyan)]"
            aria-hidden="true"
          >
            <Activity className="h-4.5 w-4.5" />
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[var(--accent-cyan)]">
                {error ? "STATUS ALERT" : loading ? "SYNCING" : "CRYPTO TELEMETRY"}
              </span>
              <span className="inline-flex items-center gap-1 font-mono text-[9px] font-semibold text-[var(--status-valid)]">
                <span className="h-1.5 w-1.5 rounded-full bg-[var(--status-valid)]" />
                ONLINE
              </span>
            </div>
            <p className="mt-0.5 text-xs leading-snug text-[var(--text-primary)]">
              {error
                ? t.mascots.securityBot.warning
                : loading
                  ? t.common.loading
                  : t.mascots.securityBot.idle}
            </p>
          </div>
        </div>

        <div className="max-h-72 space-y-2 overflow-y-auto pr-0.5">
          {loading ? (
            <p className="py-4 text-center font-mono text-xs text-[var(--text-muted)]">
              {t.common.loading}
            </p>
          ) : logs.length === 0 ? (
            <div className="glass-surface-subtle flex items-center gap-2.5 rounded-xl p-3 text-xs text-[var(--text-secondary)]">
              <Clock className="h-4 w-4 shrink-0 text-[var(--accent-cyan)]" aria-hidden="true" />
              <span>{t.mascots.voxelDog.empty}</span>
            </div>
          ) : (
            logs.slice(0, 6).map((log) => {
              const details = log.details || {};
              const docName =
                typeof details.document_name === "string" ? details.document_name : null;
              const keyName = typeof details.key_name === "string" ? details.key_name : null;
              const actionTitle =
                (t.history.actions as Record<string, string>)[log.action] ||
                log.action.replace(/_/g, " ");

              return (
                <div
                  key={log.id}
                  className="glass-surface-subtle rounded-xl px-3 py-2 text-xs transition-colors"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate font-display-heading text-[11px] font-bold text-[var(--text-primary)]">
                      {actionTitle}
                    </span>
                    <span className="shrink-0 font-mono text-[9px] text-[var(--text-muted)]">
                      {formatTimestamp(log.created_at).split(",")[1]?.trim() || ""}
                    </span>
                  </div>
                  {(docName || keyName) && (
                    <p className="mt-0.5 truncate font-mono text-[10px] text-[var(--accent-cyan)]">
                      {docName || keyName}
                    </p>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>

      <div className="mt-4 space-y-2.5">
        {/* Compact 2-Column Technical Posture Summary */}
        <div className="grid grid-cols-2 gap-2">
          <div className="glass-surface-subtle flex items-center gap-2 rounded-xl px-2.5 py-2">
            <Lock className="h-3.5 w-3.5 shrink-0 text-[var(--status-valid)]" aria-hidden="true" />
            <div className="min-w-0 leading-tight">
              <span className="block font-mono text-[9px] uppercase text-[var(--text-muted)]">
                PRIVATE KEY
              </span>
              <span className="block truncate font-mono text-[10px] font-bold text-[var(--text-primary)]">
                100% LOCAL
              </span>
            </div>
          </div>
          <div className="glass-surface-subtle flex items-center gap-2 rounded-xl px-2.5 py-2">
            <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[var(--accent-cyan)]" aria-hidden="true" />
            <div className="min-w-0 leading-tight">
              <span className="block font-mono text-[9px] uppercase text-[var(--text-muted)]">
                STANDARD
              </span>
              <span className="block truncate font-mono text-[10px] font-bold text-[var(--text-primary)]">
                P-256 · SHA-256
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-[var(--glass-border)] pt-2.5">
          <span className="font-mono text-[10px] text-[var(--text-secondary)]">
            {t.history.badge}
          </span>
          <Link href="/history" className="font-mono text-[11px] font-semibold text-[var(--accent-lime)] hover:underline">
            {t.nav.history} →
          </Link>
        </div>
      </div>
    </GlassCard>
  );
}

/**
 * BOTTOM ROW — Interactive SecureSign Crystal Voxel Module Folders
 * Five React Bits glass folders (one open at a time) revealing real module action cards.
 */
export function ModuleRoomsStrip() {
  const { t } = useApp();

  return (
    <section
      aria-label={t.platform.moduleRoomsTitle}
      className="relative mx-auto max-w-[1140px] overflow-visible space-y-4 pt-2"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="glass-surface inline-flex flex-wrap items-center gap-3 rounded-2xl px-4 py-2.5">
          <div>
            <VoxelBlockText
              text={t.platform.moduleRoomsTitle}
              as="h2"
              size="card"
              tone="cyan"
              align="left"
              maxCharsPerLine={26}
            />
            <p className="mt-1 text-xs text-[var(--text-secondary)]">{t.platform.moduleRoomsSub}</p>
          </div>
          <PixelBadge tone="cyan" pixel>
            5 STATIONS READY
          </PixelBadge>
        </div>
      </div>

      <SecureSignModuleFolderGrid />
    </section>
  );
}
