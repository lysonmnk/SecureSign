import React from "react";
import { cn } from "@/lib/utils/format";

export interface ArcadeInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  hint?: string;
  error?: string;
  mono?: boolean;
}

export const GlassInput = React.forwardRef<HTMLInputElement, ArcadeInputProps>(
  function GlassInput({ label, hint, error, mono, id, className, ...props }, ref) {
    return (
      <div className="w-full space-y-1.5">
        {label && (
          <label
            htmlFor={id}
            className="block font-display-heading text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]"
          >
            {label}
          </label>
        )}
        <div className="relative">
          <input
            ref={ref}
            id={id}
            aria-invalid={error ? true : undefined}
            style={{ background: "var(--glass-input-bg)" }}
            className={cn(
              "w-full rounded-xl border px-3.5 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] backdrop-blur-md",
              "transition-colors focus:border-[var(--accent-cyan)] focus:outline-none",
              error
                ? "border-[var(--status-invalid)]"
                : "border-[var(--glass-border)] hover:border-[var(--glass-border-strong)]",
              mono && "font-mono text-xs",
              className
            )}
            {...props}
          />
          <span
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute top-1.5 left-1.5 h-1.5 w-1.5 rounded-[1px]",
              error ? "bg-[var(--status-invalid)]" : "bg-[var(--accent-cyan)] opacity-70"
            )}
          />
        </div>
        {error ? (
          <p role="alert" className="text-xs font-medium text-[var(--status-invalid)]">
            {error}
          </p>
        ) : hint ? (
          <p className="text-xs text-[var(--text-muted)]">{hint}</p>
        ) : null}
      </div>
    );
  }
);

export const ArcadeInput = GlassInput;

export interface GlassDropdownProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
}

export function GlassDropdown({ label, id, className, children, ...props }: GlassDropdownProps) {
  return (
    <div className="inline-flex flex-col gap-1">
      {label && (
        <label
          htmlFor={id}
          className="font-display-heading text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]"
        >
          {label}
        </label>
      )}
      <select
        id={id}
        style={{ background: "var(--glass-input-bg)" }}
        className={cn(
          "h-9 rounded-xl border border-[var(--glass-border)] px-3 font-mono text-xs text-[var(--text-primary)] backdrop-blur-md focus:border-[var(--accent-cyan)] focus:outline-none cursor-pointer",
          className
        )}
        {...props}
      >
        {children}
      </select>
    </div>
  );
}
