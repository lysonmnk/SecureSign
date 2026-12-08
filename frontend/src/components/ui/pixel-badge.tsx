"use client";

import React from "react";
import {
  AlertTriangle,
  CheckCircle2,
  KeyRound,
  Loader2,
  ShieldAlert,
  ShieldCheck,
  ShieldX,
  XCircle,
} from "lucide-react";
import { useApp } from "@/components/providers/app-provider";
import { cn } from "@/lib/utils/format";

export type PixelBadgeTone =
  | "blue"
  | "cyan"
  | "lime"
  | "purple"
  | "pink"
  | "gold"
  | "orange"
  | "neutral";

const toneStyles: Record<PixelBadgeTone, string> = {
  blue: "bg-[#428FFF]/15 text-[var(--accent-blue)] border-[#428FFF]/45",
  cyan: "bg-[#45DDF5]/15 text-[var(--accent-cyan)] border-[#45DDF5]/45",
  lime: "bg-[#C9F34A]/18 text-[var(--accent-lime)] border-[#C9F34A]/50",
  purple: "bg-[#9C6AFF]/15 text-[var(--accent-violet)] border-[#9C6AFF]/45",
  pink: "bg-[#FF69AA]/15 text-[var(--accent-pink)] border-[#FF69AA]/45",
  gold: "bg-[#FFD15A]/18 text-[var(--accent-gold)] border-[#FFD15A]/50",
  orange: "bg-[#FFB547]/18 text-[var(--accent-gold)] border-[#FFB547]/50",
  neutral: "bg-[var(--bg-elevated)]/65 text-[var(--text-secondary)] border-[var(--glass-border)]",
};

export function PixelBadge({
  tone = "cyan",
  pixel = false,
  className,
  children,
}: {
  tone?: PixelBadgeTone;
  pixel?: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 font-semibold uppercase backdrop-blur-sm",
        pixel ? "font-pixel-label text-[9px]" : "font-mono text-[11px] tracking-wider",
        toneStyles[tone],
        className
      )}
    >
      {children}
    </span>
  );
}

export type SecurityStatusKind =
  | "VALID"
  | "INVALID"
  | "INDETERMINATE"
  | "ACTIVE"
  | "REVOKED"
  | "UNREGISTERED"
  | "PROCESSING"
  | "SUCCESS";

export function PixelStatus({
  status,
  size = "sm",
  className,
}: {
  status: SecurityStatusKind;
  size?: "sm" | "md";
  className?: string;
}) {
  const { t } = useApp();

  const statusMap: Record<
    SecurityStatusKind,
    { label: string; color: string; bg: string; icon: React.ReactNode }
  > = {
    VALID: {
      label: t.status.VALID,
      color: "var(--status-valid)",
      bg: "var(--status-valid-bg)",
      icon: <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />,
    },
    SUCCESS: {
      label: t.status.SUCCESS,
      color: "var(--status-valid)",
      bg: "var(--status-valid-bg)",
      icon: <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />,
    },
    INVALID: {
      label: t.status.INVALID,
      color: "var(--status-invalid)",
      bg: "var(--status-invalid-bg)",
      icon: <ShieldX className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />,
    },
    INDETERMINATE: {
      label: t.status.INDETERMINATE,
      color: "var(--status-indeterminate)",
      bg: "var(--status-indeterminate-bg)",
      icon: <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />,
    },
    ACTIVE: {
      label: t.status.ACTIVE,
      color: "var(--status-active)",
      bg: "var(--status-active-bg)",
      icon: <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />,
    },
    REVOKED: {
      label: t.status.REVOKED,
      color: "var(--status-revoked)",
      bg: "var(--status-revoked-bg)",
      icon: <XCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />,
    },
    UNREGISTERED: {
      label: t.status.UNREGISTERED,
      color: "var(--status-indeterminate)",
      bg: "var(--status-indeterminate-bg)",
      icon: <ShieldAlert className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />,
    },
    PROCESSING: {
      label: t.status.PROCESSING,
      color: "var(--accent-blue)",
      bg: "rgba(66, 143, 255, 0.14)",
      icon: <Loader2 className="h-3.5 w-3.5 shrink-0 animate-pixel-spin" aria-hidden="true" />,
    },
  };

  const cfg = statusMap[status] ?? {
    label: status,
    color: "var(--text-secondary)",
    bg: "var(--bg-elevated)",
    icon: <KeyRound className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />,
  };

  return (
    <span
      style={{
        color: cfg.color,
        backgroundColor: cfg.bg,
        borderColor: cfg.color,
      }}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-lg border font-mono font-semibold uppercase tracking-wider backdrop-blur-sm",
        size === "md" ? "px-3 py-1.5 text-xs" : "px-2.5 py-0.5 text-[11px]",
        className
      )}
    >
      {cfg.icon}
      <span>{cfg.label}</span>
    </span>
  );
}

export function GlassStatusCard({
  label,
  status,
  description,
  className,
}: {
  label: string;
  status: SecurityStatusKind;
  description?: string;
  className?: string;
}) {
  return (
    <div className={cn("glass-surface-subtle rounded-xl p-3.5", className)}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-semibold text-[var(--text-secondary)]">{label}</span>
        <PixelStatus status={status} />
      </div>
      {description && (
        <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-muted)]">{description}</p>
      )}
    </div>
  );
}

export function GlassTooltip({
  content,
  children,
}: {
  content: string;
  children: React.ReactNode;
}) {
  return (
    <span className="group relative inline-flex items-center">
      {children}
      <span
        role="tooltip"
        className="glass-surface-elevated pointer-events-none absolute bottom-full left-1/2 z-30 mb-2 w-56 -translate-x-1/2 rounded-xl px-3 py-2 text-[11px] leading-relaxed text-[var(--text-primary)] opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-within:opacity-100"
      >
        {content}
      </span>
    </span>
  );
}
