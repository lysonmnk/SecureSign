"use client";

import React from "react";
import { motion } from "motion/react";
import { cn } from "@/lib/utils/format";
import { INSTANT_TRANSITION, SPRING_SNAPPY, useMotionAllowed } from "@/lib/motion/presets";

export interface SegmentedOption<T extends string> {
  value: T;
  label: string;
  icon?: React.ReactNode;
  count?: number;
}

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  layoutId,
  ariaLabel,
  size = "md",
  className,
}: {
  options: Array<SegmentedOption<T>>;
  value: T;
  onChange: (value: T) => void;
  layoutId: string;
  ariaLabel: string;
  size?: "sm" | "md";
  className?: string;
}) {
  const motionAllowed = useMotionAllowed();

  return (
    <div
      role="radiogroup"
      aria-label={ariaLabel}
      className={cn(
        "inline-flex flex-wrap items-center gap-0.5 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-recessed)] p-1",
        className
      )}
    >
      {options.map((opt) => {
        const selected = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => onChange(opt.value)}
            className={cn(
              "relative inline-flex items-center justify-center gap-1.5 rounded-[7px] font-medium transition-colors select-none cursor-pointer",
              size === "sm"
                ? "min-h-8 px-2.5 text-xs"
                : "min-h-9 px-3 text-xs sm:text-[13px]",
              selected
                ? "text-[var(--text-primary)]"
                : "text-[var(--text-muted)] hover:text-[var(--text-secondary)]"
            )}
          >
            {selected && (
              <motion.span
                layoutId={layoutId}
                transition={motionAllowed ? SPRING_SNAPPY : INSTANT_TRANSITION}
                aria-hidden="true"
                className="absolute inset-0 rounded-[7px] border border-[var(--border-default)] bg-[var(--bg-surface)] shadow-[0_1px_3px_rgba(0,0,0,0.16)]"
              />
            )}
            <span className="relative z-10 inline-flex items-center gap-1.5">
              {opt.icon}
              <span>{opt.label}</span>
              {typeof opt.count === "number" && (
                <span className="font-mono text-[11px] text-[var(--text-muted)] tabular-nums">
                  {opt.count}
                </span>
              )}
            </span>
          </button>
        );
      })}
    </div>
  );
}
