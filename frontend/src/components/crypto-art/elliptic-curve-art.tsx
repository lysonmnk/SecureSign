import React from "react";
import { cn } from "@/lib/utils/format";

/**
 * Bespoke Mathematical Line Art: P-256 Elliptic Curve (y^2 = x^3 - 3x + b)
 * with tangent point Q and subtle coordinate reticle. Zero mascots, static,
 * ultra-fine hairline craft for Product Entry & Auth screens.
 */
export function EllipticCurveArt({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 720 420"
      fill="none"
      aria-hidden="true"
      className={cn("pointer-events-none select-none", className)}
    >
      {/* Fine architectural coordinate axes */}
      <line
        x1="40"
        y1="210"
        x2="680"
        y2="210"
        stroke="currentColor"
        strokeOpacity="0.1"
        strokeWidth="1"
        strokeDasharray="4 6"
      />
      <line
        x1="310"
        y1="24"
        x2="310"
        y2="396"
        stroke="currentColor"
        strokeOpacity="0.1"
        strokeWidth="1"
        strokeDasharray="4 6"
      />

      {/* Concentric precision verification reticle */}
      <circle
        cx="360"
        cy="210"
        r="142"
        stroke="currentColor"
        strokeOpacity="0.08"
        strokeWidth="1"
      />
      <circle
        cx="360"
        cy="210"
        r="92"
        stroke="currentColor"
        strokeOpacity="0.07"
        strokeWidth="1"
        strokeDasharray="2 6"
      />

      {/* Elliptic curve closed oval + open cubic branch */}
      <path
        d="M170 210 C170 156 232 146 254 176 C272 200 272 220 254 244 C232 274 170 264 170 210 Z"
        stroke="var(--accent-text)"
        strokeOpacity="0.28"
        strokeWidth="1.4"
      />
      <path
        d="M540 42 C464 78 398 140 370 184 C354 206 354 214 370 236 C398 280 464 342 540 378"
        stroke="var(--accent-text)"
        strokeOpacity="0.34"
        strokeWidth="1.5"
      />

      {/* Point addition secant line P + Q -> R */}
      <line
        x1="154"
        y1="256"
        x2="518"
        y2="78"
        stroke="currentColor"
        strokeOpacity="0.18"
        strokeWidth="1"
      />

      {/* Highlighted generator point G and public key point Q */}
      <circle cx="238" cy="215" r="4" fill="var(--accent-text)" fillOpacity="0.65" />
      <circle cx="384" cy="144" r="4.5" fill="var(--accent-text)" fillOpacity="0.8" />
      <circle cx="384" cy="144" r="10" stroke="var(--accent-text)" strokeOpacity="0.28" strokeWidth="1" />
      <circle cx="468" cy="102" r="3.5" fill="var(--status-valid)" fillOpacity="0.7" />
    </svg>
  );
}
