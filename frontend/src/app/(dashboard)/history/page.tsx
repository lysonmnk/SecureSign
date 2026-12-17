"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { ChevronLeft, ChevronRight, ScrollText } from "lucide-react";
import type { AuditLog } from "@/types/api";
import { fetchAuditLogs } from "@/lib/api/signatures";
import { isAbortError } from "@/lib/api/client";
import { formatTimestamp } from "@/lib/utils/format";
import { useApp } from "@/components/providers/app-provider";
import { MorphSearchInput } from "@/components/motion/morph-search";
import { RollingNumber } from "@/components/motion/rolling-number";
import { SegmentedControl } from "@/components/motion/segmented-control";
import { MetaBadge, StatusBadge, type CryptoStatusKind } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState, Skeleton, SurfaceCard } from "@/components/ui/card";
import {
  APPLE_EASE,
  INSTANT_TRANSITION,
  STAGGER_MAX_ITEMS,
  STAGGER_STEP,
  useMotionAllowed,
} from "@/lib/motion/presets";

const PAGE_SIZE = 15;

function actionToStatus(action: string): CryptoStatusKind {
  if (action === "SIGNATURE_VERIFIED") return "VALID";
  if (action === "VERIFICATION_FAILED") return "INVALID";
  if (action === "PUBLIC_KEY_REVOKED") return "REVOKED";
  if (action === "DOCUMENT_SIGNED" || action === "PUBLIC_KEY_REGISTERED") return "ACTIVE";
  return "INDETERMINATE";
}

function formatActionLabel(action: string, isEn: boolean): string {
  const map: Record<string, { id: string; en: string }> = {
    PUBLIC_KEY_REGISTERED: { id: "Public Key Terdaftar", en: "Public Key Registered" },
    PUBLIC_KEY_REVOKED: { id: "Public Key Dicabut", en: "Public Key Revoked" },
    DOCUMENT_SIGNED: { id: "Dokumen Ditandatangani", en: "Document Signed" },
    SIGNATURE_VERIFIED: { id: "Tanda Tangan Valid", en: "Signature Verified" },
    VERIFICATION_FAILED: { id: "Verifikasi Gagal", en: "Verification Failed" },
  };
  const found = map[action];
  if (found) return isEn ? found.en : found.id;
  return action
    .toLowerCase()
    .replace(/_/g, " ")
    .replace(/\b\w/g, (ch) => ch.toUpperCase());
}

/**
 * Activity History & Audit Log (/history)
 * Shared-Element filter controls, Rolling total count, Layout-animated timeline rows.
 */
export default function HistoryPage() {
  const { user, authLoading, locale, t } = useApp();
  const isEn = locale === "en";
  const motionAllowed = useMotionAllowed();

  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(0);
  const [actionFilter, setActionFilter] = useState("ALL");
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), 250);
    return () => clearTimeout(timer);
  }, [search]);

  const actionFilters = [
    { value: "ALL", label: isEn ? "All" : "Semua" },
    { value: "DOCUMENT_SIGNED", label: isEn ? "Signed" : "Ditandatangani" },
    { value: "SIGNATURE_VERIFIED", label: isEn ? "Verified" : "Terverifikasi" },
    { value: "VERIFICATION_FAILED", label: isEn ? "Failed" : "Gagal" },
    { value: "PUBLIC_KEY_REGISTERED", label: isEn ? "Keys Added" : "Kunci Baru" },
    { value: "PUBLIC_KEY_REVOKED", label: isEn ? "Revoked" : "Dicabut" },
  ];

  const loadLogs = useCallback(
    async (signal?: AbortSignal) => {
      if (!user) return;
      setLoading(true);
      setError(null);
      try {
        const res = await fetchAuditLogs(
          {
            action: actionFilter,
            q: debouncedSearch.trim() || undefined,
            limit: PAGE_SIZE,
            offset: page * PAGE_SIZE,
          },
          { signal }
        );
        setLogs(res.data ?? []);
        setTotal(res.meta?.total ?? 0);
      } catch (err) {
        if (!isAbortError(err)) {
          setError(err instanceof Error ? err.message : "Failed to load activity history.");
        }
      } finally {
        if (!signal?.aborted) setLoading(false);
      }
    },
    [user, actionFilter, debouncedSearch, page]
  );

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
    const controller = new AbortController();
    void loadLogs(controller.signal);
    return () => controller.abort();
  }, [loadLogs]);

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-[-0.025em] text-[var(--text-primary)] sm:text-[28px]">
            {isEn ? "Activity History" : "Riwayat Aktivitas"}
          </h1>
          <p className="text-sm text-[var(--text-secondary)]">
            {isEn
              ? "Auditable timeline of document signing, verification reports, and key lifecycle events."
              : "Catatan kronologis penandatanganan dokumen, hasil verifikasi, dan siklus hidup public key."}
          </p>
        </div>

        <MetaBadge tone="neutral" mono>
          <RollingNumber value={total} /> {isEn ? "events" : "aktivitas"}
        </MetaBadge>
      </div>

      {!authLoading && !user ? (
        <EmptyState
          icon={<ScrollText className="h-5 w-5" />}
          title={isEn ? "Sign in to view audit history" : "Masuk untuk melihat riwayat aktivitas"}
          description={
            isEn
              ? "Activity logs are associated with your SecureSign account."
              : "Log aktivitas tersimpan untuk akun SecureSign Anda."
          }
          action={
            <Link href="/login">
              <Button variant="primary" size="sm">
                {t.common.signIn}
              </Button>
            </Link>
          }
        />
      ) : (
        <>
          {/* Filters & Search */}
          <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
            <SegmentedControl
              layoutId="history-action-thumb"
              ariaLabel={isEn ? "Filter activity by action" : "Filter riwayat aktivitas"}
              size="sm"
              value={actionFilter}
              onChange={(val) => {
                setActionFilter(val);
                setPage(0);
              }}
              options={actionFilters}
            />

            <MorphSearchInput
              value={search}
              onChange={(val) => {
                setSearch(val);
                setPage(0);
              }}
              placeholder={isEn ? "Search audit logs…" : "Cari riwayat aktivitas…"}
              compactPlaceholder={isEn ? "Search logs…" : "Cari riwayat…"}
              ariaLabel={isEn ? "Search activity history" : "Cari riwayat aktivitas"}
              clearLabel={isEn ? "Clear search" : "Hapus pencarian"}
            />
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-[12px] border border-[var(--status-invalid-border)] bg-[var(--status-invalid-bg)] px-4 py-3 text-sm text-[var(--status-invalid)]"
            >
              {error}
            </div>
          )}

          {loading ? (
            <div className="space-y-2.5">
              <Skeleton className="h-16 w-full rounded-[12px]" />
              <Skeleton className="h-16 w-full rounded-[12px]" />
              <Skeleton className="h-16 w-full rounded-[12px]" />
            </div>
          ) : logs.length === 0 ? (
            <EmptyState
              icon={<ScrollText className="h-5 w-5" />}
              title={isEn ? "No matching records" : "Belum ada catatan yang cocok"}
              description={
                isEn
                  ? "Sign or verify a document to record cryptographic activity here."
                  : "Mulai dengan menandatangani atau memverifikasi dokumen untuk melihat riwayat di sini."
              }
              action={
                <Link href="/signing">
                  <Button variant="primary" size="sm">
                    {t.dashboard.signDocument}
                  </Button>
                </Link>
              }
            />
          ) : (
            <SurfaceCard specular className="overflow-hidden">
              <div className="divide-y divide-[var(--border-subtle)]">
                <AnimatePresence mode="popLayout">
                  {logs.map((log, idx) => {
                    const detailsObj =
                      log.details && typeof log.details === "object"
                        ? (log.details as Record<string, unknown>)
                        : null;
                    const docName =
                      typeof detailsObj?.document_name === "string"
                        ? detailsObj.document_name
                        : typeof detailsObj?.key_name === "string"
                          ? detailsObj.key_name
                          : `${log.target_type} #${log.target_id}`;
                    const status = actionToStatus(log.action);
                    const dotColor =
                      status === "VALID"
                        ? "bg-[var(--status-valid)]"
                        : status === "INVALID" || status === "REVOKED"
                          ? "bg-[var(--status-invalid)]"
                          : "bg-[var(--accent-text)]";

                    return (
                      <motion.div
                        key={log.id}
                        layout={motionAllowed ? "position" : undefined}
                        initial={motionAllowed ? { opacity: 0, y: 6 } : false}
                        animate={{ opacity: 1, y: 0 }}
                        exit={motionAllowed ? { opacity: 0 } : undefined}
                        transition={
                          motionAllowed
                            ? {
                                duration: 0.2,
                                delay: idx < STAGGER_MAX_ITEMS ? idx * STAGGER_STEP : 0,
                                ease: APPLE_EASE,
                              }
                            : INSTANT_TRANSITION
                        }
                        className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 transition-colors hover:bg-[var(--bg-elevated)]/60"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <span
                            aria-hidden="true"
                            className={`h-2 w-2 shrink-0 rounded-full ${dotColor}`}
                          />
                          <div className="min-w-0 space-y-0.5">
                            <p className="truncate text-sm font-medium text-[var(--text-primary)]">
                              {docName}
                            </p>
                            <p className="font-mono text-xs text-[var(--text-muted)]">
                              {formatTimestamp(log.created_at)}
                            </p>
                          </div>
                        </div>

                        <StatusBadge
                          status={status}
                          label={formatActionLabel(log.action, isEn)}
                        />
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              </div>
            </SurfaceCard>
          )}

          {/* Pagination */}
          {total > PAGE_SIZE && (
            <div className="flex items-center justify-between gap-3">
              <span className="font-mono text-xs text-[var(--text-muted)]">
                {isEn ? "Page" : "Halaman"} {page + 1} / {totalPages}
              </span>
              <div className="flex items-center gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={page === 0}
                  leftIcon={<ChevronLeft className="h-4 w-4" />}
                  onClick={() => setPage((p) => Math.max(0, p - 1))}
                >
                  {t.common.prev}
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={page + 1 >= totalPages}
                  rightIcon={<ChevronRight className="h-4 w-4" />}
                  onClick={() => setPage((p) => p + 1)}
                >
                  {t.common.next}
                </Button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
