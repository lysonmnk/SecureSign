"use client";

import React, { useState } from "react";
import { Check, Copy } from "lucide-react";
import { useApp } from "@/components/providers/app-provider";
import { cn } from "@/lib/utils/format";

export function CryptoValueCard({
  label,
  value,
  sublabel,
  accentClass = "text-[var(--accent-cyan)]",
  className,
}: {
  label: string;
  value: string;
  sublabel?: string;
  accentClass?: string;
  className?: string;
}) {
  const { t, pushToast } = useApp();
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    if (!value) return;
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      pushToast({ tone: "info", title: t.common.copied, description: label });
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore
    }
  };

  return (
    <div
      className={cn(
        "glass-surface-subtle rounded-xl p-3.5 transition-colors hover:border-[var(--glass-border-strong)]",
        className
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0">
          <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
            {label}
          </span>
          {sublabel && (
            <span className="ml-2 font-mono text-[10px] text-[var(--text-muted)]">{sublabel}</span>
          )}
        </div>
        <button
          type="button"
          onClick={handleCopy}
          aria-label={`${t.common.copy} ${label}`}
          className="glass-surface-subtle inline-flex shrink-0 items-center gap-1 rounded-lg px-2.5 py-1 font-mono text-[10px] font-semibold uppercase text-[var(--text-secondary)] hover:border-[var(--accent-cyan)] hover:text-[var(--text-primary)] cursor-pointer"
        >
          {copied ? (
            <>
              <Check className="h-3 w-3 text-[var(--status-valid)]" aria-hidden="true" />
              <span className="text-[var(--status-valid)]">{t.common.copied}</span>
            </>
          ) : (
            <>
              <Copy className="h-3 w-3" aria-hidden="true" />
              <span>{t.common.copy}</span>
            </>
          )}
        </button>
      </div>
      <code
        className={cn(
          "mt-2 block max-h-28 overflow-x-auto overflow-y-auto break-all font-mono text-xs leading-relaxed",
          accentClass
        )}
      >
        {value || "—"}
      </code>
    </div>
  );
}
