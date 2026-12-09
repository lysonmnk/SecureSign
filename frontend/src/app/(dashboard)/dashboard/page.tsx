"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { FileSignature, ShieldCheck } from "lucide-react";
import type { DashboardSummary } from "@/types/api";
import { fetchDashboardSummary } from "@/lib/api/signatures";
import { useApp } from "@/components/providers/app-provider";
import { SecureSignBlockWordmark } from "@/components/art/securesign-block-wordmark";
import {
  DigitalSecurityOverview,
  MissionFeedPanel,
} from "@/components/dashboard/game-platform-sections";
import { RuangModulFlipGateway } from "@/components/dashboard/ruang-modul-flip-card";
import { GlassButton } from "@/components/ui/arcade-button";
import { GlassCard } from "@/components/ui/arcade-card";
import { PixelBadge } from "@/components/ui/pixel-badge";

/**
 * MISSION CONTROL — Clean 3-Column Single FlipCard Dashboard
 * Top: Horizontal Glass Navbar (from layout)
 * Welcome Hero: Approved Guardian Knight Chicken (ONLY Dashboard mascot) + 3D SECURESIGN Wordmark
 * Main 3 Columns (~27% | 46% | 27%):
 *   Left:   Digital Security Overview (KEAMANAN DIGITAL)
 *   Center: Exactly ONE completely transparent FlipCard gateway to Ruang Modul (/modules)
 *   Right:  Mascot-free Mission Feed (UMPAN MISI)
 */
export default function DashboardPage() {
  const { user, authLoading, t } = useApp();
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) {
      setSummary(null);
      return;
    }
    let cancelled = false;
    setLoading(true);
    setError(null);
    fetchDashboardSummary()
      .then((data) => {
        if (!cancelled) setSummary(data);
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Failed to load dashboard telemetry.");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [user]);

  return (
    <div className="space-y-6 pt-3">
      {/* Welcome Hero: Approved Guardian Knight Chicken (Left) | Centered 3D SECURESIGN Block Wordmark */}
      <div className="group relative mt-3 overflow-visible rounded-3xl px-5 py-5 sm:px-7 sm:py-6">
        <div aria-hidden="true" className="glass-crystal-shell" />
        <div className="relative z-10 grid items-center gap-5 md:grid-cols-[200px_1fr] lg:grid-cols-[235px_1fr_210px] xl:grid-cols-[260px_1fr_250px]">
          {/* LEFT: Guardian Knight Chicken */}
          <div className="relative -mt-10 mb-0 flex flex-col items-center justify-center md:-mt-14 md:-mb-2 md:-ml-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/mascots/guardian-knight-chicken.png"
              alt="Guardian Knight"
              className="animate-float-gentle relative z-10 h-44 w-44 object-contain drop-shadow-[0_18px_22px_rgba(6,16,36,0.46)] md:h-56 md:w-56 xl:h-68 xl:w-68"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none -mt-3 block h-3.5 w-36 rounded-full bg-emerald-950/35 blur-sm"
            />
          </div>

          {/* CENTER: Heroic 3D Extruded SECURESIGN Block Wordmark + Subtitle + Primary Actions */}
          <div className="flex min-w-0 flex-col items-center text-center">
            <PixelBadge tone="cyan" pixel className="mb-1.5">
              {t.dashboard.title}
            </PixelBadge>
            <SecureSignBlockWordmark className="w-full" />
            <p className="mt-2 max-w-2xl rounded-full bg-[var(--bg-elevated)]/45 px-4 py-1 text-sm leading-relaxed font-semibold text-[var(--text-primary)] backdrop-blur-xs sm:text-base">
              {t.dashboard.subtitle}
            </p>
            <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
              <Link href="/signing">
                <GlassButton
                  variant="lime"
                  size="md"
                  pixelText
                  leftIcon={<FileSignature className="h-4 w-4" />}
                >
                  {t.dashboard.signDocument}
                </GlassButton>
              </Link>
              <Link href="/verification">
                <GlassButton
                  variant="cyan"
                  size="md"
                  pixelText
                  leftIcon={<ShieldCheck className="h-4 w-4" />}
                >
                  {t.dashboard.verifyDocument}
                </GlassButton>
              </Link>
            </div>
          </div>

          {/* RIGHT: Crystal Shield Sentinel Hero Companion (balances Guardian Knight cleanly) */}
          <div className="relative hidden flex-col items-center justify-center lg:-mt-10 lg:-mb-2 lg:-mr-3 lg:flex">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/mascots/hero-crystal-sentinel.png"
              alt="Crystal Shield Sentinel"
              className="animate-float-gentle relative z-10 h-48 w-48 object-contain drop-shadow-[0_18px_24px_rgba(6,16,36,0.46)] xl:h-60 xl:w-60"
              style={{ animationDelay: "0.75s" }}
            />
            <span
              aria-hidden="true"
              className="pointer-events-none -mt-3 block h-3.5 w-32 rounded-full bg-emerald-950/35 blur-sm"
            />
          </div>
        </div>
      </div>

      {!authLoading && !user && (
        <GlassCard accent="gold" className="p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display-heading text-base font-bold text-[var(--accent-gold)]">
                {t.dashboard.authNoticeTitle}
              </h2>
              <p className="text-xs text-[var(--text-secondary)]">{t.dashboard.authNoticeDesc}</p>
            </div>
            <div className="flex gap-2">
              <Link href="/login">
                <GlassButton variant="gold" size="sm" pixelText>
                  {t.common.signIn}
                </GlassButton>
              </Link>
              <Link href="/register">
                <GlassButton variant="secondary" size="sm">
                  {t.common.register}
                </GlassButton>
              </Link>
            </div>
          </div>
        </GlassCard>
      )}

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-[var(--status-invalid)] bg-[var(--status-invalid-bg)] px-4 py-3 text-sm text-[var(--status-invalid)]"
        >
          {error}
        </div>
      )}

      {/* MAIN 3-COLUMN COMPOSITION — 27% Digital Security | 46% Single Transparent FlipCard | 27% Mission Feed */}
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(250px,27%)_minmax(0,1fr)_minmax(250px,27%)]">
        {/* 1. LEFT (27%): Digital Security Overview */}
        <div className="min-w-0">
          <DigitalSecurityOverview summary={summary} loading={loading} />
        </div>

        {/* 2. CENTER (46%): Single Completely Transparent FlipCard Gateway */}
        <div className="flex min-w-0 items-center justify-center overflow-visible">
          <RuangModulFlipGateway />
        </div>

        {/* 3. RIGHT (27%): Clean Mission Feed + Crowned Pig in Bottom-Right */}
        <div className="flex min-w-0 flex-col gap-4">
          <MissionFeedPanel
            logs={summary?.recent_activities ?? []}
            loading={loading}
            error={error}
          />
          <div className="pointer-events-none flex justify-end pr-2 select-none">
            <div className="relative flex flex-col items-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/mascots/key-vault-pig.png"
                alt="Key Vault Pig"
                className="animate-float-gentle h-36 w-36 object-contain drop-shadow-[0_16px_22px_rgba(6,16,36,0.44)] sm:h-44 sm:w-44 lg:h-48 lg:w-48"
              />
              <span
                aria-hidden="true"
                className="-mt-3 block h-3 w-28 rounded-full bg-emerald-950/35 blur-sm"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
