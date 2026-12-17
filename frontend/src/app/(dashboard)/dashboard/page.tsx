"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Cpu,
  FileSignature,
  KeyRound,
  Lock,
  ScrollText,
  ShieldCheck,
} from "lucide-react";
import type { DashboardSummary } from "@/types/api";
import { fetchDashboardSummary } from "@/lib/api/signatures";
import { isAbortError } from "@/lib/api/client";
import { formatTimestamp } from "@/lib/utils/format";
import { useApp } from "@/components/providers/app-provider";
import {
  KpiFolderCard,
  type FolderArtVariant,
} from "@/components/dashboard/kpi-folder-card";
import { StaggerGroup, StaggerItem } from "@/components/motion/stagger";
import { StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState, SectionPanel, Skeleton, SurfaceCard } from "@/components/ui/card";

/**
 * Command Center (/dashboard)
 * Clean Apple Pro hierarchy: 4 Staggered Rolling KPI metrics + Recent Activity + Quick Actions.
 */
export default function DashboardPage() {
  const { user, authLoading, localVaultKeys, locale, t } = useApp();
  const isEn = locale === "en";

  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) {
      setSummary(null);
      return;
    }
    const controller = new AbortController();
    setLoading(true);
    setError(null);
    fetchDashboardSummary({ signal: controller.signal })
      .then((data) => {
        setSummary(data);
      })
      .catch((err) => {
        if (!isAbortError(err)) {
          setError(err instanceof Error ? err.message : "Failed to load dashboard summary.");
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => {
      controller.abort();
    };
  }, [user]);

  const activeKeys = summary?.active_public_keys ?? 0;
  const signedDocs = summary?.documents_signed ?? 0;
  const totalVerifications = summary?.total_verifications ?? 0;
  const validRate =
    totalVerifications > 0
      ? Math.round(((summary?.successful_verifications ?? 0) / totalVerifications) * 100)
      : 0;

  const formatActivityAction = (action: string) => {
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
  };

  const kpis: Array<{
    href: string;
    variant: FolderArtVariant;
    topRightLine1: string;
    topRightLine2: string;
    title: string;
    subtitle: string;
    value: number;
    suffix: string;
    unit: string;
    footerRight: string;
    showValidDot: boolean;
  }> = [
    {
      href: "/keys",
      variant: "ember",
      topRightLine1: "ECDSA P-256",
      topRightLine2: isEn ? "Key Vault" : "Brankas Kunci",
      title: isEn ? "Active Keys" : "Public Key Aktif",
      subtitle:
        localVaultKeys.length > 0
          ? `${localVaultKeys.length} ${t.nav.inRam}`
          : isEn
            ? "ECDSA P-256 Keys"
            : "Kurva ECDSA P-256",
      value: activeKeys,
      suffix: "",
      unit: isEn ? "Keys" : "Kunci",
      footerRight: isEn ? "Open Vault →" : "Brankas →",
      showValidDot: false,
    },
    {
      href: "/signing",
      variant: "blue",
      topRightLine1: "SHA-256",
      topRightLine2: "IEEE-P1363",
      title: isEn ? "Signed Docs" : "Dokumen Signed",
      subtitle: isEn ? "Detached Signatures" : "Tanda Tangan Lokal",
      value: signedDocs,
      suffix: "",
      unit: isEn ? "Docs" : "Dok",
      footerRight: isEn ? "Sign Studio →" : "Studio →",
      showValidDot: false,
    },
    {
      href: "/verification",
      variant: "emerald",
      topRightLine1: "Web Crypto",
      topRightLine2: isEn ? "Local Verify" : "Verifikasi Lokal",
      title: isEn ? "Verifications" : "Total Verifikasi",
      subtitle: isEn ? "Zero-upload checks" : "Validasi Web Crypto",
      value: totalVerifications,
      suffix: "",
      unit: isEn ? "Checks" : "Cek",
      footerRight: isEn ? "Verify →" : "Verifikasi →",
      showValidDot: false,
    },
    {
      href: "/history",
      variant: "magenta",
      topRightLine1: "Audit Trail",
      topRightLine2: isEn ? "Integrity" : "Integritas",
      title: isEn ? "Integrity Rate" : "Rasio Integritas",
      subtitle:
        totalVerifications > 0
          ? `${summary?.successful_verifications ?? 0}/${totalVerifications} ${t.status.VALID}`
          : isEn
            ? "No checks recorded"
            : "Belum ada verifikasi",
      value: validRate,
      suffix: "%",
      unit: isEn ? "Valid" : "Valid",
      footerRight: isEn ? "History →" : "Riwayat →",
      showValidDot: validRate > 0,
    },
  ];

  const recentActivities = summary?.recent_activities ?? [];

  return (
    <div className="space-y-6">
      {/* Page Header — Clean Apple default typography */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-[-0.025em] text-[var(--text-primary)] sm:text-[28px]">
            {isEn ? "Command Center" : "Pusat Kendali"}
          </h1>
          <p className="text-sm text-[var(--text-secondary)]">
            {isEn
              ? "Monitor cryptographic keys, signing records, and verification activity."
              : "Pantau kunci kriptografi, catatan tanda tangan, dan aktivitas verifikasi Anda."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link href="/verification">
            <Button variant="secondary" size="md" leftIcon={<ShieldCheck className="h-4 w-4" />}>
              {t.dashboard.verifyDocument}
            </Button>
          </Link>
          <Link href="/signing">
            <Button variant="primary" size="md" leftIcon={<FileSignature className="h-4 w-4" />}>
              {t.dashboard.signDocument}
            </Button>
          </Link>
        </div>
      </div>

      {/* Guest Info Banner */}
      {!authLoading && !user && (
        <SurfaceCard className="flex flex-wrap items-center justify-between gap-4 px-5 py-4">
          <div className="min-w-0 space-y-0.5">
            <p className="text-sm font-semibold text-[var(--text-primary)]">
              {t.dashboard.authNoticeTitle}
            </p>
            <p className="text-xs text-[var(--text-secondary)]">{t.dashboard.authNoticeDesc}</p>
          </div>
          <div className="flex items-center gap-2">
            <Link href="/register">
              <Button variant="secondary" size="sm">
                {t.common.register}
              </Button>
            </Link>
            <Link href="/login">
              <Button variant="primary" size="sm">
                {t.common.signIn}
              </Button>
            </Link>
          </div>
        </SurfaceCard>
      )}

      {error && (
        <div
          role="alert"
          className="rounded-[12px] border border-[var(--status-invalid-border)] bg-[var(--status-invalid-bg)] px-4 py-3 text-sm text-[var(--status-invalid)]"
        >
          {error}
        </div>
      )}

      {/* 4 Layered Apple-Style Folder KPI Cards (clickable, synchronized, single row on desktop) */}
      <StaggerGroup className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {kpis.map((item, idx) => (
          <StaggerItem key={item.href} index={idx}>
            <KpiFolderCard
              href={item.href}
              variant={item.variant}
              topRightLine1={item.topRightLine1}
              topRightLine2={item.topRightLine2}
              title={item.title}
              subtitle={item.subtitle}
              value={item.value}
              suffix={item.suffix}
              unit={item.unit}
              footerRight={item.footerRight}
              loading={loading}
              showValidDot={item.showValidDot}
            />
          </StaggerItem>
        ))}
      </StaggerGroup>

      {/* Main Split Workspace: Recent Activity (7 cols) + Quick Actions & Posture (5 cols) */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <SectionPanel
            specular
            title={isEn ? "Recent Activity" : "Aktivitas Terbaru"}
            description={
              isEn
                ? "Latest document signatures and verification results recorded on your account."
                : "Catatan penandatanganan dan verifikasi terbaru pada akun Anda."
            }
            headerRight={
              <Link
                href="/history"
                className="inline-flex items-center gap-1 text-xs font-medium text-[var(--accent-text)] hover:underline"
              >
                <span>{isEn ? "View all" : "Lihat semua"}</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            }
          >
            {loading ? (
              <div className="space-y-3">
                <Skeleton className="h-14 w-full" />
                <Skeleton className="h-14 w-full" />
                <Skeleton className="h-14 w-full" />
              </div>
            ) : recentActivities.length === 0 ? (
              <EmptyState
                icon={<ScrollText className="h-5 w-5" />}
                title={isEn ? "No activity yet" : "Belum ada aktivitas"}
                description={
                  isEn
                    ? "Sign your first document locally or verify an existing detached signature."
                    : "Mulai dengan menandatangani dokumen pertama secara lokal atau memverifikasi tanda tangan."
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
              <div className="divide-y divide-[var(--border-subtle)]">
                {recentActivities.slice(0, 6).map((act) => {
                  const details = act.details;
                  const title =
                    typeof details?.document_name === "string"
                      ? details.document_name
                      : typeof details?.key_name === "string"
                        ? details.key_name
                        : `${act.target_type} #${act.target_id}`;
                  const badgeStatus =
                    act.action === "SIGNATURE_VERIFIED"
                      ? "VALID"
                      : act.action === "VERIFICATION_FAILED"
                        ? "INVALID"
                        : act.action === "PUBLIC_KEY_REVOKED"
                          ? "REVOKED"
                          : "ACTIVE";
                  const actionLabel = formatActivityAction(act.action);
                  const dotColor =
                    badgeStatus === "VALID"
                      ? "bg-[var(--status-valid)]"
                      : badgeStatus === "INVALID" || badgeStatus === "REVOKED"
                        ? "bg-[var(--status-invalid)]"
                        : "bg-[var(--accent-text)]";

                  return (
                    <div
                      key={act.id}
                      className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <span
                          aria-hidden="true"
                          className={`h-2 w-2 shrink-0 rounded-full ${dotColor}`}
                        />
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-[var(--text-primary)]">
                            {title}
                          </p>
                          <p className="mt-0.5 font-mono text-xs text-[var(--text-muted)]">
                            {formatTimestamp(act.created_at)}
                          </p>
                        </div>
                      </div>
                      <StatusBadge status={badgeStatus} label={actionLabel} />
                    </div>
                  );
                })}
              </div>
            )}
          </SectionPanel>
        </div>

        <div className="space-y-6 lg:col-span-5">
          <SectionPanel
            specular
            title={isEn ? "Quick Actions" : "Aksi Cepat"}
            description={
              isEn
                ? "Jump directly into core cryptographic workflows."
                : "Langsung menuju alur kerja kriptografi utama."
            }
          >
            <div className="space-y-1">
              {[
                {
                  href: "/keys?action=generate",
                  icon: KeyRound,
                  title: isEn ? "Generate ECDSA Keypair" : "Buat Pasangan Kunci ECDSA",
                  desc: isEn
                    ? "Create a P-256 key locally encrypted with AES-256-GCM."
                    : "Hasilkan kunci P-256 lokal terenkripsi AES-256-GCM.",
                },
                {
                  href: "/signing",
                  icon: FileSignature,
                  title: isEn ? "Open Signing Studio" : "Buka Studio Penandatanganan",
                  desc: isEn
                    ? "Compute raw SHA-256 bytes and sign locally in browser."
                    : "Hitung SHA-256 byte mentah dan tanda tangani di browser.",
                },
                {
                  href: "/verification",
                  icon: ShieldCheck,
                  title: isEn ? "Verify a Document" : "Verifikasi Keaslian Dokumen",
                  desc: isEn
                    ? "Validate detached signature JSON against public key."
                    : "Validasi file tanda tangan terhadap public key.",
                },
                {
                  href: "/inspector",
                  icon: Cpu,
                  title: isEn ? "Inspect Signature JSON" : "Inspeksi Detail Kriptografi",
                  desc: isEn
                    ? "Examine r, s components, JWK Q(x,y), and RFC 7638 fingerprint."
                    : "Periksa komponen r, s, public key Q(x,y), dan fingerprint.",
                },
              ].map((action) => {
                const Icon = action.icon;
                return (
                  <Link
                    key={action.href}
                    href={action.href}
                    className="group -mx-2.5 flex items-center justify-between gap-3 rounded-[12px] px-2.5 py-2.5 transition-colors hover:bg-[var(--bg-elevated)]"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-secondary)] transition-colors group-hover:border-[var(--accent-border)] group-hover:bg-[var(--accent-soft)] group-hover:text-[var(--accent-text)]">
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-[var(--text-primary)] group-hover:text-[var(--accent-text)]">
                          {action.title}
                        </p>
                        <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                          {action.desc}
                        </p>
                      </div>
                    </div>
                    <ArrowRight
                      className="h-4 w-4 shrink-0 text-[var(--text-muted)] transition-transform group-hover:translate-x-0.5 group-hover:text-[var(--text-primary)]"
                      aria-hidden="true"
                    />
                  </Link>
                );
              })}
            </div>
          </SectionPanel>

          <SurfaceCard specular className="p-5">
            <div className="flex items-start gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] border border-[var(--status-valid-border)] bg-[var(--status-valid-bg)] text-[var(--status-valid)]">
                <Lock className="h-4 w-4" aria-hidden="true" />
              </span>
              <div className="space-y-1">
                <p className="text-sm font-semibold text-[var(--text-primary)]">
                  {isEn ? "Zero-Upload Cryptographic Guarantee" : "Jaminan Kriptografi Lokal"}
                </p>
                <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                  {isEn
                    ? "Private keys stay encrypted in your browser memory or .sskey files. Documents are hashed as unmodified raw bytes via Web Crypto API."
                    : "Private key tetap terenkripsi di memori browser atau file .sskey Anda. Dokumen diproses sebagai byte mentah via Web Crypto API tanpa diunggah ke server."}
                </p>
              </div>
            </div>
          </SurfaceCard>
        </div>
      </div>
    </div>
  );
}
