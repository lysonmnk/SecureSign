"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Cpu,
  FileSignature,
  HardDrive,
  KeyRound,
  Lock,
  ScrollText,
  ShieldCheck,
  UserCheck,
} from "lucide-react";
import type { AuditLog, DashboardSummary } from "@/types/api";
import { useApp } from "@/components/providers/app-provider";
import {
  MASCOT_REGISTRY,
  type MascotCharacter,
} from "@/components/mascots/securesign-mascot";
import { GlassButton } from "@/components/ui/arcade-button";
import { GlassCard, type ArcadeAccent } from "@/components/ui/arcade-card";
import { PixelBadge, PixelStatus } from "@/components/ui/pixel-badge";
import { formatTimestamp } from "@/lib/utils/format";

/**
 * LEFT COLUMN — Compact Digital Security Overview panel
 * (Inspired by the left column of the game platform layout, strictly digital security telemetry)
 */
export function DigitalSecurityOverview({
  summary,
  loading = false,
}: {
  summary: DashboardSummary | null;
  loading?: boolean;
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
    <GlassCard accent="cyan" className="flex flex-col p-4">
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
            <span className="flex items-center gap-2 min-w-0">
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

      <div className="mt-3.5 space-y-2 border-t border-[var(--glass-border)] pt-3">
        <div className="flex items-center justify-between text-[11px]">
          <span className="font-medium text-[var(--text-secondary)]">Web Crypto</span>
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
 * RIGHT COLUMN — Mission Feed & Contextual Mascot Assistant
 * (Inspired by the right panel of the game platform layout, strictly real activity metadata)
 */
export function MissionFeedPanel({
  logs,
  loading = false,
  error = null,
}: {
  logs: AuditLog[];
  loading?: boolean;
  error?: string | null;
}) {
  const { t } = useApp();

  return (
    <GlassCard accent="purple" className="flex flex-col p-4">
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

      {/* Clean 2-Column Security Bot Assistant Card (zero awkward wrapping) */}
      <div className="glass-surface-subtle my-3 flex items-center gap-3 rounded-xl p-2.5">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={
            logs.length > 0
              ? MASCOT_REGISTRY["security-bot"].imageSrc
              : MASCOT_REGISTRY["voxel-dog"].imageSrc
          }
          alt={logs.length > 0 ? t.mascots.securityBot.name : t.mascots.voxelDog.name}
          className="animate-float-gentle h-16 w-16 shrink-0 object-contain drop-shadow-[0_10px_14px_rgba(3,10,24,0.42)]"
        />
        <div className="min-w-0 flex-1 space-y-0.5">
          <p className="font-pixel-label text-[10px] uppercase text-[var(--accent-cyan)]">
            {logs.length > 0 ? t.mascots.securityBot.name : t.mascots.voxelDog.name}
          </p>
          <p className="font-mono text-[10px] text-[var(--text-muted)]">
            {logs.length > 0 ? t.mascots.securityBot.role : t.mascots.voxelDog.role}
          </p>
          <p className="pt-0.5 text-xs leading-snug text-[var(--text-primary)]">
            {error
              ? t.mascots.securityBot.warning
              : loading
                ? t.common.loading
                : logs.length > 0
                  ? t.mascots.securityBot.idle
                  : t.mascots.voxelDog.idle}
          </p>
        </div>
      </div>

      <div className="space-y-2 max-h-52 overflow-y-auto pr-0.5">
          {loading ? (
            <p className="py-4 text-center font-mono text-xs text-[var(--text-muted)]">
              {t.common.loading}
            </p>
          ) : logs.length === 0 ? (
            <div className="glass-surface-subtle rounded-xl p-3 text-center text-xs text-[var(--text-secondary)]">
              {t.mascots.voxelDog.empty}
            </div>
          ) : (
            logs.slice(0, 5).map((log) => {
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
                  className="glass-surface-subtle rounded-xl px-3 py-2.5 text-xs transition-colors hover:border-[var(--accent-cyan)]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate font-display-heading font-bold text-[var(--text-primary)]">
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
      <div className="mt-3 space-y-2.5">
        {/* Compact Companion Duo + Local Web Crypto Posture */}
        <div className="glass-surface-subtle flex items-center gap-3 rounded-xl p-2.5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/mascots/companion-duo.png"
            alt="Companion Duo"
            loading="lazy"
            className="animate-float-gentle h-20 w-20 shrink-0 object-contain drop-shadow-[0_10px_14px_rgba(3,10,24,0.42)]"
          />
          <div className="min-w-0 space-y-1">
            <span className="font-pixel-label block text-[9px] text-[var(--accent-cyan)]">
              {t.mascots.companionDuo.name}
            </span>
            <p className="text-[11px] leading-snug text-[var(--text-secondary)]">
              {t.mascots.companionDuo.idle}
            </p>
            <div className="flex flex-wrap gap-1 pt-0.5">
              <span className="glass-clear rounded px-1.5 py-0.5 font-mono text-[9px] font-semibold text-[var(--status-valid)]">
                SHA-256
              </span>
              <span className="glass-clear rounded px-1.5 py-0.5 font-mono text-[9px] font-semibold text-[var(--accent-cyan)]">
                P-256
              </span>
              <span className="glass-clear rounded px-1.5 py-0.5 font-mono text-[9px] font-semibold text-[var(--accent-gold)]">
                LOCAL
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
 * BOTTOM ROW — Horizontal SecureSign Module Rooms
 * (Inspired by the bottom horizontal room cards in the game platform layout)
 */
export function ModuleRoomsStrip() {
  const { t, playSound } = useApp();

  const rooms: Array<{
    key: keyof typeof t.landing.moduleCards;
    href: string;
    accent: ArcadeAccent;
    mascot: MascotCharacter;
    propSrc: string;
    icon: React.ComponentType<{ className?: string }>;
    tint: string;
  }> = [
    {
      key: "keys",
      href: "/keys",
      accent: "gold",
      mascot: "key-vault-pig",
      propSrc: "/images/props/voxel-key.png",
      icon: KeyRound,
      tint: "from-[#FFD15A]/22 to-transparent",
    },
    {
      key: "signing",
      href: "/signing",
      accent: "lime",
      mascot: "hash-slime",
      propSrc: "/images/props/voxel-document-seal.png",
      icon: FileSignature,
      tint: "from-[#C9F34A]/20 to-transparent",
    },
    {
      key: "verification",
      href: "/verification",
      accent: "cyan",
      mascot: "golden-golem",
      propSrc: "/images/props/voxel-shield-portal.png",
      icon: ShieldCheck,
      tint: "from-[#45DDF5]/22 to-transparent",
    },
    {
      key: "inspector",
      href: "/inspector",
      accent: "purple",
      mascot: "crypto-owl",
      propSrc: "/images/props/voxel-crypto-crystal.png",
      icon: Cpu,
      tint: "from-[#9C6AFF]/22 to-transparent",
    },
    {
      key: "history",
      href: "/history",
      accent: "pink",
      mascot: "voxel-dog",
      propSrc: "/images/props/voxel-quest-journal.png",
      icon: ScrollText,
      tint: "from-[#428FFF]/20 to-transparent",
    },
  ];

  return (
    <section aria-label={t.platform.moduleRoomsTitle} className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="glass-surface inline-flex flex-wrap items-center gap-3 rounded-2xl px-4 py-2.5">
          <div>
            <h2 className="font-display-heading text-xl font-bold uppercase tracking-wide text-[var(--text-primary)] sm:text-2xl">
              {t.platform.moduleRoomsTitle}
            </h2>
            <p className="text-xs text-[var(--text-secondary)]">{t.platform.moduleRoomsSub}</p>
          </div>
          <PixelBadge tone="cyan" pixel>
            5 STATIONS READY
          </PixelBadge>
        </div>
      </div>

      <div className="grid gap-x-4 gap-y-14 pt-10 sm:grid-cols-2 lg:grid-cols-5">
        {rooms.map((room, idx) => {
          const Icon = room.icon;
          const copy = t.landing.moduleCards[room.key];
          const mascotImg = MASCOT_REGISTRY[room.mascot].imageSrc;
          const motionClass =
            idx % 3 === 0
              ? "animate-float-gentle"
              : idx % 3 === 1
                ? "animate-float-bob"
                : "animate-float-tilt";

          return (
            <Link
              key={room.key}
              href={room.href}
              onClick={() => playSound("openModule")}
              className="group relative block h-full overflow-visible rounded-2xl transition-transform duration-300 hover:-translate-y-1.5"
            >
              {/* Clipped Ultra-Glossy Crystal Backdrop Shell */}
              <div
                aria-hidden="true"
                className={`glass-crystal-shell bg-gradient-to-b ${room.tint}`}
              />

              <div className="relative z-10 flex h-full flex-col justify-between p-4">
                <div>
                  {/* Oversized Collectible 3D Prop (128px) + Mascot (128px) breaking boldly ABOVE the crystal rim! */}
                  <div className="-mt-16 mb-2 flex items-end justify-center overflow-visible">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={room.propSrc}
                      alt={copy.title}
                      loading="lazy"
                      className="h-30 w-30 shrink-0 object-contain drop-shadow-[0_16px_20px_rgba(3,10,24,0.46)] transition-transform duration-300 group-hover:scale-108"
                    />
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={mascotImg}
                      alt=""
                      aria-hidden="true"
                      loading="lazy"
                      className={`-ml-8 h-30 w-30 shrink-0 object-contain drop-shadow-[0_14px_18px_rgba(3,10,24,0.46)] transition-transform duration-300 group-hover:scale-108 ${motionClass}`}
                    />
                  </div>

                  <div className="mb-2.5 flex items-center justify-between gap-2">
                    <PixelBadge tone={room.accent} pixel>
                      {copy.tag}
                    </PixelBadge>
                    <Icon className="h-4 w-4 text-[var(--text-primary)]" aria-hidden="true" />
                  </div>

                  <div className="glass-surface-subtle rounded-xl p-3">
                    <h3 className="font-display-heading text-base font-bold text-[var(--text-primary)]">
                      {copy.title}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                      {copy.desc}
                    </p>
                  </div>
                </div>

                <span className="mt-3.5 inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-[var(--accent-cyan)]">
                  {t.landing.launchModule}
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
