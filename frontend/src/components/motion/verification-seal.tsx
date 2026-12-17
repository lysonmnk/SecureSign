"use client";

import React from "react";
import { AnimatePresence, motion } from "motion/react";
import { AlertTriangle, Check, Shield, X } from "lucide-react";
import { cn } from "@/lib/utils/format";
import {
  APPLE_EASE,
  EXIT_FAST,
  INSTANT_TRANSITION,
  SPRING_MORPH,
  useMotionAllowed,
} from "@/lib/motion/presets";

export type VerificationSealState =
  | "idle"
  | "verifying"
  | "VALID"
  | "INVALID"
  | "INDETERMINATE";

const STATE_CONFIG: Record<
  VerificationSealState,
  {
    colorVar: string;
    bgVar: string;
    borderVar: string;
    auroraBg?: string;
    haloColor: string;
    ringProgress: number;
    caption: string;
  }
> = {
  idle: {
    colorVar: "var(--text-muted)",
    bgVar: "var(--bg-subtle)",
    borderVar: "var(--border-default)",
    haloColor: "rgba(61, 93, 255, 0.14)",
    ringProgress: 0.16,
    caption: "STANDBY",
  },
  verifying: {
    colorVar: "var(--accent-text)",
    bgVar: "var(--accent-soft)",
    borderVar: "var(--accent-border)",
    auroraBg: "var(--aurora-electric-blue)",
    haloColor: "rgba(61, 93, 255, 0.34)",
    ringProgress: 0.65,
    caption: "VERIFYING",
  },
  VALID: {
    colorVar: "var(--status-valid)",
    bgVar: "var(--status-valid-bg)",
    borderVar: "var(--status-valid-border)",
    auroraBg: "var(--aurora-emerald-pulse)",
    haloColor: "rgba(41, 234, 133, 0.34)",
    ringProgress: 1,
    caption: "VERIFIED",
  },
  INVALID: {
    colorVar: "var(--status-invalid)",
    bgVar: "var(--status-invalid-bg)",
    borderVar: "var(--status-invalid-border)",
    auroraBg: "var(--aurora-solar-ember)",
    haloColor: "rgba(255, 84, 31, 0.34)",
    ringProgress: 1,
    caption: "INVALID",
  },
  INDETERMINATE: {
    colorVar: "var(--status-indeterminate)",
    bgVar: "var(--status-indeterminate-bg)",
    borderVar: "var(--status-indeterminate-border)",
    haloColor: "rgba(251, 191, 36, 0.28)",
    ringProgress: 0.78,
    caption: "UNCONFIRMED",
  },
};

const TICKS = Array.from({ length: 36 }, (_, i) => i * 10);

/**
 * Chronograph-Grade Verification Seal upgraded with Vibrant Aurora Optical Core:
 * Verifying (Electric Blue) -> VALID (Emerald Pulse) / INVALID (Solar Ember).
 * Morphs ONLY after actual Web Crypto API verification resolves.
 */
export function VerificationSeal({
  state,
  label,
  size = "lg",
  className,
}: {
  state: VerificationSealState;
  label?: string;
  size?: "sm" | "lg";
  className?: string;
}) {
  const motionAllowed = useMotionAllowed();
  const cfg = STATE_CONFIG[state];
  const dim = size === "sm" ? 88 : 152;
  const r = 56;
  const circ = 2 * Math.PI * r;
  const dashOffset = circ * (1 - cfg.ringProgress);
  const hasAuroraCore = Boolean(cfg.auroraBg);

  return (
    <div
      className={cn("inline-flex flex-col items-center gap-2.5", className)}
      aria-live="polite"
    >
      <motion.div
        layout
        transition={motionAllowed ? SPRING_MORPH : INSTANT_TRANSITION}
        style={{ width: dim, height: dim }}
        className="relative flex items-center justify-center"
      >
        {/* Controlled Volumetric Optical Halo (opacity/scale only — never animating blur radius) */}
        <motion.div
          aria-hidden="true"
          animate={{
            opacity: state === "idle" ? 0.22 : 0.72,
            scale: state === "VALID" ? 1.06 : 1,
          }}
          transition={motionAllowed ? { duration: 0.36, ease: APPLE_EASE } : INSTANT_TRANSITION}
          style={{ backgroundColor: cfg.haloColor }}
          className="pointer-events-none absolute inset-4 rounded-full blur-2xl"
        />

        {/* Chronograph Outer Ring + 36 Precision Degree Ticks */}
        <svg
          viewBox="0 0 148 148"
          width={dim}
          height={dim}
          className="relative z-10 overflow-visible"
          aria-hidden="true"
        >
          <g transform="translate(74,74)">
            {TICKS.map((deg) => {
              const major = deg % 90 === 0;
              return (
                <line
                  key={deg}
                  x1="0"
                  y1={major ? "-70" : "-68"}
                  x2="0"
                  y2="-63"
                  transform={`rotate(${deg})`}
                  stroke={cfg.colorVar}
                  strokeOpacity={major ? 0.62 : 0.24}
                  strokeWidth={major ? 1.6 : 1}
                  strokeLinecap="round"
                />
              );
            })}
          </g>

          <circle
            cx="74"
            cy="74"
            r={r}
            fill="none"
            stroke="var(--border-default)"
            strokeWidth="2.5"
          />

          <motion.circle
            cx="74"
            cy="74"
            r={r}
            fill="none"
            stroke={cfg.colorVar}
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeDasharray={circ}
            transform="rotate(-90 74 74)"
            animate={{
              strokeDashoffset: dashOffset,
              rotate: state === "verifying" && motionAllowed ? 360 : 0,
            }}
            transition={
              state === "verifying" && motionAllowed
                ? {
                    rotate: { repeat: Infinity, duration: 1.4, ease: "linear" },
                    strokeDashoffset: { duration: 0.35, ease: APPLE_EASE },
                  }
                : motionAllowed
                  ? { duration: 0.45, ease: APPLE_EASE }
                  : INSTANT_TRANSITION
            }
            style={{ originX: "74px", originY: "74px" }}
          />
        </svg>

        {/* Inner Optical Medallion — Morphs to Luminous Dark-Core Aurora on Resolved States */}
        <motion.div
          animate={{
            scale: state === "VALID" ? [0.95, 1] : 1,
          }}
          transition={motionAllowed ? SPRING_MORPH : INSTANT_TRANSITION}
          style={{
            backgroundImage: cfg.auroraBg,
            backgroundColor: hasAuroraCore ? undefined : cfg.bgVar,
            borderColor: hasAuroraCore ? "rgba(255,255,255,0.26)" : cfg.borderVar,
            boxShadow: hasAuroraCore
              ? "inset 0 1px 1px rgba(255,255,255,0.45), inset 0 -3px 8px rgba(0,0,0,0.45)"
              : undefined,
          }}
          className={cn(
            "absolute z-20 flex items-center justify-center overflow-hidden rounded-full border",
            size === "sm" ? "h-12 w-12" : "h-20 w-20"
          )}
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={state}
              initial={motionAllowed ? { opacity: 0, scale: 0.72 } : false}
              animate={{ opacity: 1, scale: 1 }}
              exit={motionAllowed ? { opacity: 0, scale: 0.72 } : undefined}
              transition={motionAllowed ? EXIT_FAST : INSTANT_TRANSITION}
              style={{ color: hasAuroraCore ? "#FFFFFF" : cfg.colorVar }}
              className="flex items-center justify-center drop-shadow-[0_1px_4px_rgba(0,0,0,0.55)]"
            >
              {state === "VALID" && (
                <Check
                  className={size === "sm" ? "h-5 w-5" : "h-9 w-9"}
                  strokeWidth={2.6}
                />
              )}
              {state === "INVALID" && (
                <X
                  className={size === "sm" ? "h-5 w-5" : "h-9 w-9"}
                  strokeWidth={2.6}
                />
              )}
              {state === "INDETERMINATE" && (
                <AlertTriangle
                  className={size === "sm" ? "h-5 w-5" : "h-8 w-8"}
                  strokeWidth={2.2}
                />
              )}
              {(state === "idle" || state === "verifying") && (
                <Shield
                  className={size === "sm" ? "h-5 w-5" : "h-8 w-8"}
                  strokeWidth={1.9}
                />
              )}
            </motion.span>
          </AnimatePresence>
        </motion.div>
      </motion.div>

      <span
        style={{ color: cfg.colorVar }}
        className="font-mono text-xs font-semibold tracking-[0.14em] uppercase"
      >
        {label ?? cfg.caption}
      </span>
    </div>
  );
}
