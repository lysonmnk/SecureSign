"use client";

import React, { useId } from "react";
import { useApp } from "@/components/providers/app-provider";
import { cn } from "@/lib/utils/format";

/**
 * Complete 5x7 chunky voxel bitmap glyph table (A-Z, 0-9, common punctuation)
 * rendered as true 3D extruded stone/crystal block lettering — 100% original SecureSign typography.
 */
const VOXEL_GLYPHS: Record<string, string[]> = {
  A: ["01110", "11011", "11011", "11111", "11011", "11011", "11011"],
  B: ["11110", "11011", "11011", "11110", "11011", "11011", "11110"],
  C: ["01111", "11000", "11000", "11000", "11000", "11000", "01111"],
  D: ["11110", "11011", "11011", "11011", "11011", "11011", "11110"],
  E: ["11111", "11000", "11000", "11110", "11000", "11000", "11111"],
  F: ["11111", "11000", "11000", "11110", "11000", "11000", "11000"],
  G: ["01111", "11000", "11000", "11011", "11001", "11001", "01111"],
  H: ["11011", "11011", "11011", "11111", "11011", "11011", "11011"],
  I: ["11111", "00100", "00100", "00100", "00100", "00100", "11111"],
  J: ["00111", "00011", "00011", "00011", "11011", "11011", "01110"],
  K: ["11011", "11011", "11110", "11100", "11110", "11011", "11011"],
  L: ["11000", "11000", "11000", "11000", "11000", "11000", "11111"],
  M: ["11011", "11111", "11111", "11011", "11011", "11011", "11011"],
  N: ["11001", "11101", "11101", "11111", "11011", "11011", "11001"],
  O: ["01110", "11011", "11011", "11011", "11011", "11011", "01110"],
  P: ["11110", "11011", "11011", "11110", "11000", "11000", "11000"],
  Q: ["01110", "11011", "11011", "11011", "11011", "11110", "01101"],
  R: ["11110", "11011", "11011", "11110", "11010", "11011", "11011"],
  S: ["01111", "11000", "11000", "01110", "00011", "00011", "11110"],
  T: ["11111", "00100", "00100", "00100", "00100", "00100", "00100"],
  U: ["11001", "11001", "11001", "11001", "11001", "11001", "01110"],
  V: ["11011", "11011", "11011", "11011", "11011", "01110", "00100"],
  W: ["11011", "11011", "11011", "11011", "11111", "11111", "11011"],
  X: ["11011", "11011", "01110", "00100", "01110", "11011", "11011"],
  Y: ["11011", "11011", "01110", "00100", "00100", "00100", "00100"],
  Z: ["11111", "00011", "00110", "01100", "11000", "11000", "11111"],
  "0": ["01110", "11011", "11011", "11011", "11011", "11011", "01110"],
  "1": ["00110", "01110", "00110", "00110", "00110", "00110", "11111"],
  "2": ["01110", "11011", "00011", "00110", "01100", "11000", "11111"],
  "3": ["11110", "00011", "00011", "01110", "00011", "00011", "11110"],
  "4": ["11011", "11011", "11011", "11111", "00011", "00011", "00011"],
  "5": ["11111", "11000", "11110", "00011", "00011", "11011", "01110"],
  "6": ["01111", "11000", "11110", "11011", "11011", "11011", "01110"],
  "7": ["11111", "00011", "00110", "01100", "01100", "01100", "01100"],
  "8": ["01110", "11011", "11011", "01110", "11011", "11011", "01110"],
  "9": ["01110", "11011", "11011", "01111", "00011", "00011", "11110"],
  "-": ["00000", "00000", "00000", "11111", "00000", "00000", "00000"],
  ".": ["00000", "00000", "00000", "00000", "00000", "01100", "01100"],
  ":": ["00000", "01100", "01100", "00000", "01100", "01100", "00000"],
  "!": ["00110", "00110", "00110", "00110", "00110", "00000", "00110"],
  "?": ["01110", "11011", "00011", "00110", "00100", "00000", "00100"],
  "/": ["00001", "00011", "00110", "01100", "11000", "10000", "00000"],
  "&": ["01110", "11011", "01110", "11101", "11010", "11011", "01101"],
  "+": ["00000", "00100", "00100", "11111", "00100", "00100", "00000"],
  "·": ["00000", "00000", "00110", "00110", "00000", "00000", "00000"],
};

export type VoxelBlockTone = "crystal" | "cyan" | "gold" | "lime" | "violet" | "stone";
export type VoxelBlockSize = "brand" | "card" | "section" | "page" | "hero";

interface PaletteStops {
  faceTop: string;
  faceMid: string;
  faceBottom: string;
  extTop: string;
  extMid: string;
  extBottom: string;
  side: string;
  crack: string;
  rim: string;
}

const ACCENT_PALETTES: Record<Exclude<VoxelBlockTone, "stone">, PaletteStops> = {
  crystal: {
    faceTop: "#D6FBFF",
    faceMid: "#72E9FF",
    faceBottom: "#26B9E6",
    extTop: "#14648C",
    extMid: "#0C3E5C",
    extBottom: "#061D30",
    side: "#093048",
    crack: "rgba(6, 54, 84, 0.28)",
    rim: "rgba(8, 70, 108, 0.35)",
  },
  cyan: {
    faceTop: "#D6FBFF",
    faceMid: "#62E4FF",
    faceBottom: "#1BA9DE",
    extTop: "#125E8A",
    extMid: "#0B3B59",
    extBottom: "#051B2E",
    side: "#082D44",
    crack: "rgba(6, 54, 84, 0.28)",
    rim: "rgba(8, 70, 108, 0.35)",
  },
  gold: {
    faceTop: "#FFF7CC",
    faceMid: "#FFD861",
    faceBottom: "#E59B1A",
    extTop: "#8A5608",
    extMid: "#5B3604",
    extBottom: "#2C1802",
    side: "#472903",
    crack: "rgba(84, 46, 4, 0.28)",
    rim: "rgba(96, 52, 6, 0.36)",
  },
  lime: {
    faceTop: "#F1FFBA",
    faceMid: "#C9F34A",
    faceBottom: "#7CC91E",
    extTop: "#3A6E0B",
    extMid: "#234606",
    extBottom: "#102402",
    side: "#1B3704",
    crack: "rgba(26, 62, 6, 0.26)",
    rim: "rgba(32, 74, 8, 0.34)",
  },
  violet: {
    faceTop: "#F0E1FF",
    faceMid: "#B98DFF",
    faceBottom: "#7B4CE8",
    extTop: "#4B2696",
    extMid: "#2F1666",
    extBottom: "#160936",
    side: "#241052",
    crack: "rgba(42, 18, 92, 0.28)",
    rim: "rgba(52, 22, 110, 0.36)",
  },
};

function getStonePalette(isNight: boolean): PaletteStops {
  return {
    faceTop: isNight ? "#F4F9FF" : "#EAF1F9",
    faceMid: isNight ? "#C6D5E8" : "#BCCAD9",
    faceBottom: isNight ? "#91A4BE" : "#8E9FB4",
    extTop: "#2E3B4E",
    extMid: "#17202E",
    extBottom: "#090E17",
    side: "#121A26",
    crack: "rgba(24, 38, 58, 0.24)",
    rim: "rgba(18, 30, 48, 0.28)",
  };
}

/**
 * Word-wraps uppercase text into balanced lines using a character budget.
 */
function wrapWordsToLines(raw: string, maxCharsPerLine: number): string[] {
  const normalized = raw.toUpperCase().replace(/\s+/g, " ").trim();
  if (!normalized) return [""];
  if (raw.includes("\n")) {
    return raw
      .toUpperCase()
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean);
  }
  if (normalized.length <= maxCharsPerLine) return [normalized];

  const words = normalized.split(" ");
  const lines: string[] = [];
  let current = "";
  for (const w of words) {
    if (!current) {
      current = w;
    } else if (current.length + 1 + w.length <= maxCharsPerLine) {
      current += ` ${w}`;
    } else {
      lines.push(current);
      current = w;
    }
  }
  if (current) lines.push(current);
  return lines;
}

export interface VoxelBlockTextProps {
  text: string;
  /** Semantic HTML tag rendered as screen-reader text for accessibility & SEO */
  as?: "h1" | "h2" | "h3" | "span" | "div";
  /** Visual size preset */
  size?: VoxelBlockSize;
  /** Accent color for highlighted characters / last word */
  tone?: VoxelBlockTone;
  /** Horizontal alignment when text wraps across lines */
  align?: "left" | "center";
  /** Character index in full string where accent color begins (overrides accentLastWord) */
  accentFromIndex?: number;
  /** Automatically highlight the final word in the accent crystal palette (default true for multi-word) */
  accentLastWord?: boolean;
  /** Optional max characters per line before wrapping cleanly */
  maxCharsPerLine?: number;
  /** Draw the original SecureSign mini pixel shield crest inside letter index 2 ('C') */
  showShieldCrest?: boolean;
  className?: string;
  svgClassName?: string;
}

const SIZE_PRESETS: Record<
  VoxelBlockSize,
  { heightClass: string; defaultMaxChars: number; cell: number; depthY: number; depthX: number }
> = {
  brand: {
    heightClass: "h-[24px] sm:h-[28px]",
    defaultMaxChars: 18,
    cell: 10,
    depthY: 11,
    depthX: 2.5,
  },
  card: {
    heightClass: "h-[24px] sm:h-[28px]",
    defaultMaxChars: 20,
    cell: 10,
    depthY: 11,
    depthX: 2.5,
  },
  section: {
    heightClass: "h-[28px] sm:h-[34px]",
    defaultMaxChars: 24,
    cell: 10,
    depthY: 12,
    depthX: 2.8,
  },
  page: {
    heightClass: "h-[34px] sm:h-[42px] lg:h-[48px]",
    defaultMaxChars: 18,
    cell: 10.5,
    depthY: 13,
    depthX: 3,
  },
  hero: {
    heightClass: "h-auto w-full max-w-[330px] sm:max-w-[540px] md:max-w-[620px] xl:max-w-[740px]",
    defaultMaxChars: 16,
    cell: 11,
    depthY: 14,
    depthX: 3,
  },
};

export function VoxelBlockText({
  text,
  as = "span",
  size = "page",
  tone = "crystal",
  align = "left",
  accentFromIndex,
  accentLastWord = true,
  maxCharsPerLine,
  showShieldCrest = false,
  className,
  svgClassName,
}: VoxelBlockTextProps) {
  const { resolvedTheme } = useApp();
  const uid = useId().replace(/:/g, "");
  const isNight = resolvedTheme === "dark";

  const preset = SIZE_PRESETS[size];
  const cell = preset.cell;
  const depthY = preset.depthY;
  const depthX = preset.depthX;
  const letterGap = 1.35;
  const spaceCols = 2.6;
  const lineGapPx = cell * 2.5 + depthY;
  const padX = 14;
  const padY = 10;

  const lines = wrapWordsToLines(text, maxCharsPerLine ?? preset.defaultMaxChars);

  // Measure each line's column width so we can center or left-align accurately
  const lineColWidths = lines.map((line) => {
    let cols = 0;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === " ") {
        cols += spaceCols;
      } else {
        cols += 5 + (i < line.length - 1 && line[i + 1] !== " " ? letterGap : 0);
      }
    }
    return Math.max(cols, 5);
  });

  const maxLineCols = Math.max(...lineColWidths);
  const fullJoined = lines.join(" ");

  // Compute accent start index: either explicit, or last word if multi-word & accentLastWord
  let resolvedAccentStart = Number.POSITIVE_INFINITY;
  if (tone !== "stone") {
    if (typeof accentFromIndex === "number") {
      resolvedAccentStart = accentFromIndex;
    } else if (accentLastWord) {
      const lastSpace = fullJoined.lastIndexOf(" ");
      resolvedAccentStart = lastSpace >= 0 ? lastSpace + 1 : 0;
    } else {
      resolvedAccentStart = 0;
    }
  }

  const blocks: Array<{
    x: number;
    y: number;
    row: number;
    col: number;
    isAccent: boolean;
    hasTopFace: boolean;
    hasCrack: boolean;
  }> = [];

  let globalCharIdx = 0;
  for (let li = 0; li < lines.length; li++) {
    const line = lines[li];
    const offsetCols = align === "center" ? (maxLineCols - lineColWidths[li]) / 2 : 0;
    const baseY = padY + li * (7 * cell + lineGapPx);
    let cursorCol = offsetCols;

    for (let ci = 0; ci < line.length; ci++) {
      const ch = line[ci];
      if (ch === " ") {
        cursorCol += spaceCols;
        globalCharIdx += 1;
        continue;
      }
      const grid = VOXEL_GLYPHS[ch] ?? VOXEL_GLYPHS["-"];
      const isAccent = globalCharIdx >= resolvedAccentStart;
      for (let r = 0; r < 7; r++) {
        for (let c = 0; c < 5; c++) {
          if (grid[r][c] === "1") {
            const hasTopFace = r === 0 || grid[r - 1][c] !== "1";
            const hasCrack = (r * 7 + c * 13 + globalCharIdx * 5) % 9 === 0;
            blocks.push({
              x: padX + (cursorCol + c) * cell,
              y: baseY + r * cell,
              row: r,
              col: c,
              isAccent,
              hasTopFace,
              hasCrack,
            });
          }
        }
      }
      cursorCol += 5 + (ci < line.length - 1 && line[ci + 1] !== " " ? letterGap : 0);
      globalCharIdx += 1;
    }
    globalCharIdx += 1; // virtual space between wrapped lines
  }

  const totalW = Math.ceil(padX * 2 + maxLineCols * cell + depthX + 4);
  const totalH = Math.ceil(
    padY * 2 + lines.length * 7 * cell + (lines.length - 1) * lineGapPx + depthY + 4
  );

  const stone = getStonePalette(isNight);
  const accent = tone === "stone" ? stone : ACCENT_PALETTES[tone];

  // For multi-line headings, scale height proportionally to number of lines while capping width cleanly
  const isHero = size === "hero";
  const lineMultiplierStyle: React.CSSProperties | undefined =
    !isHero && lines.length > 1
      ? {
          height:
            size === "page"
              ? `clamp(${lines.length * 30}px, ${lines.length * 4.4}vw, ${lines.length * 46}px)`
              : size === "section"
                ? `clamp(${lines.length * 24}px, ${lines.length * 3.4}vw, ${lines.length * 34}px)`
                : `${lines.length * 24}px`,
        }
      : undefined;

  const Tag = as;

  const stoneFaceId = `vx-sf-${uid}`;
  const accentFaceId = `vx-af-${uid}`;
  const stoneExtId = `vx-se-${uid}`;
  const accentExtId = `vx-ae-${uid}`;

  return (
    <div
      className={cn(
        "inline-flex max-w-full flex-col select-none",
        align === "center" ? "items-center" : "items-start",
        className
      )}
    >
      <Tag className="sr-only">{text}</Tag>
      <svg
        viewBox={`0 0 ${totalW} ${totalH}`}
        role="img"
        aria-label={text}
        style={lineMultiplierStyle}
        className={cn(
          isHero
            ? preset.heightClass
            : cn("w-auto max-w-full", !lineMultiplierStyle && preset.heightClass),
          size === "brand"
            ? "drop-shadow-[0_3px_6px_rgba(6,16,38,0.32)]"
            : "drop-shadow-[0_10px_16px_rgba(6,16,38,0.38)]",
          svgClassName
        )}
      >
        <defs>
          <linearGradient id={stoneFaceId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={stone.faceTop} />
            <stop offset="48%" stopColor={stone.faceMid} />
            <stop offset="100%" stopColor={stone.faceBottom} />
          </linearGradient>
          <linearGradient id={accentFaceId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={accent.faceTop} />
            <stop offset="48%" stopColor={accent.faceMid} />
            <stop offset="100%" stopColor={accent.faceBottom} />
          </linearGradient>
          <linearGradient id={stoneExtId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={stone.extTop} />
            <stop offset="55%" stopColor={stone.extMid} />
            <stop offset="100%" stopColor={stone.extBottom} />
          </linearGradient>
          <linearGradient id={accentExtId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={accent.extTop} />
            <stop offset="55%" stopColor={accent.extMid} />
            <stop offset="100%" stopColor={accent.extBottom} />
          </linearGradient>
        </defs>

        {/* LAYER 1: Thick Outer Dark Silhouette Outline */}
        <g>
          {blocks.map((b, i) => (
            <rect
              key={`o-${i}`}
              x={b.x - 2.8}
              y={b.y - 2.8}
              width={cell + depthX + 5.6}
              height={cell + depthY + 5.6}
              rx={1.5}
              fill="#0A101B"
            />
          ))}
        </g>

        {/* LAYER 2: Deep 3D Extruded Block Under-Body */}
        <g>
          {blocks.map((b, i) => (
            <polygon
              key={`e-${i}`}
              points={`${b.x},${b.y + cell} ${b.x + cell},${b.y + cell} ${b.x + cell + depthX},${b.y + cell + depthY} ${b.x + depthX},${b.y + cell + depthY}`}
              fill={b.isAccent ? `url(#${accentExtId})` : `url(#${stoneExtId})`}
            />
          ))}
          {blocks.map((b, i) => (
            <polygon
              key={`s-${i}`}
              points={`${b.x + cell},${b.y} ${b.x + cell + depthX},${b.y + depthY} ${b.x + cell + depthX},${b.y + cell + depthY} ${b.x + cell},${b.y + cell}`}
              fill={b.isAccent ? accent.side : stone.side}
            />
          ))}
        </g>

        {/* LAYER 3: Sculpted Stone / Crystal Block Front Faces */}
        <g>
          {blocks.map((b, i) => (
            <g key={`f-${i}`}>
              <rect
                x={b.x}
                y={b.y}
                width={cell + 0.4}
                height={cell + 0.4}
                fill={b.isAccent ? `url(#${accentFaceId})` : `url(#${stoneFaceId})`}
              />
              {b.hasCrack && (
                <rect
                  x={b.x + 2}
                  y={b.y + 4}
                  width={cell - 4}
                  height={2.4}
                  fill={b.isAccent ? accent.crack : stone.crack}
                />
              )}
              {(b.row + b.col) % 3 === 0 && (
                <rect
                  x={b.x + 1}
                  y={b.y + 1}
                  width={cell * 0.48}
                  height={cell * 0.48}
                  fill="rgba(255, 255, 255, 0.16)"
                />
              )}
              {b.hasTopFace && (
                <rect
                  x={b.x}
                  y={b.y}
                  width={cell + 0.4}
                  height={2.5}
                  fill={b.isAccent ? "rgba(255, 255, 255, 0.92)" : "rgba(255, 255, 255, 0.88)"}
                />
              )}
              <rect
                x={b.x}
                y={b.y + cell - 1.5}
                width={cell + 0.4}
                height={1.5}
                fill={b.isAccent ? accent.rim : stone.rim}
              />
            </g>
          ))}
        </g>

        {/* LAYER 4: Optional Mini Pixel Shield Crest inside the 'C' of SECURESIGN */}
        {showShieldCrest && (
          <g transform={`translate(${padX + 12.8 * cell}, ${padY + 2.1 * cell})`} opacity="0.92">
            <rect x="0" y="0" width="9" height="9" fill="#0B1B34" rx="1" />
            <rect x="2" y="2" width="5" height="3" fill="#45DDF5" />
            <rect x="3" y="5" width="3" height="2" fill="#C9F34A" />
          </g>
        )}
      </svg>
    </div>
  );
}

/**
 * Heroic 3D Extruded Voxel Block Brand Wordmark for "SECURESIGN".
 * "SECURE" in sculpted stone-silver + "SIGN" in icy-cyan crystal + mini pixel shield crest.
 */
export function SecureSignBlockWordmark({
  className,
  size = "hero",
  as = "h1",
  align = "center",
}: {
  className?: string;
  size?: VoxelBlockSize;
  as?: "h1" | "h2" | "span" | "div";
  align?: "left" | "center";
}) {
  return (
    <VoxelBlockText
      text="SECURESIGN"
      as={as}
      size={size}
      tone="crystal"
      align={align}
      accentFromIndex={6}
      showShieldCrest={size === "hero" || size === "page"}
      className={className}
    />
  );
}
