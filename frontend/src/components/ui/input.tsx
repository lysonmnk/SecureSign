"use client";

import React from "react";
import { AnimatePresence, motion } from "motion/react";
import { cn } from "@/lib/utils/format";
import { APPLE_EASE, EXIT_FAST, INSTANT_TRANSITION, useMotionAllowed } from "@/lib/motion/presets";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  hint?: string;
  error?: string;
  rightSlot?: React.ReactNode;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(function Input(
  { label, hint, error, rightSlot, className, id, ...props },
  ref
) {
  const reactId = React.useId();
  const inputId = id ?? reactId;
  const motionAllowed = useMotionAllowed();

  return (
    <div className="w-full space-y-1.5">
      {label && (
        <label
          htmlFor={inputId}
          className="block text-xs font-medium text-[var(--text-secondary)]"
        >
          {label}
        </label>
      )}
      <div className="relative">
        <input
          ref={ref}
          id={inputId}
          aria-invalid={error ? true : undefined}
          className={cn(
            "min-h-11 sm:min-h-10 w-full rounded-[10px] border bg-[var(--glass-input-bg)] px-3.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] transition-colors",
            error
              ? "border-[var(--status-invalid)]"
              : "border-[var(--border-default)] hover:border-[var(--border-strong)] focus:border-[var(--accent-ring)]",
            rightSlot && "pr-11",
            className
          )}
          {...props}
        />
        {rightSlot && (
          <div className="absolute inset-y-0 right-1 flex items-center">{rightSlot}</div>
        )}
      </div>
      <AnimatePresence initial={false}>
        {error ? (
          <motion.p
            key="error"
            role="alert"
            initial={motionAllowed ? { opacity: 0, height: 0, y: -2 } : false}
            animate={{ opacity: 1, height: "auto", y: 0 }}
            exit={motionAllowed ? { opacity: 0, height: 0 } : undefined}
            transition={motionAllowed ? { duration: 0.18, ease: APPLE_EASE } : INSTANT_TRANSITION}
            className="overflow-hidden text-xs font-medium text-[var(--status-invalid)]"
          >
            {error}
          </motion.p>
        ) : hint ? (
          <motion.p
            key="hint"
            initial={false}
            animate={{ opacity: 1 }}
            exit={motionAllowed ? { opacity: 0 } : undefined}
            transition={motionAllowed ? EXIT_FAST : INSTANT_TRANSITION}
            className="text-xs leading-relaxed text-[var(--text-muted)]"
          >
            {hint}
          </motion.p>
        ) : null}
      </AnimatePresence>
    </div>
  );
});

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  hint?: string;
  error?: string;
}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  { label, hint, error, className, id, ...props },
  ref
) {
  const reactId = React.useId();
  const inputId = id ?? reactId;

  return (
    <div className="w-full space-y-1.5">
      {label && (
        <label
          htmlFor={inputId}
          className="block text-xs font-medium text-[var(--text-secondary)]"
        >
          {label}
        </label>
      )}
      <textarea
        ref={ref}
        id={inputId}
        aria-invalid={error ? true : undefined}
        className={cn(
          "w-full rounded-[10px] border bg-[var(--glass-input-bg)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] transition-colors",
          error
            ? "border-[var(--status-invalid)]"
            : "border-[var(--border-default)] hover:border-[var(--border-strong)] focus:border-[var(--accent-ring)]",
          className
        )}
        {...props}
      />
      {error ? (
        <p role="alert" className="text-xs font-medium text-[var(--status-invalid)]">
          {error}
        </p>
      ) : (
        hint && <p className="text-xs leading-relaxed text-[var(--text-muted)]">{hint}</p>
      )}
    </div>
  );
});
