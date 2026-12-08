"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { useApp } from "@/components/providers/app-provider";
import { cn } from "@/lib/utils/format";

/**
 * Living Contextual 3-Depth Voxel Adventure World backdrop supporting Daylight (default) & Night modes.
 * - Depth 1: 1920x1080 sunlit / moonlit 3D volumetric voxel valley (1:1 camera crossfade).
 * - Depth 2: Multi-speed drifting cubic clouds (far + near parallax), volumetric sun/moon shafts,
 *            gentle central river & waterfall shimmer, and drifting pollen / nocturnal fireflies.
 * - Depth 3: Contextual per-page atmospheric tint (Vault gold, Signing cyan, Gate portal, Lab violet)
 *            + balanced refraction scrim preserving >= 4.5:1 foreground contrast.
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

  // Contextual per-page atmospheric light accent (keeps the same voxel world coherent!)
  const pageTint = pathname.startsWith("/keys")
    ? isNight
      ? "radial-gradient(circle at 76% 18%, rgba(255, 209, 90, 0.16), transparent 46%)"
      : "radial-gradient(circle at 78% 16%, rgba(255, 224, 128, 0.34), transparent 48%)"
    : pathname.startsWith("/signing")
      ? isNight
        ? "radial-gradient(circle at 74% 22%, rgba(69, 221, 245, 0.18), transparent 46%)"
        : "radial-gradient(circle at 76% 18%, rgba(125, 232, 255, 0.28), transparent 48%)"
      : pathname.startsWith("/verification")
        ? isNight
          ? "radial-gradient(circle at 60% 24%, rgba(52, 211, 153, 0.16), transparent 48%)"
          : "radial-gradient(circle at 64% 20%, rgba(110, 240, 200, 0.24), transparent 48%)"
        : pathname.startsWith("/inspector")
          ? isNight
            ? "radial-gradient(circle at 72% 20%, rgba(156, 106, 255, 0.22), transparent 48%)"
            : "radial-gradient(circle at 74% 18%, rgba(176, 140, 255, 0.24), transparent 48%)"
          : isNight
            ? "radial-gradient(circle at 82% 14%, rgba(110, 215, 255, 0.16), transparent 44%)"
            : "radial-gradient(circle at 84% 10%, rgba(255, 248, 214, 0.36), transparent 46%)";

  const isHero = variant === "hero";

  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none inset-0 z-0 overflow-hidden bg-[var(--bg-primary)]",
        isHero ? "absolute" : "fixed",
        className
      )}
      style={isHero ? { background: "var(--hero-gradient)" } : undefined}
    >
      {/* Depth 1: Full-Viewport 3D Voxel Valley Panorama (Daylight <-> Night 1:1 camera crossfade) */}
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

      {/* Depth 2A: Far Slow-Drifting Cubic Clouds (Background Parallax) */}
      <svg
        viewBox="0 0 1200 560"
        preserveAspectRatio="xMidYMin slice"
        shapeRendering="crispEdges"
        className="animate-cloud-drift-slow absolute inset-0 h-full w-full"
      >
        <g opacity={isNight ? 0.14 : 0.38} fill={isNight ? "#8EB2EA" : "#FFFFFF"}>
          <rect x="240" y="64" width="66" height="8" />
          <rect x="226" y="72" width="96" height="10" />
          <rect x="640" y="48" width="74" height="8" />
          <rect x="624" y="56" width="108" height="10" />
          <rect x="1020" y="78" width="58" height="8" />
          <rect x="1008" y="86" width="84" height="9" />
        </g>
      </svg>

      {/* Depth 2B: Near Brighter Drifting Cubic Clouds + Pollen / Fireflies */}
      <svg
        viewBox="0 0 1200 640"
        preserveAspectRatio="xMidYMin slice"
        shapeRendering="crispEdges"
        className="animate-cloud-drift absolute inset-0 h-full w-full"
      >
        <g opacity={isNight ? 0.18 : 0.52} fill={isNight ? "#B8D2FF" : "#FFFFFF"}>
          <rect x="86" y="34" width="82" height="10" />
          <rect x="68" y="44" width="120" height="13" />
          <rect x="108" y="24" width="42" height="10" />

          <rect x="860" y="46" width="78" height="10" />
          <rect x="842" y="56" width="114" height="12" />
          <rect x="880" y="36" width="38" height="10" />
        </g>
      </svg>

      {/* Depth 2C: Volumetric Diagonal Sunlight Rays (upper-right, away from left text) & River Shimmer */}
      <div
        className="absolute inset-0 transition-opacity duration-700"
        style={{
          background: isNight
            ? `linear-gradient(128deg, transparent 52%, rgba(145, 210, 255, 0.11) 66%, transparent 78%), ${pageTint}`
            : `linear-gradient(126deg, transparent 50%, rgba(255, 250, 218, 0.24) 63%, rgba(255, 245, 195, 0.08) 73%, transparent 82%), ${pageTint}`,
        }}
      />

      {/* Central River & Waterfall Gentle Water Shimmer */}
      <div
        className="animate-water-shimmer absolute bottom-[4%] left-1/2 h-[34%] w-[26%] -translate-x-1/2 rounded-full blur-2xl"
        style={{
          background: isNight
            ? "radial-gradient(ellipse at center, rgba(69, 221, 245, 0.26) 0%, transparent 70%)"
            : "radial-gradient(ellipse at center, rgba(165, 248, 255, 0.38) 0%, transparent 72%)",
        }}
      />

      {/* Floating Sunlit Pollen Motes (Daylight) / Luminous Fireflies (Night) */}
      <svg
        viewBox="0 0 1200 680"
        preserveAspectRatio="xMidYMid slice"
        shapeRendering="crispEdges"
        className="animate-pollen-drift absolute inset-0 hidden h-full w-full sm:block"
      >
        <rect x="145" y="460" width="4" height="4" fill={isNight ? "#45DDF5" : "#FFF8C8"} opacity="0.72" />
        <rect x="290" y="340" width="4" height="4" fill={isNight ? "#FFD15A" : "#FFFFFF"} opacity="0.65" />
        <rect x="470" y="510" width="5" height="5" fill={isNight ? "#C9F34A" : "#E0FAFF"} opacity="0.68" />
        <rect x="740" y="420" width="4" height="4" fill={isNight ? "#FFD15A" : "#FFF6B8"} opacity="0.72" />
        <rect x="920" y="290" width="5" height="5" fill={isNight ? "#9C6AFF" : "#FFFFFF"} opacity="0.66" />
        <rect x="1065" y="490" width="4" height="4" fill={isNight ? "#45DDF5" : "#DDF9FF"} opacity="0.70" />
      </svg>

      {/* Depth 3: Controlled Atmospheric Refraction Veil */}
      <div
        className="absolute inset-0 transition-colors duration-700"
        style={{
          background: isNight
            ? isHero
              ? "linear-gradient(180deg, rgba(7,18,37,0.22) 0%, rgba(7,18,37,0.12) 55%, rgba(7,18,37,0.56) 100%)"
              : "linear-gradient(180deg, rgba(7,18,37,0.44) 0%, rgba(7,18,37,0.34) 50%, rgba(7,18,37,0.62) 100%)"
            : isHero
              ? "linear-gradient(180deg, rgba(255,255,255,0.06) 0%, transparent 58%, rgba(16,42,76,0.12) 100%)"
              : "linear-gradient(180deg, rgba(220,242,255,0.22) 0%, rgba(235,248,255,0.12) 52%, rgba(190,232,212,0.22) 100%)",
        }}
      />
    </div>
  );
}
