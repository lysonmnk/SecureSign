"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { useApp } from "@/components/providers/app-provider";
import { VoxelBlockText } from "@/components/art/securesign-block-wordmark";
import { SecureSignModuleFolderGrid } from "@/components/dashboard/securesign-module-folder";

/**
 * RUANG MODUL (/modules) — Unified iOS Clear Liquid Glass Stage
 * Minimalist 3-part top bar (Title | Live Crypto Spec Strip | Back Pill)
 * and all 6 interactive crystal Folders unified inside one borderless Clear glossy stage.
 */
export default function ModulesPage() {
  const { t, playSound } = useApp();
  const copy = t.platform.modulesPage;

  return (
    <div className="mx-auto max-w-[1200px] pt-2 pb-6">
      <section
        aria-label={copy.title}
        className="ss-modules-glossy-stage px-5 py-7 sm:px-9 sm:py-9"
      >
        {/* Borderless, ultra-clear iOS Liquid Glass backdrop */}
        <div aria-hidden="true" className="ss-modules-glossy-backdrop" />

        {/* Content inside the unified Clear glossy stage: Minimalist Header + 6 Folders */}
        <div className="relative z-10">
          <div className="flex flex-wrap items-center justify-between gap-4">
            {/* Left: Clean Block Title + One-Line Technical Descriptor */}
            <div className="min-w-0">
              <VoxelBlockText
                text={copy.title}
                as="h1"
                size="page"
                tone="crystal"
                align="left"
                maxCharsPerLine={22}
              />
              <p className="mt-1.5 font-mono text-[11px] font-semibold tracking-wide text-[var(--text-secondary)]">
                {copy.badge} · {t.common.localReady}
              </p>
            </div>

            {/* Center: Minimalist Live Cryptographic Status Strip (fills header cleanly) */}
            <div className="glass-surface-subtle hidden items-center gap-3 rounded-full px-4 py-2 font-mono text-[10px] font-bold tracking-wider lg:inline-flex">
              <span className="inline-flex items-center gap-1.5 text-[var(--status-valid)]">
                <span className="h-1.5 w-1.5 rounded-full bg-[var(--status-valid)]" aria-hidden="true" />
                WEB CRYPTO
              </span>
              <span aria-hidden="true" className="opacity-30">·</span>
              <span className="text-[var(--accent-cyan)]">ECDSA P-256</span>
              <span aria-hidden="true" className="opacity-30">·</span>
              <span className="text-[var(--text-primary)]">SHA-256</span>
              <span aria-hidden="true" className="opacity-30">·</span>
              <span className="inline-flex items-center gap-1 text-[var(--accent-gold)]">
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                AES-256-GCM
              </span>
            </div>

            {/* Right: Minimalist Back Pill */}
            <Link
              href="/dashboard"
              onClick={() => playSound("navigate")}
              className="glass-surface-subtle inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold text-[var(--text-primary)] transition-transform hover:-translate-y-0.5"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{copy.backToDashboard}</span>
            </Link>
          </div>

          <SecureSignModuleFolderGrid />
        </div>
      </section>
    </div>
  );
}
