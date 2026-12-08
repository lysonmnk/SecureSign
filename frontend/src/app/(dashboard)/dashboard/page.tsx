"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { FileSignature, ShieldCheck } from "lucide-react";
import type { DashboardSummary } from "@/types/api";
import { fetchDashboardSummary } from "@/lib/api/signatures";
import { useApp } from "@/components/providers/app-provider";
import { SecureSignBlockWordmark } from "@/components/art/securesign-block-wordmark";
import { FeaturedMissionCarousel } from "@/components/dashboard/featured-mission-carousel";
import {
  DigitalSecurityOverview,
  MissionFeedPanel,
  ModuleRoomsStrip,
} from "@/components/dashboard/game-platform-sections";
import { GlassButton } from "@/components/ui/arcade-button";
import { GlassCard } from "@/components/ui/arcade-card";
import { PixelBadge } from "@/components/ui/pixel-badge";

/**
 * MISSION CONTROL — Game-Platform 3-Column + Bottom Module Rooms Composition
 * Top: Horizontal Glass Navbar (from layout)
 * Left: Compact Digital Security Overview
 * Center: Large Interactive Featured Mission Carousel
 * Right: Mission Feed & Contextual Mascot Assistant
 * Bottom: Horizontal SecureSign Module Rooms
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
      {/* Ultra-Glossy Crystal Welcome Panel: Left Guardian Knight | Center 3D SECURESIGN Block Wordmark | Right Crystal Dragon + Fox Explorer */}
      <div className="group relative mt-3 overflow-visible rounded-3xl px-5 py-5 sm:px-7 sm:py-6">
        <div aria-hidden="true" className="glass-crystal-shell" />
        <div className="relative z-10 grid items-center gap-4 md:grid-cols-[200px_1fr] lg:grid-cols-[235px_1fr_235px] xl:grid-cols-[260px_1fr_260px]">
          {/* LEFT: Anchored Large Guardian Knight with contact shadow */}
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

          {/* CENTER: Heroic 3D Extruded SECURESIGN Block Wordmark + Subtitle + Aligned Primary Actions */}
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

          {/* RIGHT: Balanced Voxel Character Duo (Crystal Dragon + Fox Explorer) filling right side cleanly! */}
          <div className="relative hidden flex-col items-center justify-center lg:-mt-14 lg:-mb-2 lg:-mr-4 lg:flex">
            <div className="relative flex items-end justify-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/mascots/fox-explorer.png"
                alt="Fox Explorer"
                className="animate-float-bob relative z-20 -mr-10 mb-1 h-24 w-24 object-contain drop-shadow-[0_14px_18px_rgba(6,16,36,0.44)] xl:h-28 xl:w-28"
              />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/mascots/crystal-dragon.png"
                alt="Crystal Dragon"
                className="animate-float-tilt relative z-10 h-52 w-52 object-contain drop-shadow-[0_18px_24px_rgba(6,16,36,0.48)] xl:h-64 xl:w-64"
              />
            </div>
            <span
              aria-hidden="true"
              className="pointer-events-none -mt-3 block h-3.5 w-36 rounded-full bg-emerald-950/35 blur-sm"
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

      {/* CORE GAME-PLATFORM 3-COLUMN COMPOSITION — 23% Left | 52% Center Carousel | 25% Right Feed */}
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(250px,23%)_minmax(0,1fr)_minmax(280px,25%)]">
        {/* LEFT (23%): Compact Content-Driven Digital Security Overview */}
        <div className="min-w-0">
          <DigitalSecurityOverview summary={summary} loading={loading} />
        </div>

        {/* CENTER (52%): Visually Dominant Crystal Mission Carousel */}
        <div className="flex min-w-0 items-start justify-center">
          <FeaturedMissionCarousel className="w-full" />
        </div>

        {/* RIGHT (25%): Compact Content-Driven Mission Feed & Readable Security Bot */}
        <div className="min-w-0">
          <MissionFeedPanel
            logs={summary?.recent_activities ?? []}
            loading={loading}
            error={error}
          />
        </div>
      </div>

      {/* BOTTOM: Horizontal SecureSign Module Rooms */}
      <ModuleRoomsStrip />
    </div>
  );
}
