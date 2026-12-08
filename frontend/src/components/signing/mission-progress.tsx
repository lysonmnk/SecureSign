import React from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils/format";

export interface MissionStep {
  code: string;
  label: string;
}

export function MissionProgress({
  steps,
  currentStep,
}: {
  steps: readonly MissionStep[];
  currentStep: number;
}) {
  return (
    <ol
      aria-label="Mission workflow progress"
      className="grid grid-cols-2 gap-2.5 sm:grid-cols-5"
    >
      {steps.map((step, idx) => {
        const done = idx < currentStep;
        const active = idx === currentStep;
        return (
          <li
            key={step.code}
            aria-current={active ? "step" : undefined}
            className={cn(
              "relative flex items-center gap-2.5 rounded-xl border px-3 py-2.5 backdrop-blur-md transition-all",
              done
                ? "border-[var(--status-valid)]/70 bg-[var(--status-valid-bg)] text-[var(--status-valid)]"
                : active
                  ? "glass-surface-elevated border-[var(--accent-lime)] text-[var(--text-primary)]"
                  : "glass-surface-subtle text-[var(--text-muted)]"
            )}
          >
            <span
              className={cn(
                "flex h-6 w-6 shrink-0 items-center justify-center rounded-lg font-mono text-xs font-bold",
                done
                  ? "bg-[var(--status-valid)] text-[#070B18]"
                  : active
                    ? "bg-[#C9F34A] text-[#070B18]"
                    : "bg-[var(--bg-secondary)]/70 text-[var(--text-muted)]"
              )}
            >
              {done ? <Check className="h-3.5 w-3.5 stroke-[3]" /> : step.code}
            </span>
            <span className="min-w-0 truncate font-display-heading text-xs font-bold uppercase tracking-wide">
              {step.label}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
