"use client";

import React from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils/format";
import { EXIT_FAST, INSTANT_TRANSITION, SPRING_MORPH, useMotionAllowed } from "@/lib/motion/presets";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "destructive" | "subtle";
export type ButtonSize = "sm" | "md" | "lg";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  loadingLabel?: string;
  success?: boolean;
  successLabel?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    "bg-[var(--accent-fill)] text-white hover:bg-[var(--accent-fill-hover)] shadow-[0_1px_2px_rgba(0,0,0,0.2),0_4px_12px_-4px_rgba(37,99,235,0.45)]",
  secondary:
    "bg-[var(--bg-surface)] text-[var(--text-primary)] border border-[var(--border-default)] hover:bg-[var(--bg-elevated)] hover:border-[var(--border-strong)] shadow-[0_1px_2px_rgba(0,0,0,0.06)]",
  subtle:
    "bg-[var(--bg-subtle)] text-[var(--text-primary)] border border-[var(--border-subtle)] hover:border-[var(--border-default)]",
  ghost:
    "bg-transparent text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]",
  destructive:
    "bg-[var(--destructive-fill)] text-white hover:bg-[var(--destructive-fill-hover)] shadow-[0_1px_2px_rgba(0,0,0,0.2)]",
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: "min-h-9 px-3 text-xs gap-1.5 rounded-[9px]",
  md: "min-h-11 sm:min-h-10 px-4 text-sm gap-2 rounded-[10px]",
  lg: "min-h-11 px-5 text-sm gap-2 rounded-[11px]",
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    className,
    variant = "primary",
    size = "md",
    loading = false,
    loadingLabel,
    success = false,
    successLabel,
    leftIcon,
    rightIcon,
    disabled,
    children,
    type = "button",
    ...props
  },
  ref
) {
  const motionAllowed = useMotionAllowed();
  const stateKey = loading ? "loading" : success ? "success" : "idle";

  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled || loading}
      className={cn(
        "relative inline-flex items-center justify-center font-medium transition-[background-color,border-color,color,transform,box-shadow] duration-150 select-none cursor-pointer",
        "active:scale-[0.985] disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100",
        VARIANT_CLASSES[variant],
        SIZE_CLASSES[size],
        className
      )}
      {...props}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={stateKey}
          layout={motionAllowed ? "position" : undefined}
          initial={motionAllowed ? { opacity: 0, y: 3 } : false}
          animate={{ opacity: 1, y: 0 }}
          exit={motionAllowed ? { opacity: 0, y: -3 } : undefined}
          transition={motionAllowed ? (stateKey === "idle" ? EXIT_FAST : SPRING_MORPH) : INSTANT_TRANSITION}
          className="inline-flex items-center justify-center gap-2"
        >
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 shrink-0 animate-spin" aria-hidden="true" />
              <span>{loadingLabel ?? children}</span>
            </>
          ) : success ? (
            <>
              <Check className="h-4 w-4 shrink-0" strokeWidth={2.5} aria-hidden="true" />
              <span>{successLabel ?? children}</span>
            </>
          ) : (
            <>
              {leftIcon && <span className="flex shrink-0 items-center">{leftIcon}</span>}
              <span>{children}</span>
              {rightIcon && <span className="flex shrink-0 items-center">{rightIcon}</span>}
            </>
          )}
        </motion.span>
      </AnimatePresence>
    </button>
  );
});
