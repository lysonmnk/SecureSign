import React from "react";
import { cn } from "@/lib/utils/format";

/**
 * Layer 1 — Solid Content Card (zero Clear Glass, zero pixel corners).
 * Specular rim adds subtle Apple Pro hardware edge light on elevated panels.
 */
export function SurfaceCard({
  elevated = false,
  specular = false,
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement> & {
  elevated?: boolean;
  specular?: boolean;
}) {
  return (
    <div
      className={cn(
        "rounded-[14px]",
        elevated ? "surface-elevated" : "surface-card",
        specular && "specular-rim",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

/**
 * Structured Section Panel with clean hairline header divider.
 */
export function SectionPanel({
  title,
  description,
  headerRight,
  specular = false,
  className,
  bodyClassName,
  children,
}: {
  title?: string;
  description?: string;
  headerRight?: React.ReactNode;
  specular?: boolean;
  className?: string;
  bodyClassName?: string;
  children: React.ReactNode;
}) {
  return (
    <SurfaceCard specular={specular} className={cn("overflow-hidden", className)}>
      {(title || headerRight) && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] px-5 py-4">
          <div className="min-w-0">
            {title && (
              <h2 className="text-[15px] font-semibold tracking-[-0.01em] text-[var(--text-primary)]">
                {title}
              </h2>
            )}
            {description && (
              <p className="mt-0.5 text-xs leading-relaxed text-[var(--text-muted)]">
                {description}
              </p>
            )}
          </div>
          {headerRight && <div className="shrink-0">{headerRight}</div>}
        </div>
      )}
      <div className={cn("p-5", bodyClassName)}>{children}</div>
    </SurfaceCard>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "animate-pulse rounded-[8px] bg-[var(--bg-subtle)]",
        className
      )}
    />
  );
}

export function EmptyState({
  icon,
  title,
  description,
  action,
  className,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-[14px] border border-dashed border-[var(--border-default)] bg-[var(--bg-recessed)] px-6 py-10 text-center",
        className
      )}
    >
      <div className="flex h-11 w-11 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-muted)]">
        {icon}
      </div>
      <h3 className="mt-3.5 text-sm font-semibold text-[var(--text-primary)]">{title}</h3>
      <p className="mt-1 max-w-sm text-xs leading-relaxed text-[var(--text-muted)]">
        {description}
      </p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
