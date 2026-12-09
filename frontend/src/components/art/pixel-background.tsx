"use client";

import React, { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { useApp } from "@/components/providers/app-provider";
import { cn } from "@/lib/utils/format";

interface VoxelCloudProps {
  x: number;
  y: number;
  scale?: number;
  variant?: 0 | 1 | 2;
  topFill: string;
  midFill: string;
  shadeFill: string;
}

/**
 * Multi-segment cubic voxel cloud cluster with dimensional top highlight, main slab,
 * cubic side projections, and cool-blue underside shading (zero rounded blobs).
 */
function VoxelCloudCluster({
  x,
  y,
  scale = 1,
  variant = 0,
  topFill,
  midFill,
  shadeFill,
}: VoxelCloudProps) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      {variant === 0 && (
        <>
          {/* Main underside shadow */}
          <rect x="0" y="24" width="136" height="8" fill={shadeFill} />
          <rect x="18" y="32" width="84" height="5" fill={shadeFill} opacity="0.72" />
          {/* Main cubic body */}
          <rect x="0" y="12" width="136" height="12" fill={midFill} />
          <rect x="16" y="4" width="88" height="10" fill={midFill} />
          <rect x="34" y="0" width="44" height="6" fill={topFill} />
          {/* Top bright voxel highlights */}
          <rect x="16" y="4" width="88" height="3" fill={topFill} />
          <rect x="0" y="12" width="24" height="3" fill={topFill} />
          <rect x="104" y="12" width="32" height="3" fill={topFill} />
        </>
      )}
      {variant === 1 && (
        <>
          <rect x="8" y="26" width="152" height="9" fill={shadeFill} />
          <rect x="0" y="18" width="40" height="8" fill={shadeFill} opacity="0.78" />
          <rect x="0" y="10" width="166" height="16" fill={midFill} />
          <rect x="26" y="2" width="98" height="10" fill={midFill} />
          <rect x="52" y="-4" width="46" height="8" fill={topFill} />
          <rect x="26" y="2" width="98" height="3" fill={topFill} />
          <rect x="124" y="10" width="42" height="3" fill={topFill} />
        </>
      )}
      {variant === 2 && (
        <>
          <rect x="6" y="20" width="108" height="7" fill={shadeFill} />
          <rect x="0" y="10" width="120" height="11" fill={midFill} />
          <rect x="22" y="2" width="68" height="9" fill={midFill} />
          <rect x="38" y="-2" width="32" height="5" fill={topFill} />
          <rect x="0" y="10" width="24" height="3" fill={topFill} />
          <rect x="90" y="10" width="30" height="3" fill={topFill} />
        </>
      )}
    </g>
  );
}

/**
 * Living 3-Depth Voxel Adventure World backdrop supporting Daylight (default) & Night modes.
 * - Depth 1: 1920x1080 sunlit / moonlit 3D volumetric voxel valley (1:1 camera crossfade).
 * - Depth 2: 10 multi-segment cubic cloud clusters across 3 depth layers (distant 84s, middle 62s,
 *            foreground 48s) with zero-re-render passive CSS scroll parallax + volumetric sun rays
 *            + gentle river shimmer + lightweight pollen/firefly motes.
 * - Depth 3: Contextual per-page atmospheric tint + clean refraction veil.
 */
export function PixelBackground({
  variant = "hero",
  className,
}: {
  variant?: "hero" | "subtle";
  className?: string;
}) {
  const { resolvedTheme } = useApp();
  const pathname = usePathname() || "/";
  const isNight = resolvedTheme === "dark";
  const containerRef = useRef<HTMLDivElement | null>(null);

  // Lightweight zero-re-render scroll parallax & tab-visibility pause
  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof window === "undefined") return undefined;

    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
    let raf = 0;

    const updateParallax = () => {
      raf = 0;
      if (reduced || window.innerWidth < 768) {
        el.style.setProperty("--sky-parallax", "0px");
        return;
      }
      const offset = Math.min(64, window.scrollY * 0.055);
      el.style.setProperty("--sky-parallax", `${offset.toFixed(1)}px`);
    };

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(updateParallax);
    };

    const onVisibility = () => {
      el.dataset.skyPaused = document.hidden ? "true" : "false";
    };

    updateParallax();
    onVisibility();
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  const pageTint = pathname.startsWith("/keys")
    ? isNight
      ? "radial-gradient(circle at 76% 18%, rgba(255, 209, 90, 0.14), transparent 46%)"
      : "radial-gradient(circle at 78% 16%, rgba(255, 224, 128, 0.28), transparent 48%)"
    : pathname.startsWith("/signing")
      ? isNight
        ? "radial-gradient(circle at 74% 22%, rgba(69, 221, 245, 0.16), transparent 46%)"
        : "radial-gradient(circle at 76% 18%, rgba(125, 232, 255, 0.24), transparent 48%)"
      : pathname.startsWith("/verification")
        ? isNight
          ? "radial-gradient(circle at 60% 24%, rgba(52, 211, 153, 0.14), transparent 48%)"
          : "radial-gradient(circle at 64% 20%, rgba(110, 240, 200, 0.22), transparent 48%)"
        : pathname.startsWith("/inspector")
          ? isNight
            ? "radial-gradient(circle at 72% 20%, rgba(156, 106, 255, 0.18), transparent 48%)"
            : "radial-gradient(circle at 74% 18%, rgba(176, 140, 255, 0.22), transparent 48%)"
          : isNight
            ? "radial-gradient(circle at 82% 14%, rgba(110, 215, 255, 0.14), transparent 44%)"
            : "radial-gradient(circle at 84% 10%, rgba(255, 248, 214, 0.30), transparent 46%)";

  const isHero = variant === "hero";

  // Dimensional cloud palettes (white, pale sky-blue, light cyan, cool soft shade)
  const farTop = isNight ? "#9CBBE8" : "#FFFFFF";
  const farMid = isNight ? "#7A9CD0" : "#EDF7FF";
  const farShade = isNight ? "#5370A4" : "#CBE6FB";

  const midTop = isNight ? "#B8D2FA" : "#FFFFFF";
  const midMid = isNight ? "#8AAEE4" : "#F3FAFF";
  const midShade = isNight ? "#5B7BB2" : "#C5E2FA";

  const nearTop = isNight ? "#CEE3FF" : "#FFFFFF";
  const nearMid = isNight ? "#98BBE8" : "#F7FCFF";
  const nearShade = isNight ? "#6486BD" : "#BBDDF8";

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={cn(
        "pointer-events-none inset-0 z-0 overflow-hidden bg-[var(--bg-primary)]",
        isHero ? "absolute" : "fixed",
        className
      )}
      style={isHero ? { background: "var(--hero-gradient)" } : undefined}
    >
      {/* Depth 1: Full-Viewport 3D Voxel Valley Panorama (Daylight <-> Night crossfade) */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/world/voxel-day-sky.webp"
        alt=""
        className={cn(
          "absolute inset-0 h-full w-full object-cover object-center transition-opacity duration-700",
          isNight ? "opacity-0" : isHero ? "opacity-100" : "opacity-90"
        )}
      />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/world/voxel-night-sky.webp"
        alt=""
        className={cn(
          "absolute inset-0 h-full w-full object-cover object-center transition-opacity duration-700",
          isNight ? (isHero ? "opacity-100" : "opacity-88") : "opacity-0"
        )}
      />

      {/* Depth 2A — DISTANT CLOUDS (3 small horizon clusters, 84s slow drift, soft atmospheric blur, 0.12x parallax) */}
      <div
        data-cloud-layer="distant"
        className="absolute inset-0 will-change-transform"
        style={{ transform: "translate3d(0, calc(var(--sky-parallax, 0px) * -0.12), 0)" }}
      >
        <svg
          viewBox="0 0 1440 600"
          preserveAspectRatio="xMidYMin slice"
          shapeRendering="crispEdges"
          className="animate-cloud-drift-slow absolute inset-0 h-full w-full blur-[1px]"
        >
          <g opacity={isNight ? 0.2 : 0.48}>
            <VoxelCloudCluster x={170} y={142} scale={0.62} variant={2} topFill={farTop} midFill={farMid} shadeFill={farShade} />
            <VoxelCloudCluster x={665} y={118} scale={0.58} variant={0} topFill={farTop} midFill={farMid} shadeFill={farShade} />
            <VoxelCloudCluster x={1155} y={148} scale={0.65} variant={2} topFill={farTop} midFill={farMid} shadeFill={farShade} />
          </g>
        </svg>
      </div>

      {/* Depth 2B — MIDDLE CLOUDS (4 medium multi-segment cubic formations across upper sky, 62s drift, 0.28x parallax) */}
      <div
        data-cloud-layer="middle"
        className="absolute inset-0 will-change-transform"
        style={{ transform: "translate3d(0, calc(var(--sky-parallax, 0px) * -0.28), 0)" }}
      >
        <svg
          viewBox="0 0 1440 640"
          preserveAspectRatio="xMidYMin slice"
          shapeRendering="crispEdges"
          className="animate-cloud-drift absolute inset-0 h-full w-full"
        >
          <g opacity={isNight ? 0.24 : 0.76}>
            <VoxelCloudCluster x={64} y={66} scale={0.86} variant={0} topFill={midTop} midFill={midMid} shadeFill={midShade} />
            <VoxelCloudCluster x={415} y={42} scale={0.78} variant={2} topFill={midTop} midFill={midMid} shadeFill={midShade} />
            <VoxelCloudCluster x={935} y={48} scale={0.84} variant={1} topFill={midTop} midFill={midMid} shadeFill={midShade} />
            <VoxelCloudCluster x={1255} y={88} scale={0.76} variant={0} topFill={midTop} midFill={midMid} shadeFill={midShade} />
          </g>
        </svg>
      </div>

      {/* Depth 2C — FOREGROUND CLOUDS (3 larger margin clusters on desktop/tablet, 48s drift, 0.48x parallax, avoids text center) */}
      <div
        data-cloud-layer="foreground"
        className="absolute inset-0 hidden will-change-transform sm:block"
        style={{ transform: "translate3d(0, calc(var(--sky-parallax, 0px) * -0.48), 0)" }}
      >
        <svg
          viewBox="0 0 1440 680"
          preserveAspectRatio="xMidYMin slice"
          shapeRendering="crispEdges"
          className="animate-cloud-drift-near absolute inset-0 h-full w-full"
        >
          <g opacity={isNight ? 0.26 : 0.88}>
            <VoxelCloudCluster x={-18} y={14} scale={1.16} variant={1} topFill={nearTop} midFill={nearMid} shadeFill={nearShade} />
            <VoxelCloudCluster x={1120} y={12} scale={1.18} variant={1} topFill={nearTop} midFill={nearMid} shadeFill={nearShade} />
            <VoxelCloudCluster x={720} y={18} scale={0.92} variant={0} topFill={nearTop} midFill={nearMid} shadeFill={nearShade} />
          </g>
        </svg>
      </div>

      {/* Depth 2D: Soft Volumetric Sunlight Rays & Distant Horizon Atmospheric Haze */}
      <div
        className="absolute inset-0 transition-opacity duration-700"
        style={{
          background: isNight
            ? `linear-gradient(128deg, transparent 52%, rgba(145, 210, 255, 0.10) 66%, transparent 78%), ${pageTint}`
            : `linear-gradient(126deg, transparent 48%, rgba(255, 250, 218, 0.24) 62%, rgba(255, 245, 195, 0.08) 73%, transparent 82%), ${pageTint}`,
        }}
      />

      {/* Central River & Waterfall Gentle Water Shimmer */}
      <div
        className="animate-water-shimmer absolute bottom-[4%] left-1/2 h-[32%] w-[26%] -translate-x-1/2 rounded-full blur-2xl"
        style={{
          background: isNight
            ? "radial-gradient(ellipse at center, rgba(69, 221, 245, 0.24) 0%, transparent 70%)"
            : "radial-gradient(ellipse at center, rgba(165, 248, 255, 0.36) 0%, transparent 72%)",
        }}
      />

      {/* Floating Sunlit Pollen Motes (Daylight) / Luminous Fireflies (Night) — desktop only */}
      <svg
        viewBox="0 0 1200 680"
        preserveAspectRatio="xMidYMid slice"
        shapeRendering="crispEdges"
        className="animate-pollen-drift absolute inset-0 hidden h-full w-full md:block"
      >
        <rect x="145" y="460" width="4" height="4" fill={isNight ? "#45DDF5" : "#FFF8C8"} opacity="0.68" />
        <rect x="290" y="340" width="4" height="4" fill={isNight ? "#FFD15A" : "#FFFFFF"} opacity="0.62" />
        <rect x="470" y="510" width="5" height="5" fill={isNight ? "#C9F34A" : "#E0FAFF"} opacity="0.64" />
        <rect x="740" y="420" width="4" height="4" fill={isNight ? "#FFD15A" : "#FFF6B8"} opacity="0.68" />
        <rect x="920" y="290" width="5" height="5" fill={isNight ? "#9C6AFF" : "#FFFFFF"} opacity="0.62" />
        <rect x="1065" y="490" width="4" height="4" fill={isNight ? "#45DDF5" : "#DDF9FF"} opacity="0.66" />
      </svg>

      {/* Depth 3: Controlled Atmospheric Refraction Veil */}
      <div
        className="absolute inset-0 transition-colors duration-700"
        style={{
          background: isNight
            ? isHero
              ? "linear-gradient(180deg, rgba(7,18,37,0.22) 0%, rgba(7,18,37,0.12) 55%, rgba(7,18,37,0.56) 100%)"
              : "linear-gradient(180deg, rgba(7,18,37,0.42) 0%, rgba(7,18,37,0.32) 50%, rgba(7,18,37,0.60) 100%)"
            : isHero
              ? "linear-gradient(180deg, rgba(255,255,255,0.05) 0%, transparent 58%, rgba(16,42,76,0.10) 100%)"
              : "linear-gradient(180deg, rgba(210,238,255,0.16) 0%, rgba(235,248,255,0.08) 52%, rgba(190,232,212,0.18) 100%)",
        }}
      />
    </div>
  );
}
