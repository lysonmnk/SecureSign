"use client";

import React from "react";
import { useApp } from "@/components/providers/app-provider";
import { cn } from "@/lib/utils/format";

/**
 * Heroic 3D Extruded Voxel Block Wordmark for "SECURESIGN".
 * Inspired by bold chunky block-adventure game titles with thick beveled stone/crystal letterforms,
 * deep dark 3D extrusion, pixelated facet details, and an original pixel shield emblem inside —
 * completely original artwork (zero copyrighted logos).
 */
export function SecureSignBlockWordmark({ className }: { className?: string }) {
  const { resolvedTheme } = useApp();
  const isNight = resolvedTheme === "dark";

  // Pixel grid (5x7 per letter) rendered as true 3D extruded isometric-front voxel blocks!
  // Each letter is 5 cols wide x 7 rows tall, with 1 col gap between letters -> 10 letters = 59 cols total.
  const LETTERS: Record<string, string[]> = {
    S: [
      "01111",
      "11000",
      "11000",
      "01110",
      "00011",
      "00011",
      "11110",
    ],
    E: [
      "11111",
      "11000",
      "11000",
      "11110",
      "11000",
      "11000",
      "11111",
    ],
    C: [
      "01111",
      "11000",
      "11000",
      "11000",
      "11000",
      "11000",
      "01111",
    ],
    U: [
      "11001",
      "11001",
      "11001",
      "11001",
      "11001",
      "11001",
      "01110",
    ],
    R: [
      "11110",
      "11011",
      "11011",
      "11110",
      "11010",
      "11011",
      "11011",
    ],
    I: [
      "11111",
      "00100",
      "00100",
      "00100",
      "00100",
      "00100",
      "11111",
    ],
    G: [
      "01111",
      "11000",
      "11000",
      "11011",
      "11001",
      "11001",
      "01111",
    ],
    N: [
      "11001",
      "11101",
      "11101",
      "11111",
      "11011",
      "11011",
      "11001",
    ],
  };

  const word = "SECURESIGN";
  const cell = 11; // px per voxel block
  const letterGap = 1.45; // columns between letters
  const depthY = 14; // chunky 3D vertical extrusion depth
  const depthX = 3; // subtle heroic right-angled extrusion
  const padX = 18;
  const padY = 14;

  // Build list of active voxel coordinates with slight stone-crack variation per block
  const blocks: Array<{
    x: number;
    y: number;
    row: number;
    col: number;
    charIdx: number;
    isAccent: boolean;
    hasTopFace: boolean;
    hasCrack: boolean;
  }> = [];

  let cursorCol = 0;
  for (let ci = 0; ci < word.length; ci++) {
    const ch = word[ci];
    const grid = LETTERS[ch];
    const isAccent = ci >= 6; // "SIGN" gets crisp icy-cyan crystal tint; "SECURE" gets sculpted stone-silver!
    for (let r = 0; r < 7; r++) {
      for (let c = 0; c < 5; c++) {
        if (grid[r][c] === "1") {
          const hasTopFace = r === 0 || grid[r - 1][c] !== "1";
          const hasCrack = (r * 7 + c * 13 + ci * 5) % 9 === 0;
          blocks.push({
            x: padX + (cursorCol + c) * cell,
            y: padY + r * cell,
            row: r,
            col: c,
            charIdx: ci,
            isAccent,
            hasTopFace,
            hasCrack,
          });
        }
      }
    }
    cursorCol += 5 + letterGap;
  }

  const totalW = Math.ceil(padX * 2 + (cursorCol - letterGap) * cell + depthX + 4);
  const totalH = Math.ceil(padY * 2 + 7 * cell + depthY + 6);

  return (
    <div className={cn("inline-flex max-w-full flex-col items-center select-none", className)}>
      <h1 className="sr-only">SecureSign</h1>
      <svg
        viewBox={`0 0 ${totalW} ${totalH}`}
        role="img"
        aria-label="SECURESIGN"
        className="h-auto w-full max-w-[330px] sm:max-w-[540px] md:max-w-[620px] xl:max-w-[740px] drop-shadow-[0_14px_20px_rgba(6,16,38,0.42)]"
      >
        <defs>
          {/* Sculpted Stone-Silver Face Gradient for "SECURE" */}
          <linearGradient id="ss-stone-face" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={isNight ? "#F4F9FF" : "#E8EFF7"} />
            <stop offset="48%" stopColor={isNight ? "#C6D5E8" : "#BCC9D9"} />
            <stop offset="100%" stopColor={isNight ? "#91A4BE" : "#8E9FB4"} />
          </linearGradient>

          {/* Crystal-Cyan Sculpted Face Gradient for "SIGN" */}
          <linearGradient id="ss-crystal-face" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#D6FBFF" />
            <stop offset="48%" stopColor="#72E9FF" />
            <stop offset="100%" stopColor="#26B9E6" />
          </linearGradient>

          {/* Deep Dark 3D Block Extrusion Gradient */}
          <linearGradient id="ss-extrude-dark" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#2E3B4E" />
            <stop offset="55%" stopColor="#17202E" />
            <stop offset="100%" stopColor="#090E17" />
          </linearGradient>

          {/* Deep Cyan-Navy Extrusion for "SIGN" */}
          <linearGradient id="ss-extrude-cyan" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#14648C" />
            <stop offset="55%" stopColor="#0C3E5C" />
            <stop offset="100%" stopColor="#061D30" />
          </linearGradient>
        </defs>

        {/* LAYER 1: Thick Outer Dark Silhouette Outline (gives that iconic bold voxel logo punch!) */}
        <g>
          {blocks.map((b, i) => (
            <rect
              key={`out-${i}`}
              x={b.x - 3}
              y={b.y - 3}
              width={cell + depthX + 6}
              height={cell + depthY + 6}
              rx={1.5}
              fill="#0A101B"
            />
          ))}
        </g>

        {/* LAYER 2: Deep 3D Extruded Block Under-Body (stepped layers for true 3D depth) */}
        <g>
          {blocks.map((b, i) => (
            <polygon
              key={`ext-${i}`}
              points={`${b.x},${b.y + cell} ${b.x + cell},${b.y + cell} ${b.x + cell + depthX},${b.y + cell + depthY} ${b.x + depthX},${b.y + cell + depthY}`}
              fill={b.isAccent ? "url(#ss-extrude-cyan)" : "url(#ss-extrude-dark)"}
            />
          ))}
          {blocks.map((b, i) => (
            <polygon
              key={`side-${i}`}
              points={`${b.x + cell},${b.y} ${b.x + cell + depthX},${b.y + depthY} ${b.x + cell + depthX},${b.y + cell + depthY} ${b.x + cell},${b.y + cell}`}
              fill={b.isAccent ? "#093048" : "#121A26"}
            />
          ))}
        </g>

        {/* LAYER 3: Front Sculpted Stone / Crystal Block Faces */}
        <g>
          {blocks.map((b, i) => (
            <g key={`face-${i}`}>
              <rect
                x={b.x}
                y={b.y}
                width={cell + 0.4}
                height={cell + 0.4}
                fill={b.isAccent ? "url(#ss-crystal-face)" : "url(#ss-stone-face)"}
              />
              {/* Subtle voxel texture shade variation per cell */}
              {b.hasCrack && (
                <rect
                  x={b.x + 2}
                  y={b.y + 4}
                  width={cell - 4}
                  height={2.5}
                  fill={b.isAccent ? "rgba(6, 54, 84, 0.28)" : "rgba(24, 38, 58, 0.24)"}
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
              {/* Crisp glossy top-edge bevel highlight on exposed top voxel faces */}
              {b.hasTopFace && (
                <rect
                  x={b.x}
                  y={b.y}
                  width={cell + 0.4}
                  height={2.6}
                  fill={b.isAccent ? "rgba(255, 255, 255, 0.92)" : "rgba(255, 255, 255, 0.88)"}
                />
              )}
              {/* Crisp bottom inner rim shadow */}
              <rect
                x={b.x}
                y={b.y + cell - 1.5}
                width={cell + 0.4}
                height={1.5}
                fill={b.isAccent ? "rgba(8, 70, 108, 0.35)" : "rgba(18, 30, 48, 0.28)"}
              />
            </g>
          ))}
        </g>

        {/* LAYER 4: Subtle Pixel Shield Crest Detail inside the 'C' / center-left block for original SecureSign character */}
        <g transform={`translate(${padX + 12.9 * cell}, ${padY + 2.1 * cell})`} opacity="0.9">
          <rect x="0" y="0" width="9" height="9" fill="#0B1B34" rx="1" />
          <rect x="2" y="2" width="5" height="3" fill="#45DDF5" />
          <rect x="3" y="5" width="3" height="2" fill="#C9F34A" />
        </g>
      </svg>
    </div>
  );
}
