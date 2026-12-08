"use client";

import React from "react";
import { Loader2 } from "lucide-react";
import { arcadeSound, type ArcadeSoundEffect } from "@/lib/audio/arcade-sound";
import { cn } from "@/lib/utils/format";

export type ArcadeButtonVariant =
  | "primary"
  | "lime"
  | "cyan"
  | "purple"
  | "gold"
  | "danger"
  | "secondary"
  | "ghost";

export type ArcadeButtonSize = "sm" | "md" | "lg";

export interface ArcadeButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ArcadeButtonVariant;
  size?: ArcadeButtonSize;
  loading?: boolean;
  pixelText?: boolean;
  soundEffect?: ArcadeSoundEffect | "none";
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

const variantStyles: Record<ArcadeButtonVariant, string> = {
  primary:
    "bg-[#428FFF] text-[#F5F7FF] border border-[#7DB5FF]/80 shadow-[0_6px_18px_rgba(66,143,255,0.34),0_3px_0_#1D54B5] hover:bg-[#539BFF]",
  lime:
    "bg-[#C9F34A] text-[#070B18] border border-[#E5FF94] shadow-[0_6px_18px_rgba(201,243,74,0.28),0_3px_0_#6C8E14] hover:bg-[#D5FA64]",
  cyan:
    "bg-[#45DDF5] text-[#070B18] border border-[#9CF0FC] shadow-[0_6px_18px_rgba(69,221,245,0.3),0_3px_0_#167D96] hover:bg-[#64E5F9]",
  purple:
    "bg-[#9C6AFF] text-[#F5F7FF] border border-[#C6A6FF]/85 shadow-[0_6px_18px_rgba(156,106,255,0.34),0_3px_0_#592CA8] hover:bg-[#AC80FF]",
  gold:
    "bg-[#FFD15A] text-[#070B18] border border-[#FFE9A6] shadow-[0_6px_18px_rgba(255,209,90,0.3),0_3px_0_#A6720A] hover:bg-[#FFDC7D]",
  danger:
    "bg-[#FF5C6C] text-[#F5F7FF] border border-[#FF99A3]/85 shadow-[0_6px_18px_rgba(255,92,108,0.32),0_3px_0_#9E1D2A] hover:bg-[#FF7180]",
  secondary:
    "glass-surface-subtle text-[var(--text-primary)] border border-[var(--glass-border)] hover:border-[var(--accent-cyan)] hover:bg-[var(--bg-elevated)]/70",
  ghost:
    "bg-transparent text-[var(--text-secondary)] border border-transparent hover:bg-[var(--bg-elevated)]/60 hover:text-[var(--text-primary)]",
};

const sizeStyles: Record<ArcadeButtonSize, string> = {
  sm: "h-9 px-3.5 text-xs gap-1.5",
  md: "h-11 px-5 text-sm gap-2",
  lg: "h-12 px-6 text-sm gap-2.5",
};

export const GlassButton = React.forwardRef<HTMLButtonElement, ArcadeButtonProps>(
  function GlassButton(
    {
      className,
      variant = "primary",
      size = "md",
      loading = false,
      pixelText = false,
      soundEffect = "click",
      leftIcon,
      rightIcon,
      disabled,
      children,
      type = "button",
      onClick,
      ...props
    },
    ref
  ) {
    return (
      <button
        ref={ref}
        type={type}
        disabled={disabled || loading}
        onClick={(e) => {
          if (soundEffect !== "none") {
            arcadeSound.play(soundEffect);
          }
          onClick?.(e);
        }}
        className={cn(
          "arcade-btn-depth relative inline-flex items-center justify-center rounded-xl font-semibold select-none cursor-pointer",
          "disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none",
          pixelText
            ? "font-pixel-label text-[11px] uppercase tracking-wider"
            : "font-display-heading tracking-wide",
          variantStyles[variant],
          sizeStyles[size],
          className
        )}
        {...props}
      >
        {loading ? (
          <Loader2 className="h-4 w-4 animate-pixel-spin shrink-0" aria-hidden="true" />
        ) : (
          leftIcon && <span className="shrink-0 flex items-center">{leftIcon}</span>
        )}
        <span>{children}</span>
        {!loading && rightIcon && <span className="shrink-0 flex items-center">{rightIcon}</span>}
      </button>
    );
  }
);

export const ArcadeButton = GlassButton;
