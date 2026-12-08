import React from "react";
import { cn } from "@/lib/utils/format";

export type PortalMood = "idle" | "valid" | "invalid" | "indeterminate";

const moodColors: Record<
  PortalMood,
  {
    core: string;
    mid: string;
    outer: string;
    rune: string;
    glow: string;
  }
> = {
  idle: {
    core: "#41DDF5",
    mid: "#9865F7",
    outer: "#258BFF",
    rune: "#C2A0FF",
    glow: "rgba(152, 101, 247, 0.35)",
  },
  valid: {
    core: "#C8F542",
    mid: "#43D98A",
    outer: "#1A8C57",
    rune: "#43D98A",
    glow: "rgba(67, 217, 138, 0.38)",
  },
  invalid: {
    core: "#FFB547",
    mid: "#FF5968",
    outer: "#A61C2E",
    rune: "#FF7373",
    glow: "rgba(255, 89, 104, 0.38)",
  },
  indeterminate: {
    core: "#FFE89C",
    mid: "#FFC857",
    outer: "#B87A14",
    rune: "#FFD34F",
    glow: "rgba(255, 200, 87, 0.35)",
  },
};

/**
 * Original glowing voxel portal illustration (inspired by Ref G — no copyrighted assets).
 */
export function PortalIllustration({
  mood = "idle",
  compact = false,
  className,
}: {
  mood?: PortalMood;
  compact?: boolean;
  className?: string;
}) {
  const c = moodColors[mood];

  return (
    <div
      className={cn(
        "relative flex items-center justify-center select-none",
        compact ? "h-44 w-44" : "h-64 w-64 sm:h-72 sm:w-72",
        className
      )}
      aria-hidden="true"
    >
      {/* Ambient portal aura */}
      <div
        className="animate-portal-pulse pointer-events-none absolute inset-4 rounded-full blur-2xl"
        style={{ background: `radial-gradient(circle, ${c.glow} 0%, transparent 72%)` }}
      />

      <svg
        viewBox="0 0 120 120"
        fill="none"
        shapeRendering="crispEdges"
        className="relative z-10 h-full w-full drop-shadow-[0_14px_30px_rgba(4,7,15,0.75)]"
      >
        {/* Floating voxel debris left & right */}
        <g className="animate-float-gentle">
          <rect x="8" y="24" width="8" height="8" fill="#1C2948" />
          <rect x="8" y="24" width="8" height="2" fill="#41DDF5" />
          <rect x="104" y="34" width="8" height="8" fill="#1C2948" />
          <rect x="104" y="34" width="8" height="2" fill={c.rune} />
          <rect x="14" y="84" width="6" height="6" fill={c.mid} opacity="0.85" />
          <rect x="98" y="80" width="6" height="6" fill="#FFD34F" opacity="0.85" />
          <rect x="54" y="4" width="4" height="4" fill={c.core} />
          <rect x="74" y="10" width="4" height="4" fill="#FF65AB" />
        </g>

        {/* Outer voxel obsidian-navy gate frame */}
        <rect x="24" y="14" width="72" height="12" fill="#151D36" />
        <rect x="24" y="94" width="72" height="12" fill="#151D36" />
        <rect x="24" y="14" width="12" height="92" fill="#151D36" />
        <rect x="84" y="14" width="12" height="92" fill="#151D36" />

        {/* Block joints & pixel bevels on portal pillars */}
        <rect x="24" y="14" width="72" height="2" fill="#2E3F6B" />
        <rect x="24" y="26" width="12" height="2" fill="#0B1020" />
        <rect x="24" y="42" width="12" height="2" fill="#0B1020" />
        <rect x="24" y="58" width="12" height="2" fill="#0B1020" />
        <rect x="24" y="74" width="12" height="2" fill="#0B1020" />
        <rect x="84" y="26" width="12" height="2" fill="#0B1020" />
        <rect x="84" y="42" width="12" height="2" fill="#0B1020" />
        <rect x="84" y="58" width="12" height="2" fill="#0B1020" />
        <rect x="84" y="74" width="12" height="2" fill="#0B1020" />

        {/* Glowing cryptographic runes embedded in frame blocks */}
        <rect x="28" y="32" width="4" height="4" fill={c.rune} />
        <rect x="28" y="64" width="4" height="4" fill={c.rune} />
        <rect x="88" y="32" width="4" height="4" fill={c.rune} />
        <rect x="88" y="64" width="4" height="4" fill={c.rune} />
        <rect x="58" y="18" width="4" height="4" fill="#FFD34F" />

        {/* Inner portal energy field */}
        <rect x="36" y="26" width="48" height="68" fill="#0B1020" />
        <rect x="38" y="28" width="44" height="64" fill={c.outer} opacity="0.55" />
        <rect x="42" y="32" width="36" height="56" fill={c.mid} opacity="0.65" />
        <rect x="48" y="38" width="24" height="44" fill={c.core} opacity="0.35" />

        {/* Pixel energy stripes inside vortex */}
        <rect x="40" y="34" width="8" height="4" fill={c.core} opacity="0.7" />
        <rect x="68" y="42" width="10" height="4" fill="#F5F7FF" opacity="0.5" />
        <rect x="44" y="54" width="32" height="4" fill={c.core} opacity="0.6" />
        <rect x="52" y="68" width="18" height="4" fill="#F5F7FF" opacity="0.45" />
        <rect x="42" y="78" width="12" height="4" fill={c.rune} opacity="0.7" />

        {/* Central cryptographic diamond core */}
        <rect x="56" y="48" width="8" height="24" fill="#080B16" opacity="0.7" />
        <rect x="52" y="54" width="16" height="12" fill="#080B16" opacity="0.7" />
        <rect x="58" y="52" width="4" height="16" fill={c.core} />
        <rect x="54" y="58" width="12" height="4" fill={c.core} />

        {/* Block pedestal at base */}
        <rect x="16" y="106" width="88" height="6" fill="#1C2C4E" />
        <rect x="16" y="106" width="88" height="2" fill="#43D98A" opacity="0.7" />
        <rect x="12" y="112" width="96" height="6" fill="#0D1424" />
      </svg>
    </div>
  );
}
