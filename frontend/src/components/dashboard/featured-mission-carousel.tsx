"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight, Sparkles } from "lucide-react";
import CircularCarousel, {
  type CircularCarouselHandle,
  type CircularCarouselItem,
} from "@/components/CircularCarousel";
import { useApp } from "@/components/providers/app-provider";
import { VoxelBlockText, type VoxelBlockTone } from "@/components/art/securesign-block-wordmark";
import { GlassButton, type ArcadeButtonVariant } from "@/components/ui/arcade-button";
import { PixelBadge, type PixelBadgeTone } from "@/components/ui/pixel-badge";
import { cn } from "@/lib/utils/format";

interface MissionConfig {
  id: "keys" | "signing" | "verification" | "inspector" | "history";
  href: string;
  imageSrc: string;
  imageAlt: string;
  ctaVariant: ArcadeButtonVariant;
  badgeTone: PixelBadgeTone;
  wordmarkTone: VoxelBlockTone;
  accentTint: string;
  symbolChips: string[];
}

/**
 * Centralized single source of truth for SecureSign's 5 Featured Missions.
 * Strictly object-only cryptographic symbols (zero mascots in carousel).
 */
export const SECURESIGN_FEATURED_MISSIONS: readonly MissionConfig[] = [
  {
    id: "keys",
    href: "/keys",
    imageSrc: "/images/missions/mission-key-vault.webp",
    imageAlt: "Golden cryptographic key representing ECDSA P-256 key generation",
    ctaVariant: "gold",
    badgeTone: "gold",
    wordmarkTone: "gold",
    accentTint: "from-[#FFD15A]/20 via-transparent to-[#45DDF5]/12",
    symbolChips: ["ECDSA P-256", "AES-256-GCM", ".SSKEY"],
  },
  {
    id: "signing",
    href: "/signing",
    imageSrc: "/images/missions/mission-signing.webp",
    imageAlt: "Digital document with signing pen and glowing signature seal",
    ctaVariant: "lime",
    badgeTone: "lime",
    wordmarkTone: "lime",
    accentTint: "from-[#C9F34A]/20 via-transparent to-[#45DDF5]/12",
    symbolChips: ["SHA-256", "IEEE-P1363", ".SIG.JSON"],
  },
  {
    id: "verification",
    href: "/verification",
    imageSrc: "/images/missions/mission-verification.webp",
    imageAlt: "Security shield and cryptographic verification portal",
    ctaVariant: "cyan",
    badgeTone: "cyan",
    wordmarkTone: "cyan",
    accentTint: "from-[#24BFA9]/20 via-transparent to-[#45DDF5]/14",
    symbolChips: ["TRUSTED JWK", "VALID / INVALID", "LOCAL CHECK"],
  },
  {
    id: "inspector",
    href: "/inspector",
    imageSrc: "/images/missions/mission-crypto-lab.webp",
    imageAlt: "Cryptographic crystal and SHA-256 inspection visual",
    ctaVariant: "purple",
    badgeTone: "purple",
    wordmarkTone: "violet",
    accentTint: "from-[#9C6AFF]/22 via-transparent to-[#45DDF5]/12",
    symbolChips: ["r || s (64B)", "Q(x, y)", "RFC 7638"],
  },
  {
    id: "history",
    href: "/history",
    imageSrc: "/images/missions/mission-quest-log.webp",
    imageAlt: "Digital mission journal and cryptographic audit timeline",
    ctaVariant: "cyan",
    badgeTone: "cyan",
    wordmarkTone: "crystal",
    accentTint: "from-[#79B968]/20 via-transparent to-[#FFD15A]/12",
    symbolChips: ["AUDIT LOG", "METADATA ONLY", "TIMELINE"],
  },
];

/**
 * Responsive numeric cardWidth matching the target 1440px proportion (~270px active card
 * inside a ~395-415px stage so the visual dominates without vertical blank space).
 */
function useResponsiveCardWidth(): number {
  const [cardWidth, setCardWidth] = useState(260);

  useEffect(() => {
    const compute = () => {
      const w = window.innerWidth;
      if (w >= 1440) return 270;
      if (w >= 1280) return 250;
      if (w >= 1024) return 225;
      if (w >= 640) return 210;
      return 178;
    };
    const update = () => setCardWidth(compute());
    update();
    window.addEventListener("resize", update, { passive: true });
    return () => window.removeEventListener("resize", update);
  }, []);

  return cardWidth;
}

/**
 * CENTER DASHBOARD SHOWCASE — Tightly proportioned React Bits CircularCarousel
 * (outer ~620-680px, stage ~380-420px, compact detail panel ~160px directly below).
 */
export function FeaturedMissionCarousel({ className }: { className?: string }) {
  const { t, resolvedTheme, playSound } = useApp();
  const carouselRef = useRef<CircularCarouselHandle | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const cardWidth = useResponsiveCardWidth();
  const isNight = resolvedTheme === "dark";

  const missions = t.platform.missions;
  const folderLabels = t.platform.moduleFolders;

  const carouselItems = useMemo<CircularCarouselItem[]>(() => {
    return SECURESIGN_FEATURED_MISSIONS.map((cfg, idx) => ({
      src: cfg.imageSrc,
      alt: cfg.imageAlt,
      title: missions[idx]?.title ?? cfg.id,
      subtitle: folderLabels[cfg.id].label,
    }));
  }, [folderLabels, missions]);

  const handleMissionChange = useCallback(
    (index: number) => {
      setActiveIndex(index);
      playSound("select");
    },
    [playSound]
  );

  const handleMissionSelect = useCallback(
    (_item: CircularCarouselItem, index: number) => {
      setActiveIndex(index);
      playSound("select");
    },
    [playSound]
  );

  const handlePrev = useCallback(() => {
    playSound("select");
    carouselRef.current?.previous();
  }, [playSound]);

  const handleNext = useCallback(() => {
    playSound("select");
    carouselRef.current?.next();
  }, [playSound]);

  const handleGoTo = useCallback(
    (index: number) => {
      playSound("select");
      carouselRef.current?.goTo(index);
    },
    [playSound]
  );

  const activeCfg = SECURESIGN_FEATURED_MISSIONS[activeIndex] ?? SECURESIGN_FEATURED_MISSIONS[0];
  const activeCopy = missions[activeIndex] ?? missions[0];
  const activeModuleSubtitle = folderLabels[activeCfg.id].label;

  return (
    <section
      aria-label="Featured SecureSign Missions"
      className={cn("relative w-full min-w-0", className)}
    >
      <div className="group relative overflow-visible rounded-[2rem] px-4 py-3.5 sm:px-5 sm:py-4">
        {/* Ultra-Glossy Crystal Backdrop Shell */}
        <div
          aria-hidden="true"
          className={cn(
            "glass-crystal-shell rounded-[2rem] bg-gradient-to-br transition-all duration-500",
            activeCfg.accentTint
          )}
        />

        {/* TOP: Compact Aligned Mission Badges */}
        <div className="relative z-20 flex flex-wrap items-center justify-between gap-2 px-1">
          <div className="flex items-center gap-2">
            <PixelBadge tone={activeCfg.badgeTone} pixel>
              {activeCopy.code}
            </PixelBadge>
            <span className="glass-clear rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[var(--text-primary)]">
              {activeModuleSubtitle}
            </span>
          </div>
          <span className="glass-clear inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[var(--text-primary)]">
            <Sparkles className="h-3 w-3 text-[var(--accent-cyan)]" aria-hidden="true" />
            {activeCopy.badge}
          </span>
        </div>

        {/* CENTER: Tightly Proportioned 3D Cylinder Stage (~380-415px desktop) */}
        <div className="mission-carousel-stage relative z-10 mt-1 h-[310px] w-full sm:h-[360px] lg:h-[385px] xl:h-[405px]">
          <CircularCarousel
            ref={carouselRef}
            items={carouselItems}
            preset="cylinder"
            intro="rise"
            cardWidth={cardWidth}
            aspectRatio={0.9}
            gap={22}
            tilt={-4}
            perspective={2100}
            curve={0.78}
            autoplay="off"
            speed={8}
            direction="left"
            draggable
            momentum={0.32}
            snap
            pauseOnHover
            focusOnClick
            parallax={0.1}
            stretch={0.06}
            depthFade={0.24}
            fadeColor={isNight ? "#0B1B36" : "#17354B"}
            innerShade={0.45}
            cornerRadius={18}
            captions={false}
            ariaLabel="SecureSign Featured Missions 3D Carousel"
            onChange={handleMissionChange}
            onItemClick={handleMissionSelect}
          />

          <button
            type="button"
            onClick={handlePrev}
            aria-label={t.platform.prevMission}
            className="glass-surface-elevated absolute top-1/2 left-1 z-30 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full text-[var(--text-primary)] transition-transform hover:scale-110 active:scale-95 cursor-pointer sm:left-2 sm:h-10 sm:w-10"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={handleNext}
            aria-label={t.platform.nextMission}
            className="glass-surface-elevated absolute top-1/2 right-1 z-30 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full text-[var(--text-primary)] transition-transform hover:scale-110 active:scale-95 cursor-pointer sm:right-2 sm:h-10 sm:w-10"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>

        {/* BOTTOM: Compact Active Mission Detail Panel (~165px) kept tight to the 3D cylinder */}
        <div
          data-active-mission={activeCfg.id}
          data-active-index={activeIndex}
          className="glass-surface-subtle relative z-20 -mt-1 space-y-2 rounded-2xl px-4 py-3 text-center"
        >
          <VoxelBlockText
            text={activeCopy.title}
            as="h2"
            size="card"
            tone={activeCfg.wordmarkTone}
            align="center"
            maxCharsPerLine={24}
          />
          <p className="mx-auto max-w-md text-xs leading-snug text-[var(--text-secondary)] sm:text-[13px]">
            {activeCopy.desc}
          </p>

          <div className="flex flex-wrap items-center justify-center gap-2 pt-0.5">
            <div className="flex flex-wrap items-center justify-center gap-1.5">
              {activeCfg.symbolChips.map((chip) => (
                <span
                  key={chip}
                  className="glass-clear rounded-md px-2 py-0.5 font-mono text-[9px] font-semibold text-[var(--text-secondary)]"
                >
                  {chip}
                </span>
              ))}
            </div>
            <Link href={activeCfg.href} onClick={() => playSound("openModule")}>
              <GlassButton
                variant={activeCfg.ctaVariant}
                size="md"
                pixelText
                rightIcon={<ArrowRight className="h-3.5 w-3.5" />}
              >
                {activeCopy.cta}
              </GlassButton>
            </Link>
          </div>
        </div>

        {/* Compact Step Indicators */}
        <div className="relative z-20 mt-2.5 flex items-center justify-center gap-2">
          {SECURESIGN_FEATURED_MISSIONS.map((cfg, idx) => {
            const isActive = idx === activeIndex;
            const label = missions[idx]?.title ?? cfg.id;
            return (
              <button
                key={cfg.id}
                type="button"
                onClick={() => handleGoTo(idx)}
                aria-label={`${label} (${idx + 1}/${SECURESIGN_FEATURED_MISSIONS.length})`}
                aria-current={isActive ? "true" : undefined}
                className={cn(
                  "h-2 rounded-full transition-all duration-300 cursor-pointer",
                  isActive
                    ? "w-8 bg-[var(--accent-cyan)] shadow-[0_0_10px_rgba(69,221,245,0.65)]"
                    : "w-2 bg-[var(--text-muted)]/45 hover:bg-[var(--text-secondary)]"
                )}
              />
            );
          })}
        </div>
      </div>
    </section>
  );
}
