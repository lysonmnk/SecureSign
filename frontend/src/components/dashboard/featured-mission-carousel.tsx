"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight, Sparkles } from "lucide-react";
import { useApp } from "@/components/providers/app-provider";
import { MASCOT_REGISTRY, type MascotCharacter } from "@/components/mascots/securesign-mascot";
import { GlassButton, type ArcadeButtonVariant } from "@/components/ui/arcade-button";
import { PixelBadge, type PixelBadgeTone } from "@/components/ui/pixel-badge";
import { cn } from "@/lib/utils/format";

interface MissionSlideConfig {
  href: string;
  /** Dominant feature-specific 3D voxel prop (true transparent RGBA PNG) */
  propSrc: string;
  propAlt: string;
  /** Oversized primary feature mascot breaking cleanly out of the crystal stage */
  character: MascotCharacter;
  /** Playful companion mascot peeking above the upper-left corner */
  companion: MascotCharacter;
  /** Varied motion style so characters feel uniquely alive */
  mascotMotion: "animate-float-gentle" | "animate-float-tilt" | "animate-float-bob";
  ctaVariant: ArcadeButtonVariant;
  badgeTone: PixelBadgeTone;
  accentTint: string;
  glow: string;
  secondaryGlow: string;
  symbolChips: string[];
}

export const MISSION_SLIDE_CONFIGS: MissionSlideConfig[] = [
  {
    href: "/keys",
    propSrc: "/images/props/voxel-key.png",
    propAlt: "3D Golden Voxel Cryptographic Key",
    character: "key-vault-pig",
    companion: "security-bot",
    mascotMotion: "animate-float-tilt",
    ctaVariant: "gold",
    badgeTone: "gold",
    accentTint: "from-[#FFD15A]/22 via-[#45DDF5]/10 to-transparent",
    glow: "rgba(255, 209, 90, 0.44)",
    secondaryGlow: "rgba(69, 221, 245, 0.28)",
    symbolChips: ["ECDSA P-256", "AES-256-GCM", ".SSKEY"],
  },
  {
    href: "/signing",
    propSrc: "/images/props/voxel-document-seal.png",
    propAlt: "3D Voxel Digital Document with Cryptographic Seal and Pen",
    character: "hash-slime",
    companion: "pixel-frog",
    mascotMotion: "animate-float-bob",
    ctaVariant: "lime",
    badgeTone: "lime",
    accentTint: "from-[#C9F34A]/22 via-[#45DDF5]/12 to-transparent",
    glow: "rgba(201, 243, 74, 0.40)",
    secondaryGlow: "rgba(69, 221, 245, 0.32)",
    symbolChips: ["SHA-256", "IEEE-P1363", ".SIG.JSON"],
  },
  {
    href: "/verification",
    propSrc: "/images/props/voxel-shield-portal.png",
    propAlt: "3D Transparent Voxel Verification Shield and Portal",
    character: "golden-golem",
    companion: "voxel-dog",
    mascotMotion: "animate-float-gentle",
    ctaVariant: "cyan",
    badgeTone: "cyan",
    accentTint: "from-[#45DDF5]/24 via-[#34D399]/12 to-transparent",
    glow: "rgba(69, 221, 245, 0.44)",
    secondaryGlow: "rgba(52, 211, 153, 0.28)",
    symbolChips: ["TRUST GATE", "PUBKEY JWK", "r || s 64B"],
  },
  {
    href: "/inspector",
    propSrc: "/images/props/voxel-crypto-crystal.png",
    propAlt: "3D Floating Cryptographic Crystal and Voxel Magnifier",
    character: "crypto-owl",
    companion: "pixel-wizard",
    mascotMotion: "animate-float-tilt",
    ctaVariant: "purple",
    badgeTone: "purple",
    accentTint: "from-[#9C6AFF]/24 via-[#45DDF5]/12 to-transparent",
    glow: "rgba(156, 106, 255, 0.46)",
    secondaryGlow: "rgba(69, 221, 245, 0.28)",
    symbolChips: ["Q(x, y)", "RFC 7638", "HEX DIGEST"],
  },
  {
    href: "/history",
    propSrc: "/images/props/voxel-quest-journal.png",
    propAlt: "3D Voxel Digital Activity Journal and Pixel Clock",
    character: "voxel-dog",
    companion: "data-turtle",
    mascotMotion: "animate-float-bob",
    ctaVariant: "primary",
    badgeTone: "blue",
    accentTint: "from-[#428FFF]/24 via-[#FFD15A]/10 to-transparent",
    glow: "rgba(66, 143, 255, 0.42)",
    secondaryGlow: "rgba(255, 209, 90, 0.24)",
    symbolChips: ["AUDIT LOG", "METADATA", "TIMELINE"],
  },
];

export function FeaturedMissionCarousel({ className }: { className?: string }) {
  const { t, playSound, reducedMotionOverride } = useApp();
  const [activeIdx, setActiveIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const touchStartX = useRef<number | null>(null);

  const count = MISSION_SLIDE_CONFIGS.length;

  const goTo = useCallback(
    (nextIdx: number, withSound = true) => {
      setActiveIdx(((nextIdx % count) + count) % count);
      if (withSound) playSound("select");
    },
    [count, playSound]
  );

  const goPrev = useCallback(() => goTo(activeIdx - 1), [activeIdx, goTo]);
  const goNext = useCallback(() => goTo(activeIdx + 1), [activeIdx, goTo]);

  useEffect(() => {
    if (paused || reducedMotionOverride) return;
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const timer = setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % count);
    }, 8500);
    return () => clearInterval(timer);
  }, [paused, reducedMotionOverride, count]);

  const handleCardPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reducedMotionOverride || e.pointerType !== "mouse") return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ x: Number((nx * 10).toFixed(2)), y: Number((ny * 10).toFixed(2)) });
  };

  const resetTilt = () => setTilt({ x: 0, y: 0 });

  const currentCfg = MISSION_SLIDE_CONFIGS[activeIdx];
  const currentCopy = t.platform.missions[activeIdx];
  const prevIdx = (activeIdx - 1 + count) % count;
  const nextIdx = (activeIdx + 1) % count;

  const currentMascot = MASCOT_REGISTRY[currentCfg.character];
  const companionMascot = MASCOT_REGISTRY[currentCfg.companion];
  const prevCfg = MISSION_SLIDE_CONFIGS[prevIdx];
  const nextCfg = MISSION_SLIDE_CONFIGS[nextIdx];

  return (
    <section
      aria-label="Featured Cryptographic Missions"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => {
        setPaused(false);
        resetTilt();
      }}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") {
          e.preventDefault();
          goPrev();
        } else if (e.key === "ArrowRight") {
          e.preventDefault();
          goNext();
        }
      }}
      onTouchStart={(e) => {
        touchStartX.current = e.touches[0]?.clientX ?? null;
      }}
      onTouchEnd={(e) => {
        if (touchStartX.current === null) return;
        const delta = (e.changedTouches[0]?.clientX ?? touchStartX.current) - touchStartX.current;
        touchStartX.current = null;
        if (Math.abs(delta) > 45) {
          if (delta > 0) goPrev();
          else goNext();
        }
      }}
      className={cn("relative flex flex-col items-center justify-center pt-5 sm:pt-7", className)}
    >
      {/* Stacked Ultra-Glossy Crystal Deck with Intentional Oversized Character Overflow */}
      <div className="relative flex w-full items-center justify-center py-3">
        {/* Left Flanking Clear-Crystal Preview Card (Desktop) */}
        <button
          type="button"
          onClick={goPrev}
          aria-label={t.platform.prevMission}
          className="glass-clear hidden h-80 w-44 -mr-8 shrink-0 -rotate-3 scale-90 flex-col items-center justify-center gap-2 rounded-3xl p-4 opacity-75 transition-all duration-300 hover:opacity-100 hover:-translate-x-1 md:flex cursor-pointer"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={prevCfg.propSrc}
            alt=""
            aria-hidden="true"
            className="h-28 w-28 object-contain drop-shadow-[0_14px_18px_rgba(3,10,24,0.38)]"
          />
          <span className="font-pixel-label text-[9px] text-[var(--text-primary)]">
            {t.platform.missions[prevIdx].code}
          </span>
          <span className="line-clamp-1 font-display-heading text-[11px] font-bold text-[var(--text-secondary)]">
            {t.platform.missions[prevIdx].title}
          </span>
        </button>

        {/* CENTER ULTRA-GLOSSY CRYSTAL GLASS CARD (overflow-visible so characters soar outside edges!) */}
        <div
          onPointerMove={handleCardPointerMove}
          onPointerLeave={resetTilt}
          style={{
            transform:
              tilt.x !== 0 || tilt.y !== 0
                ? `perspective(1100px) rotateY(${(tilt.x * 0.22).toFixed(2)}deg) rotateX(${(-tilt.y * 0.22).toFixed(2)}deg)`
                : undefined,
          }}
          className="group relative z-10 w-full max-w-[32rem] overflow-visible rounded-[2.1rem] p-6 text-center transition-transform duration-300 sm:p-8"
        >
          {/* Dedicated Clipped Ultra-Glossy Crystal Backdrop Shell */}
          <div
            aria-hidden="true"
            className={cn(
              "glass-crystal-shell bg-gradient-to-b",
              currentCfg.accentTint
            )}
          >
            <div
              className="animate-portal-pulse pointer-events-none absolute top-6 left-1/2 h-56 w-56 -translate-x-1/2 rounded-full blur-3xl"
              style={{ background: `radial-gradient(circle, ${currentCfg.glow} 0%, transparent 70%)` }}
            />
            <div
              className="pointer-events-none absolute -right-10 bottom-12 h-40 w-40 rounded-full blur-3xl opacity-70"
              style={{
                background: `radial-gradient(circle, ${currentCfg.secondaryGlow} 0%, transparent 72%)`,
              }}
            />
          </div>

          {/* Overflowing Playful Companion Mascot peeking ABOVE the upper-left crystal rim */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-11 left-2 z-30 hidden sm:block animate-float-bob"
            style={{
              animationDelay: "0.9s",
              transform: `translate3d(${(-tilt.x * 0.4).toFixed(1)}px, ${(-tilt.y * 0.4).toFixed(1)}px, 0)`,
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={companionMascot.imageSrc}
              alt=""
              className="h-28 w-28 object-contain drop-shadow-[0_14px_18px_rgba(3,10,24,0.45)]"
            />
          </div>

          {/* Top Bar: Mission Code & Tech Badge */}
          <div className="relative z-20 flex items-center justify-between gap-2 pl-0 sm:pl-24">
            <PixelBadge tone={currentCfg.badgeTone} pixel>
              {currentCopy.code}
            </PixelBadge>
            <span className="glass-clear inline-flex items-center gap-1 rounded-full px-3 py-1 font-mono text-[10px] font-semibold text-[var(--text-primary)]">
              <Sparkles className="h-3 w-3 text-[var(--accent-cyan)]" aria-hidden="true" />
              {currentCopy.badge}
            </span>
          </div>

          {/* OVERSIZED FEATURE-SPECIFIC 3D STAGE (Prop 256-268px + Mascot 268-288px breaking dramatically past card edges!) */}
          <div className="relative z-20 my-2 flex min-h-[15.5rem] items-end justify-center overflow-visible sm:min-h-[18rem]">
            {/* Centerpiece Composition: Giant 3D Feature Object + Oversized Mascot */}
            <div className="relative flex w-full items-end justify-center overflow-visible">
              {/* Dominant Giant 3D Feature Object */}
              <div
                className="animate-float-gentle relative z-10 h-40 w-40 shrink-0 sm:-ml-8 sm:h-64 sm:w-64"
                style={{
                  transform: `translate3d(${(tilt.x * 0.55).toFixed(1)}px, ${(tilt.y * 0.4).toFixed(1)}px, 0)`,
                }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={currentCfg.propSrc}
                  alt={currentCfg.propAlt}
                  className="h-full w-full object-contain drop-shadow-[0_22px_26px_rgba(6,16,36,0.46)]"
                />
              </div>

              {/* Oversized Expressive Voxel Mascot (272-288px desktop, clean fit on mobile 375-390px) */}
              <div
                className={cn(
                  "relative z-20 -ml-6 -mt-2 mb-0 h-40 w-40 shrink-0 sm:-ml-12 sm:-mr-14 sm:-mt-8 sm:h-[17.5rem] sm:w-[17.5rem]",
                  currentCfg.mascotMotion
                )}
                style={{
                  transform: `translate3d(${(-tilt.x * 0.35).toFixed(1)}px, ${(tilt.y * 0.28).toFixed(1)}px, 0)`,
                }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={currentMascot.imageSrc}
                  alt={currentCopy.title}
                  className="h-full w-full object-contain drop-shadow-[0_22px_26px_rgba(6,16,36,0.50)]"
                />
              </div>
            </div>

            {/* Soft Ground Contact Shadow beneath Oversized Composition */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute bottom-0 left-1/2 h-3.5 w-64 -translate-x-1/2 rounded-full bg-black/25 blur-md"
            />
          </div>

          {/* Crisp Frosted Content Block — Clear separation from oversized characters */}
          <div className="glass-surface-subtle relative z-20 space-y-2.5 rounded-2xl px-4 py-4">
            <h2 className="font-display-heading text-2xl font-bold uppercase tracking-wide text-[var(--text-primary)] sm:text-[1.8rem]">
              {currentCopy.title}
            </h2>
            <p className="mx-auto max-w-sm text-xs leading-relaxed text-[var(--text-secondary)] sm:text-sm">
              {currentCopy.desc}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-1.5 pt-0.5">
              {currentCfg.symbolChips.map((chip) => (
                <span
                  key={chip}
                  className="glass-clear rounded-md px-2 py-0.5 font-mono text-[9px] font-semibold text-[var(--text-secondary)]"
                >
                  {chip}
                </span>
              ))}
            </div>
            <div className="pt-2">
              <Link href={currentCfg.href} onClick={() => playSound("openModule")}>
                <GlassButton
                  variant={currentCfg.ctaVariant}
                  size="lg"
                  pixelText
                  rightIcon={<ArrowRight className="h-4 w-4" />}
                  className="w-full sm:w-auto"
                >
                  {currentCopy.cta}
                </GlassButton>
              </Link>
            </div>
          </div>

          {/* Elegant Crystal Prev / Next Overlay Arrows */}
          <button
            type="button"
            onClick={goPrev}
            aria-label={t.platform.prevMission}
            className="glass-surface-elevated absolute top-[46%] left-2 z-30 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full text-[var(--text-primary)] transition-transform hover:scale-110 hover:border-[var(--accent-cyan)] sm:left-3 sm:h-10 sm:w-10 cursor-pointer"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={goNext}
            aria-label={t.platform.nextMission}
            className="glass-surface-elevated absolute top-[46%] right-2 z-30 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full text-[var(--text-primary)] transition-transform hover:scale-110 hover:border-[var(--accent-cyan)] sm:right-3 sm:h-10 sm:w-10 cursor-pointer"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>

        {/* Right Flanking Clear-Crystal Preview Card (Desktop) */}
        <button
          type="button"
          onClick={goNext}
          aria-label={t.platform.nextMission}
          className="glass-clear hidden h-80 w-44 -ml-8 shrink-0 rotate-3 scale-90 flex-col items-center justify-center gap-2 rounded-3xl p-4 opacity-75 transition-all duration-300 hover:opacity-100 hover:translate-x-1 md:flex cursor-pointer"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={nextCfg.propSrc}
            alt=""
            aria-hidden="true"
            className="h-28 w-28 object-contain drop-shadow-[0_14px_18px_rgba(3,10,24,0.38)]"
          />
          <span className="font-pixel-label text-[9px] text-[var(--text-primary)]">
            {t.platform.missions[nextIdx].code}
          </span>
          <span className="line-clamp-1 font-display-heading text-[11px] font-bold text-[var(--text-secondary)]">
            {t.platform.missions[nextIdx].title}
          </span>
        </button>
      </div>

      {/* Crystal Slide Indicator Dots */}
      <div
        role="tablist"
        aria-label="Mission slides"
        className="glass-clear mt-2 inline-flex items-center justify-center gap-2 rounded-full px-3.5 py-1.5"
      >
        {MISSION_SLIDE_CONFIGS.map((_, idx) => {
          const isCurrent = idx === activeIdx;
          return (
            <button
              key={idx}
              type="button"
              role="tab"
              aria-selected={isCurrent}
              aria-label={t.platform.missions[idx].title}
              onClick={() => goTo(idx)}
              className={cn(
                "h-2.5 rounded-full transition-all duration-300 cursor-pointer",
                isCurrent
                  ? "w-8 bg-[var(--accent-cyan)] shadow-[0_0_10px_rgba(69,221,245,0.65)]"
                  : "w-2.5 bg-[var(--text-muted)]/45 hover:bg-[var(--text-primary)]/70"
              )}
            />
          );
        })}
      </div>
    </section>
  );
}
