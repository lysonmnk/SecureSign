"use client";

import React from "react";
import Link from "next/link";
import { RollingNumber } from "@/components/motion/rolling-number";
import { Skeleton } from "@/components/ui/card";

export type FolderArtVariant = "ember" | "blue" | "emerald" | "magenta";

const ART_STYLES: Record<FolderArtVariant, string> = {
  // Fiery blurred liquid light streaks
  ember:
    "radial-gradient(ellipse 64% 90% at 62% 72%, rgba(255, 108, 22, 0.98) 0%, rgba(235, 42, 12, 0.85) 38%, transparent 74%), radial-gradient(ellipse 52% 88% at 22% 45%, rgba(255, 215, 185, 0.92) 0%, rgba(255, 62, 18, 0.72) 34%, transparent 70%), radial-gradient(ellipse 70% 70% at 88% 25%, rgba(255, 168, 92, 0.65) 0%, rgba(92, 14, 10, 0.95) 60%, #1c0503 100%), linear-gradient(125deg, #2d0704 0%, #c8280b 48%, #220605 100%)",
  // Electric Blue & Ice-Cyan optical light streaks
  blue:
    "radial-gradient(ellipse 66% 90% at 64% 70%, rgba(56, 130, 255, 0.98) 0%, rgba(37, 78, 235, 0.84) 40%, transparent 74%), radial-gradient(ellipse 52% 86% at 22% 42%, rgba(196, 236, 255, 0.9) 0%, rgba(64, 152, 255, 0.72) 36%, transparent 70%), radial-gradient(ellipse 70% 70% at 88% 22%, rgba(110, 212, 255, 0.62) 0%, rgba(14, 24, 78, 0.94) 62%, #070d26 100%), linear-gradient(125deg, #081238 0%, #1d4ed8 50%, #090e26 100%)",
  // Emerald & Aqua optical light streaks
  emerald:
    "radial-gradient(ellipse 66% 90% at 62% 72%, rgba(32, 226, 134, 0.96) 0%, rgba(8, 148, 86, 0.84) 40%, transparent 74%), radial-gradient(ellipse 52% 86% at 22% 44%, rgba(206, 255, 232, 0.88) 0%, rgba(24, 198, 122, 0.68) 36%, transparent 70%), radial-gradient(ellipse 70% 70% at 88% 24%, rgba(92, 234, 196, 0.6) 0%, rgba(5, 56, 36, 0.94) 62%, #031910 100%), linear-gradient(125deg, #042116 0%, #059669 48%, #041911 100%)",
  // Magenta & Violet optical light streaks
  magenta:
    "radial-gradient(ellipse 66% 90% at 62% 72%, rgba(226, 78, 198, 0.96) 0%, rgba(146, 44, 186, 0.84) 40%, transparent 74%), radial-gradient(ellipse 52% 86% at 22% 44%, rgba(255, 210, 246, 0.88) 0%, rgba(196, 62, 182, 0.7) 36%, transparent 70%), radial-gradient(ellipse 70% 70% at 88% 24%, rgba(244, 128, 216, 0.58) 0%, rgba(56, 14, 74, 0.94) 62%, #190524 100%), linear-gradient(125deg, #21072e 0%, #a21caf 48%, #180624 100%)",
};

export interface KpiFolderCardProps {
  href: string;
  variant: FolderArtVariant;
  topRightLine1: string;
  topRightLine2: string;
  title: string;
  subtitle: string;
  value: number;
  suffix?: string;
  unit: string;
  footerRight: string;
  loading?: boolean;
  showValidDot?: boolean;
}

/**
 * Apple Design Language — Adaptive Light & Dark Layered Folder KPI Card.
 * - Dark Mode: Deep obsidian (#030407 bezel / #090B11 pocket) calibrated to Tiket Brankas (#06070B).
 * - Light Mode: Brushed cool platinum bezel (#E2E8F0) + crisp white folder pocket (#FFFFFF) with dark neutral ink.
 * - SF Pro Display / Text typographic scale (>= 11px floor, tabular-nums numerals, zero clipping).
 */
export const KpiFolderCard = React.memo(function KpiFolderCard({
  href,
  variant,
  topRightLine1,
  topRightLine2,
  title,
  subtitle,
  value,
  suffix = "",
  unit,
  footerRight,
  loading = false,
  showValidDot = false,
}: KpiFolderCardProps) {
  return (
    <Link
      href={href}
      style={{
        backgroundColor: "var(--folder-bezel)",
        borderColor: "var(--folder-bezel-border)",
        boxShadow: "var(--folder-shadow)",
      }}
      className="group block h-full rounded-[24px] border p-[5px] transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-ring)]"
    >
      <div
        style={{ backgroundColor: "var(--folder-pocket)" }}
        className="relative flex h-full min-h-[192px] flex-col overflow-hidden rounded-[19px]"
      >
        {/* TOP ARTWORK PEEK LAYER */}
        <div className="relative h-[84px] w-full shrink-0 overflow-hidden bg-[#0D0F14]">
          <div
            aria-hidden="true"
            style={{ backgroundImage: ART_STYLES[variant] }}
            className="absolute -inset-3 scale-105 blur-[3px] transition-transform duration-500 ease-out group-hover:scale-110"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "linear-gradient(220deg, rgba(6, 7, 11, 0.58) 0%, rgba(6, 7, 11, 0.18) 54%, transparent 86%)",
            }}
          />

          {/* Top-right 2-line white label (Apple Caption 2 / Footnote weight) */}
          <div className="relative z-10 flex flex-col items-end px-4 pt-3 text-right leading-[1.25]">
            <span className="font-display text-[11.5px] font-semibold tracking-[-0.005em] text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.45)]">
              {topRightLine1}
            </span>
            <span className="text-[11.5px] font-medium tracking-[-0.005em] text-white/90 drop-shadow-[0_1px_2px_rgba(0,0,0,0.45)]">
              {topRightLine2}
            </span>
          </div>
        </div>

        {/* SCULPTED ADAPTIVE FOLDER SLEEVE */}
        <div className="relative z-10 -mt-[28px] flex flex-1 flex-col">
          <svg
            viewBox="0 0 300 32"
            preserveAspectRatio="none"
            aria-hidden="true"
            className="block h-[26px] w-full shrink-0"
          >
            <path
              d="M0,32 L0,11 Q0,0 11,0 L122,0 Q133,0 141,9 L151,20 Q157,26 168,26 L289,26 Q300,26 300,32 Z"
              fill="var(--folder-pocket)"
            />
          </svg>

          {/* Pocket Body */}
          <div
            style={{ backgroundColor: "var(--folder-pocket)" }}
            className="-mt-[1px] flex flex-1 flex-col justify-between px-4 pt-1 pb-4"
          >
            <div className="-mt-[12px] min-w-0">
              <div className="flex items-center gap-1.5">
                {showValidDot && (
                  <span
                    aria-hidden="true"
                    className="h-2 w-2 shrink-0 rounded-full bg-[var(--status-valid)]"
                  />
                )}
                <h2
                  style={{ color: "var(--folder-title)" }}
                  className="font-display truncate text-[15px] font-semibold leading-[1.3] tracking-[-0.02em]"
                >
                  {title}
                </h2>
              </div>
              <p
                style={{ color: "var(--folder-subtitle)" }}
                className="mt-0.5 truncate text-[12px] leading-[1.35]"
              >
                {subtitle}
              </p>
            </div>

            {/* Bottom Metric Baseline */}
            <div className="mt-5 flex items-baseline justify-between gap-2">
              <div className="flex min-w-0 items-baseline gap-1.5">
                <span
                  style={{ color: "var(--folder-title)" }}
                  className="font-display text-[28px] font-semibold leading-none tracking-[-0.03em] tabular-nums"
                >
                  {loading ? (
                    <Skeleton className="inline-block h-7 w-12" />
                  ) : (
                    <RollingNumber value={value} suffix={suffix} />
                  )}
                </span>
                <span
                  style={{ color: "var(--folder-unit)" }}
                  className="truncate text-[12px] font-medium"
                >
                  {unit}
                </span>
              </div>

              <span
                style={{ color: "var(--folder-footer)" }}
                className="shrink-0 text-[12px] font-semibold tracking-[-0.01em] transition-all duration-200 group-hover:translate-x-0.5 group-hover:text-[var(--accent-text)]"
              >
                {footerRight}
              </span>
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
});
