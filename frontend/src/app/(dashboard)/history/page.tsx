"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Search } from "lucide-react";
import type { AuditLog } from "@/types/api";
import { fetchAuditLogs } from "@/lib/api/signatures";
import { useApp } from "@/components/providers/app-provider";
import { QuestTimeline } from "@/components/history/quest-timeline";
import { VoxelBlockText } from "@/components/art/securesign-block-wordmark";
import { GlassButton } from "@/components/ui/arcade-button";
import { GlassCard, GlassPanel } from "@/components/ui/arcade-card";
import { PixelBadge } from "@/components/ui/pixel-badge";

const PAGE_SIZE = 15;

export default function HistoryPage() {
  const { user, authLoading, t } = useApp();

  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(0);
  const [actionFilter, setActionFilter] = useState("ALL");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const actionFilters = [
    { value: "ALL", label: t.history.filters.ALL },
    { value: "DOCUMENT_SIGNED", label: t.history.filters.DOCUMENT_SIGNED },
    { value: "SIGNATURE_VERIFIED", label: t.history.filters.SIGNATURE_VERIFIED },
    { value: "VERIFICATION_FAILED", label: t.history.filters.VERIFICATION_FAILED },
    { value: "PUBLIC_KEY_REGISTERED", label: t.history.filters.PUBLIC_KEY_REGISTERED },
    { value: "PUBLIC_KEY_REVOKED", label: t.history.filters.PUBLIC_KEY_REVOKED },
  ];

  const loadLogs = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetchAuditLogs({
        action: actionFilter,
        q: search.trim() || undefined,
        limit: PAGE_SIZE,
        offset: page * PAGE_SIZE,
      });
      setLogs(res.data ?? []);
      setTotal(res.meta?.total ?? 0);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load activity history.");
    } finally {
      setLoading(false);
    }
  }, [user, actionFilter, search, page]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const filter = new URLSearchParams(window.location.search).get("filter");
    const allowed = new Set([
      "ALL",
      "DOCUMENT_SIGNED",
      "SIGNATURE_VERIFIED",
      "VERIFICATION_FAILED",
      "PUBLIC_KEY_REGISTERED",
      "PUBLIC_KEY_REVOKED",
    ]);
    if (filter && allowed.has(filter)) {
      setActionFilter(filter);
      setPage(0);
    }
  }, []);

  useEffect(() => {
    void loadLogs();
  }, [loadLogs]);

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <div className="space-y-6 pt-3">
      {/* Compact Overflowing Crystal Header: Giant 3D Quest Journal (160px) + Oversized Voxel Dog (208px) */}
      <div className="group relative mt-2 overflow-visible rounded-3xl p-5 sm:p-6">
        <div
          aria-hidden="true"
          className="glass-crystal-shell bg-gradient-to-r from-[#428FFF]/18 via-transparent to-[#FFD15A]/12"
        />
        <div className="relative z-10 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/props/voxel-quest-journal.png"
              alt="3D Voxel Activity Journal"
              className="animate-float-gentle -my-8 -ml-2 hidden h-36 w-36 shrink-0 object-contain drop-shadow-[0_18px_24px_rgba(3,10,24,0.48)] sm:block lg:h-40 lg:w-40"
            />
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <VoxelBlockText text={t.history.title} as="h1" size="page" tone="cyan" align="left" />
                <PixelBadge tone="cyan">{t.history.badge}</PixelBadge>
              </div>
              <p className="mt-1.5 max-w-lg text-sm text-[var(--text-secondary)]">
                {t.history.subtitle}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <PixelBadge tone="cyan">AUDIT LOG</PixelBadge>
            <PixelBadge tone="gold">METADATA ONLY</PixelBadge>
          </div>
        </div>
      </div>

      {!authLoading && !user ? (
        <GlassCard accent="gold" className="p-6 text-center">
          <h2 className="font-display-heading text-lg font-bold text-[var(--accent-gold)]">
            {t.history.authTitle}
          </h2>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">{t.history.authDesc}</p>
          <div className="mt-4 flex justify-center gap-3">
            <Link href="/login">
              <GlassButton variant="gold" size="sm" pixelText>
                {t.common.signIn}
              </GlassButton>
            </Link>
          </div>
        </GlassCard>
      ) : (
        <GlassPanel
          title={t.history.timelineTitle}
          subtitle={`${t.history.showingPrefix} ${logs.length} ${t.history.ofLabel} ${total} ${t.history.eventsLabel}`}
          accent="blue"
          headerRight={<PixelBadge tone="cyan">TIMELINE</PixelBadge>}
        >
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5">
              {actionFilters.map((f) => (
                <GlassButton
                  key={f.value}
                  variant={actionFilter === f.value ? "lime" : "secondary"}
                  size="sm"
                  onClick={() => {
                    setActionFilter(f.value);
                    setPage(0);
                  }}
                >
                  {f.label}
                </GlassButton>
              ))}
            </div>

            <div className="relative w-full sm:w-64">
              <Search
                className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
                aria-hidden="true"
              />
              <input
                type="search"
                placeholder={t.history.searchPlaceholder}
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(0);
                }}
                style={{ background: "var(--glass-input-bg)" }}
                className="h-9 w-full rounded-xl border border-[var(--glass-border)] pr-3 pl-9 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-cyan)] focus:outline-none"
              />
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="mb-4 rounded-xl border border-[var(--status-invalid)] bg-[var(--status-invalid-bg)] px-4 py-3 text-sm text-[var(--status-invalid)]"
            >
              {error}
            </div>
          )}

          {loading ? (
            <p className="py-8 text-center font-mono text-xs text-[var(--text-secondary)]">
              {t.history.loadingLogs}
            </p>
          ) : (
            <QuestTimeline logs={logs} />
          )}

          {totalPages > 1 && (
            <div className="mt-6 flex items-center justify-between border-t border-[var(--glass-border)] pt-4">
              <span className="font-mono text-xs text-[var(--text-muted)]">
                {t.history.pageLabel} {page + 1} / {totalPages}
              </span>
              <div className="flex gap-2">
                <GlassButton
                  variant="secondary"
                  size="sm"
                  disabled={page === 0}
                  leftIcon={<ChevronLeft className="h-4 w-4" />}
                  onClick={() => setPage((p) => Math.max(0, p - 1))}
                >
                  {t.common.prev}
                </GlassButton>
                <GlassButton
                  variant="secondary"
                  size="sm"
                  disabled={page + 1 >= totalPages}
                  rightIcon={<ChevronRight className="h-4 w-4" />}
                  onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
                >
                  {t.common.next}
                </GlassButton>
              </div>
            </div>
          )}
        </GlassPanel>
      )}
    </div>
  );
}
