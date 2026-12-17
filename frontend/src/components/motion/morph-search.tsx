"use client";

import React, { useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Search, X } from "lucide-react";
import { cn } from "@/lib/utils/format";
import {
  EXIT_FAST,
  INSTANT_TRANSITION,
  SPRING_MORPH,
  useMotionAllowed,
} from "@/lib/motion/presets";

export interface MorphSearchInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  compactPlaceholder?: string;
  ariaLabel: string;
  clearLabel?: string;
  className?: string;
}

/**
 * Apple-Style Morphing Search Pill.
 * Smoothly expands via SPRING_MORPH on focus or active query, revealing a clear button
 * with AnimatePresence exit animation, and contracts cleanly when blurred and empty.
 */
export function MorphSearchInput({
  value,
  onChange,
  placeholder,
  compactPlaceholder,
  ariaLabel,
  clearLabel = "Clear search",
  className,
}: MorphSearchInputProps) {
  const motionAllowed = useMotionAllowed();
  const inputRef = useRef<HTMLInputElement>(null);
  const [focused, setFocused] = useState(false);

  const expanded = focused || value.length > 0;

  return (
    <motion.div
      layout={motionAllowed ? "size" : undefined}
      transition={motionAllowed ? SPRING_MORPH : INSTANT_TRANSITION}
      className={cn(
        "relative flex min-h-10 items-center rounded-full border transition-colors",
        expanded
          ? "w-full border-[var(--accent-border)] bg-[var(--bg-surface)] shadow-[0_0_0_3px_var(--accent-soft)] sm:w-[290px]"
          : "w-full border-[var(--border-default)] bg-[var(--glass-input-bg)] hover:border-[var(--border-strong)] sm:w-[196px]",
        className
      )}
    >
      <Search
        className={cn(
          "pointer-events-none absolute left-3.5 h-4 w-4 transition-colors",
          expanded ? "text-[var(--accent-text)]" : "text-[var(--text-muted)]"
        )}
        aria-hidden="true"
      />

      <input
        ref={inputRef}
        type="search"
        value={value}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Escape") {
            if (value) {
              onChange("");
            } else {
              inputRef.current?.blur();
            }
          }
        }}
        placeholder={expanded ? placeholder : compactPlaceholder ?? placeholder}
        aria-label={ariaLabel}
        className="h-10 w-full rounded-full bg-transparent pr-9 pl-9 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none [&::-webkit-search-cancel-button]:hidden"
      />

      <AnimatePresence>
        {value.length > 0 && (
          <motion.button
            key="morph-search-clear"
            type="button"
            initial={motionAllowed ? { opacity: 0, scale: 0.7 } : false}
            animate={{ opacity: 1, scale: 1 }}
            exit={motionAllowed ? { opacity: 0, scale: 0.7 } : undefined}
            transition={motionAllowed ? EXIT_FAST : INSTANT_TRANSITION}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => {
              onChange("");
              inputRef.current?.focus();
            }}
            aria-label={clearLabel}
            className="absolute right-2 flex h-6 w-6 items-center justify-center rounded-full bg-[var(--bg-subtle)] text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)] cursor-pointer"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </motion.button>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
