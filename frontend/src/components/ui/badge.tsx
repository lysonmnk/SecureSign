import React from "react";
import {
  AlertTriangle,
  Ban,
  CheckCircle2,
  CircleDashed,
  KeyRound,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import { cn } from "@/lib/utils/format";

export type BadgeTone = "neutral" | "accent" | "valid" | "invalid" | "warning";

const TONE_CLASSES: Record<BadgeTone, string> = {
  neutral:
    "bg-[var(--bg-subtle)] text-[var(--text-secondary)] border-[var(--border-subtle)]",
  accent:
    "bg-[var(--accent-soft)] text-[var(--accent-text)] border-[var(--accent-border)]",
  valid:
    "bg-[var(--status-valid-bg)] text-[var(--status-valid)] border-[var(--status-valid-border)]",
  invalid:
    "bg-[var(--status-invalid-bg)] text-[var(--status-invalid)] border-[var(--status-invalid-border)]",
  warning:
    "bg-[var(--status-indeterminate-bg)] text-[var(--status-indeterminate)] border-[var(--status-indeterminate-border)]",
};

export function MetaBadge({
  tone = "neutral",
  icon,
  mono = false,
  className,
  children,
}: {
  tone?: BadgeTone;
  icon?: React.ReactNode;
  mono?: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium leading-none",
        mono && "font-mono",
        TONE_CLASSES[tone],
        className
      )}
    >
      {icon}
      <span>{children}</span>
    </span>
  );
}

export type CryptoStatusKind =
  | "VALID"
  | "INVALID"
  | "INDETERMINATE"
  | "ACTIVE"
  | "REVOKED"
  | "UNREGISTERED"
  | "LOCAL";

const STATUS_META: Record<
  CryptoStatusKind,
  { tone: BadgeTone; icon: React.ComponentType<{ className?: string }> }
> = {
  VALID: { tone: "valid", icon: CheckCircle2 },
  ACTIVE: { tone: "accent", icon: ShieldCheck },
  LOCAL: { tone: "valid", icon: KeyRound },
  INVALID: { tone: "invalid", icon: ShieldAlert },
  REVOKED: { tone: "invalid", icon: Ban },
  INDETERMINATE: { tone: "warning", icon: AlertTriangle },
  UNREGISTERED: { tone: "neutral", icon: CircleDashed },
};

/**
 * Accessible Cryptographic Status Badge: always pairs Icon + Text + Semantic Color.
 */
export function StatusBadge({
  status,
  label,
  className,
}: {
  status: CryptoStatusKind;
  label?: string;
  className?: string;
}) {
  const meta = STATUS_META[status];
  const Icon = meta.icon;
  return (
    <MetaBadge
      tone={meta.tone}
      icon={<Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
      className={className}
    >
      {label ?? status}
    </MetaBadge>
  );
}
