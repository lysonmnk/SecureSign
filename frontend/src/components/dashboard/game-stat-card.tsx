import React from "react";
import { GlassCard, type ArcadeAccent } from "@/components/ui/arcade-card";
import { cn } from "@/lib/utils/format";

const meterFill: Record<ArcadeAccent, string> = {
  blue: "bg-[#428FFF]",
  cyan: "bg-[#45DDF5]",
  lime: "bg-[#C9F34A]",
  purple: "bg-[#9C6AFF]",
  gold: "bg-[#FFD15A]",
  pink: "bg-[#FF69AA]",
  neutral: "bg-[var(--text-muted)]",
};

export function GameStatCard({
  label,
  value,
  sublabel,
  icon,
  accent = "cyan",
  loading = false,
}: {
  label: string;
  value: number | string;
  sublabel: string;
  icon: React.ReactNode;
  accent?: ArcadeAccent;
  loading?: boolean;
}) {
  return (
    <GlassCard accent={accent} interactive className="p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
            {label}
          </p>
          <p className="tabular-hud mt-2 font-display-heading text-3xl font-extrabold text-[var(--text-primary)]">
            {loading ? "—" : value}
          </p>
        </div>
        <div className="glass-surface-subtle flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-[var(--accent-cyan)]">
          {icon}
        </div>
      </div>

      <p className="mt-2.5 text-xs text-[var(--text-muted)]">{sublabel}</p>

      <div aria-hidden="true" className="mt-4 flex gap-1">
        {Array.from({ length: 8 }).map((_, i) => (
          <span
            key={i}
            className={cn(
              "h-1.5 flex-1 rounded-xs",
              i < 5 ? meterFill[accent] : "bg-[var(--glass-border)] opacity-60"
            )}
          />
        ))}
      </div>
    </GlassCard>
  );
}
