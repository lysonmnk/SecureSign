"use client";

import React, { useEffect, useRef } from "react";
import { useMotionValue, useSpring } from "motion/react";
import { cn } from "@/lib/utils/format";
import { useMotionAllowed } from "@/lib/motion/presets";

function formatNumber(val: number, decimals: number, prefix: string, suffix: string): string {
  const body =
    decimals > 0 ? val.toFixed(decimals) : Math.round(val).toLocaleString();
  return `${prefix}${body}${suffix}`;
}

/**
 * Zero-re-render GPU/DOM RollingNumber.
 * Updates textContent directly via ref inside spring.on("change") only when
 * the formatted string actually changes — zero React state re-renders per frame.
 */
export function RollingNumber({
  value,
  decimals = 0,
  prefix = "",
  suffix = "",
  className,
}: {
  value: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  className?: string;
}) {
  const motionAllowed = useMotionAllowed();
  const safeTarget = Number.isFinite(value) ? value : 0;
  const spanRef = useRef<HTMLSpanElement>(null);
  const lastFormattedRef = useRef<string>(
    formatNumber(safeTarget, decimals, prefix, suffix)
  );
  const mv = useMotionValue(safeTarget);
  const spring = useSpring(mv, { stiffness: 260, damping: 30, mass: 0.65 });

  useEffect(() => {
    const targetText = formatNumber(safeTarget, decimals, prefix, suffix);
    if (!motionAllowed) {
      mv.jump(safeTarget);
      if (spanRef.current && lastFormattedRef.current !== targetText) {
        spanRef.current.textContent = targetText;
        lastFormattedRef.current = targetText;
      }
      return;
    }
    mv.set(safeTarget);
  }, [safeTarget, decimals, prefix, suffix, motionAllowed, mv]);

  useEffect(() => {
    if (!motionAllowed) return;
    const unsubscribe = spring.on("change", (latest) => {
      const nextText = formatNumber(latest, decimals, prefix, suffix);
      if (spanRef.current && nextText !== lastFormattedRef.current) {
        spanRef.current.textContent = nextText;
        lastFormattedRef.current = nextText;
      }
    });
    return unsubscribe;
  }, [spring, decimals, prefix, suffix, motionAllowed]);

  return (
    <span ref={spanRef} className={cn("tabular-nums", className)}>
      {formatNumber(safeTarget, decimals, prefix, suffix)}
    </span>
  );
}
