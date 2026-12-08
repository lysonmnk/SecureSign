import React from "react";
import { cn } from "@/lib/utils/format";

export type ArcadeAccent = "blue" | "cyan" | "purple" | "gold" | "lime" | "pink" | "neutral";

const accentGlow: Record<ArcadeAccent, string> = {
  blue: "hover:border-[#428FFF]/70",
  cyan: "hover:border-[#45DDF5]/70",
  purple: "hover:border-[#9C6AFF]/70",
  gold: "hover:border-[#FFD15A]/75",
  lime: "hover:border-[#C9F34A]/75",
  pink: "hover:border-[#FF69AA]/70",
  neutral: "hover:border-[var(--glass-border-strong)]",
};

const cornerColor: Record<ArcadeAccent, string> = {
  blue: "bg-[#428FFF]",
  cyan: "bg-[#45DDF5]",
  purple: "bg-[#9C6AFF]",
  gold: "bg-[#FFD15A]",
  lime: "bg-[#C9F34A]",
  pink: "bg-[#FF69AA]",
  neutral: "bg-[var(--accent-cyan)]",
};

export type GlassVariant = "crystal" | "frosted" | "clear" | "soft" | "elevated";

export interface ArcadeCardProps extends React.HTMLAttributes<HTMLDivElement> {
  accent?: ArcadeAccent;
  variant?: GlassVariant;
  elevated?: boolean;
  subtle?: boolean;
  interactive?: boolean;
  pixelCorners?: boolean;
}

const variantClass: Record<GlassVariant, string> = {
  crystal: "glass-crystal",
  frosted: "glass-surface",
  clear: "glass-clear",
  soft: "glass-surface-subtle",
  elevated: "glass-surface-elevated",
};

export function GlassCard({
  className,
  accent = "neutral",
  variant,
  elevated = false,
  subtle = false,
  interactive = false,
  pixelCorners = true,
  children,
  ...props
}: ArcadeCardProps) {
  const resolvedVariant: GlassVariant =
    variant ?? (elevated ? "elevated" : subtle ? "soft" : "frosted");

  return (
    <div
      className={cn(
        "relative rounded-2xl transition-all duration-200",
        variantClass[resolvedVariant],
        accentGlow[accent],
        interactive && "glass-interactive",
        className
      )}
      {...props}
    >
      {pixelCorners && (
        <>
          <span
            aria-hidden="true"
            className={cn("pointer-events-none absolute top-2 left-2 h-1.5 w-1.5 rounded-[1px] opacity-80", cornerColor[accent])}
          />
          <span
            aria-hidden="true"
            className={cn("pointer-events-none absolute top-2 right-2 h-1.5 w-1.5 rounded-[1px] opacity-80", cornerColor[accent])}
          />
          <span
            aria-hidden="true"
            className={cn("pointer-events-none absolute bottom-2 left-2 h-1.5 w-1.5 rounded-[1px] opacity-50", cornerColor[accent])}
          />
          <span
            aria-hidden="true"
            className={cn("pointer-events-none absolute bottom-2 right-2 h-1.5 w-1.5 rounded-[1px] opacity-50", cornerColor[accent])}
          />
        </>
      )}
      {children}
    </div>
  );
}

export const ArcadeCard = GlassCard;

export interface PixelPanelProps extends React.HTMLAttributes<HTMLDivElement> {
  title?: string;
  subtitle?: string;
  accent?: ArcadeAccent;
  headerRight?: React.ReactNode;
}

export function GlassPanel({
  title,
  subtitle,
  accent = "blue",
  headerRight,
  className,
  children,
  ...props
}: PixelPanelProps) {
  return (
    <GlassCard accent={accent} className={cn("overflow-hidden", className)} {...props}>
      {(title || headerRight) && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--glass-border)] bg-[var(--bg-secondary)]/45 px-5 py-4">
          <div className="min-w-0">
            {title && (
              <h2 className="font-display-heading text-base font-bold uppercase tracking-wider text-[var(--text-primary)]">
                {title}
              </h2>
            )}
            {subtitle && <p className="mt-0.5 text-xs text-[var(--text-secondary)]">{subtitle}</p>}
          </div>
          {headerRight && <div className="shrink-0">{headerRight}</div>}
        </div>
      )}
      <div className="p-5">{children}</div>
    </GlassCard>
  );
}

export const PixelPanel = GlassPanel;
