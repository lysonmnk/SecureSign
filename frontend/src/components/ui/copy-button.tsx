"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check, Copy } from "lucide-react";
import { cn } from "@/lib/utils/format";
import { EXIT_FAST, INSTANT_TRANSITION, useMotionAllowed } from "@/lib/motion/presets";

/**
 * Tactile Morph Copy Button (Copy <-> Check) with accessible live feedback.
 */
export function CopyButton({
  value,
  label,
  copiedLabel = "Copied",
  size = "sm",
  className,
}: {
  value: string;
  label?: string;
  copiedLabel?: string;
  size?: "sm" | "icon";
  className?: string;
}) {
  const [copied, setCopied] = useState(false);
  const motionAllowed = useMotionAllowed();

  const handleCopy = async () => {
    if (!value) return;
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // Clipboard unavailable
    }
  };

  return (
    <button
      type="button"
      onClick={() => void handleCopy()}
      aria-label={copied ? copiedLabel : label ?? "Copy value"}
      className={cn(
        "inline-flex items-center justify-center gap-1.5 rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-xs font-medium transition-colors cursor-pointer",
        "hover:border-[var(--border-default)] hover:text-[var(--text-primary)]",
        copied ? "border-[var(--status-valid-border)] text-[var(--status-valid)]" : "text-[var(--text-secondary)]",
        size === "icon" ? "min-h-9 min-w-9 sm:min-h-8 sm:min-w-8 p-1.5" : "min-h-9 sm:min-h-8 px-2.5 py-1",
        className
      )}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={copied ? "copied" : "copy"}
          initial={motionAllowed ? { opacity: 0, scale: 0.78 } : false}
          animate={{ opacity: 1, scale: 1 }}
          exit={motionAllowed ? { opacity: 0, scale: 0.78 } : undefined}
          transition={motionAllowed ? EXIT_FAST : INSTANT_TRANSITION}
          className="inline-flex items-center gap-1.5"
        >
          {copied ? (
            <Check className="h-3.5 w-3.5 shrink-0" strokeWidth={2.5} aria-hidden="true" />
          ) : (
            <Copy className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          )}
          {size !== "icon" && <span>{copied ? copiedLabel : label ?? "Copy"}</span>}
        </motion.span>
      </AnimatePresence>
    </button>
  );
}
