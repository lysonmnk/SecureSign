"use client";

import React from "react";
import { Languages, Moon, Sun, Volume2, VolumeX } from "lucide-react";
import { useApp } from "@/components/providers/app-provider";
import { cn } from "@/lib/utils/format";

export function ControlsBar({ compact = false, className }: { compact?: boolean; className?: string }) {
  const { locale, setLocale, resolvedTheme, toggleTheme, soundSettings, toggleSound, t } = useApp();

  return (
    <div className={cn("inline-flex items-center gap-1.5", className)}>
      {/* ID / EN Language Switcher */}
      <div
        role="group"
        aria-label={t.common.switchLanguage}
        className="glass-surface-subtle inline-flex items-center rounded-lg p-0.5"
      >
        <span className="hidden px-1.5 text-[var(--text-muted)] sm:inline-flex" aria-hidden="true">
          <Languages className="h-3.5 w-3.5" />
        </span>
        <button
          type="button"
          onClick={() => setLocale("id")}
          aria-pressed={locale === "id"}
          className={cn(
            "rounded-md px-2 py-1 font-mono text-[11px] font-bold transition-colors cursor-pointer",
            locale === "id"
              ? "bg-[var(--accent-cyan)] text-[#070B18]"
              : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          )}
        >
          ID
        </button>
        <button
          type="button"
          onClick={() => setLocale("en")}
          aria-pressed={locale === "en"}
          className={cn(
            "rounded-md px-2 py-1 font-mono text-[11px] font-bold transition-colors cursor-pointer",
            locale === "en"
              ? "bg-[var(--accent-cyan)] text-[#070B18]"
              : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          )}
        >
          EN
        </button>
      </div>

      {/* Sound ON/OFF Toggle */}
      <button
        type="button"
        onClick={toggleSound}
        aria-pressed={soundSettings.enabled}
        aria-label={t.common.toggleSound}
        title={soundSettings.enabled ? t.common.soundOn : t.common.soundOff}
        className={cn(
          "glass-surface-subtle inline-flex h-8 w-8 items-center justify-center rounded-lg transition-colors hover:border-[var(--accent-cyan)] cursor-pointer",
          soundSettings.enabled ? "text-[var(--accent-lime)]" : "text-[var(--text-muted)]"
        )}
      >
        {soundSettings.enabled ? (
          <Volume2 className="h-4 w-4" aria-hidden="true" />
        ) : (
          <VolumeX className="h-4 w-4" aria-hidden="true" />
        )}
      </button>

      {/* Dark / Light Theme Toggle */}
      <button
        type="button"
        onClick={toggleTheme}
        aria-label={resolvedTheme === "dark" ? t.common.switchToLight : t.common.switchToDark}
        title={resolvedTheme === "dark" ? t.common.switchToLight : t.common.switchToDark}
        className={cn(
          "glass-surface-subtle inline-flex items-center justify-center gap-1.5 rounded-lg text-xs font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--accent-cyan)] cursor-pointer",
          compact ? "h-8 w-8" : "h-8 px-2.5"
        )}
      >
        {resolvedTheme === "dark" ? (
          <>
            <Sun className="h-4 w-4 text-[#FFD15A]" aria-hidden="true" />
            {!compact && (
              <span className="hidden xl:inline font-mono text-[11px]">{t.common.daylightLabel}</span>
            )}
          </>
        ) : (
          <>
            <Moon className="h-4 w-4 text-[#1D4ED8]" aria-hidden="true" />
            {!compact && (
              <span className="hidden xl:inline font-mono text-[11px]">{t.common.nightLabel}</span>
            )}
          </>
        )}
      </button>
    </div>
  );
}
