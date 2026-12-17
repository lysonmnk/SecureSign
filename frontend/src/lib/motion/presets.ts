"use client";

import { useReducedMotion, type Transition } from "motion/react";
import { useApp } from "@/components/providers/app-provider";

/**
 * Apple HIG Motion Design System — Centralized Timing, Easing & Spring Tokens.
 * Grounded in Apple HIG motion.md: brief, precise, purposeful, interruptible, optional.
 */
export const DURATION_MICRO = 0.14;
export const DURATION_SMALL = 0.2;
export const DURATION_STANDARD = 0.26;
export const DURATION_SHARED = 0.36;
export const DURATION_EXIT = 0.16;

export const APPLE_EASE = [0.32, 0.72, 0, 1] as const;
export const EXIT_EASE = [0.4, 0, 1, 1] as const;

export const SPRING_SNAPPY: Transition = {
  type: "spring",
  stiffness: 460,
  damping: 36,
  mass: 0.75,
};

export const SPRING_MORPH: Transition = {
  type: "spring",
  stiffness: 360,
  damping: 30,
  mass: 0.85,
};

export const SPRING_SHARED: Transition = {
  type: "spring",
  stiffness: 380,
  damping: 34,
  mass: 0.9,
};

export const LAYOUT_TRANSITION: Transition = {
  duration: DURATION_STANDARD,
  ease: APPLE_EASE,
};

export const EXIT_FAST: Transition = {
  duration: DURATION_EXIT,
  ease: EXIT_EASE,
};

export const STAGGER_STEP = 0.038;
export const STAGGER_MAX_ITEMS = 8;

export const INSTANT_TRANSITION: Transition = {
  duration: 0,
};

/**
 * Unified reduced-motion check combining OS preference and in-app toggle.
 */
export function useMotionAllowed(): boolean {
  const osReduced = useReducedMotion();
  const { reducedMotionOverride } = useApp();
  return !osReduced && !reducedMotionOverride;
}
