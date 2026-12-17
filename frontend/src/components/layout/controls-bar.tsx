"use client";

import React from "react";
import { Moon, Sun } from "lucide-react";
import { useApp } from "@/components/providers/app-provider";
import { SegmentedControl } from "@/components/motion/segmented-control";
import { cn } from "@/lib/utils/format";

export function ControlsBar({
  compact = false,
  layoutPrefix = "global",
  className,
}: {
  compact?: boolean;
  layoutPrefix?: string;
  className?: string;
}) {
  const { locale, setLocale, resolvedTheme, toggleTheme, t } = useApp();

  return (
    <div className={cn("inline-flex items-center gap-2", className)}>
      <SegmentedControl
        layoutId={`${layoutPrefix}-locale-thumb`}
        ariaLabel={t.common.switchLanguage}
        size="sm"
        value={locale}
        onChange={setLocale}
        options={[
          { value: "id", label: "ID" },
          { value: "en", label: "EN" },
        ]}
      />

      <button
        type="button"
        onClick={toggleTheme}
        aria-label={resolvedTheme === "dark" ? t.common.switchToLight : t.common.switchToDark}
        title={resolvedTheme === "dark" ? t.common.switchToLight : t.common.switchToDark}
        className={cn(
          "inline-flex items-center justify-center gap-1.5 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs font-medium text-[var(--text-secondary)] transition-colors hover:border-[var(--border-default)] hover:text-[var(--text-primary)] cursor-pointer",
          compact ? "h-11 w-11 sm:h-9 sm:w-9" : "h-11 sm:h-9 px-3"
        )}
      >
        {resolvedTheme === "dark" ? (
          <Sun className="h-4 w-4 text-[var(--text-primary)]" aria-hidden="true" />
        ) : (
          <Moon className="h-4 w-4 text-[var(--text-primary)]" aria-hidden="true" />
        )}
        {!compact && (
          <span className="hidden xl:inline">
            {resolvedTheme === "dark" ? t.common.daylightLabel : t.common.nightLabel}
          </span>
        )}
      </button>
    </div>
  );
}
