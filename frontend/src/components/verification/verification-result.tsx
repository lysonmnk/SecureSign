"use client";

import React from "react";
import { AlertTriangle, Cpu, ShieldAlert, ShieldCheck, ShieldX } from "lucide-react";
import type { VerificationReport } from "@/types/signature";
import { formatTimestamp } from "@/lib/utils/format";
import { useApp } from "@/components/providers/app-provider";
import { SecureSignMascot } from "@/components/mascots/securesign-mascot";
import { GlassButton } from "@/components/ui/arcade-button";
import { PixelStatus } from "@/components/ui/pixel-badge";
import { CryptoValueCard } from "@/components/inspector/crypto-value-card";

export function VerificationResult({
  report,
  onInspectCrypto,
}: {
  report: VerificationReport;
  onInspectCrypto?: () => void;
}) {
  const { t } = useApp();

  const theme =
    report.status === "VALID"
      ? {
          color: "var(--status-valid)",
          bg: "var(--status-valid-bg)",
          headline: t.verification.resultValidHeadline,
          icon: ShieldCheck,
        }
      : report.status === "INVALID"
        ? {
            color: "var(--status-invalid)",
            bg: "var(--status-invalid-bg)",
            headline: t.verification.resultInvalidHeadline,
            icon: ShieldX,
          }
        : {
            color: "var(--status-indeterminate)",
            bg: "var(--status-indeterminate-bg)",
            headline: t.verification.resultIndeterminateHeadline,
            icon: AlertTriangle,
          };

  const Icon = theme.icon;

  return (
    <section
      aria-live="polite"
      style={{
        borderColor: theme.color,
        background: `linear-gradient(135deg, ${theme.bg}, var(--bg-secondary))`,
      }}
      className="glass-surface-elevated rounded-2xl border-2 p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--glass-border)] pb-4">
        <div className="flex items-start gap-3.5">
          <div
            style={{ borderColor: theme.color }}
            className="glass-surface-subtle mt-0.5 rounded-xl border-2 p-2.5"
          >
            <Icon style={{ color: theme.color }} className="h-7 w-7" aria-hidden="true" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <PixelStatus status={report.status} size="md" />
              {report.failureCode && (
                <span className="font-mono text-xs text-[var(--text-secondary)]">
                  {report.failureCode}
                </span>
              )}
            </div>
            <h2
              style={{ color: theme.color }}
              className="mt-2 font-display-heading text-xl font-extrabold"
            >
              {theme.headline}
            </h2>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              {t.verification.documentLabel}{" "}
              <span className="font-semibold text-[var(--text-primary)]">{report.documentName}</span>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {report.status === "VALID" ? (
            <SecureSignMascot
              character="voxel-dog"
              mood="celebrating"
              size="sm"
              showSpeechBubble={false}
            />
          ) : (
            <SecureSignMascot
              character="security-bot"
              mood="warning"
              size="sm"
              showSpeechBubble={false}
            />
          )}
          {report.signatureFile && onInspectCrypto && (
            <GlassButton
              variant="cyan"
              size="sm"
              leftIcon={<Cpu className="h-4 w-4" />}
              onClick={onInspectCrypto}
              pixelText
            >
              {t.signing.inspectButton}
            </GlassButton>
          )}
        </div>
      </div>

      {/* Separate Mathematical Validity vs Public Key Trust / Revocation Status */}
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <div className="glass-surface-subtle rounded-xl p-3.5">
          <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
            {t.verification.mathCheckTitle}
          </span>
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
            <span className="text-sm font-semibold text-[var(--text-primary)]">
              ECDSA P-256 + SHA-256
            </span>
            <PixelStatus status={report.mathematicalValid ? "VALID" : "INVALID"} />
          </div>
          <p className="mt-1.5 text-xs text-[var(--text-secondary)]">
            {report.mathematicalValid
              ? t.verification.mathCheckPassed
              : t.verification.mathCheckFailed}
          </p>
        </div>

        <div className="glass-surface-subtle rounded-xl p-3.5">
          <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
            {t.verification.trustCheckTitle}
          </span>
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
            <span className="text-sm font-semibold text-[var(--text-primary)]">
              {t.verification.directoryStanding}
            </span>
            <PixelStatus status={report.publicKeyTrustStatus} />
          </div>
          <p className="mt-1.5 text-xs text-[var(--text-secondary)]">
            {report.publicKeyTrustStatus === "ACTIVE"
              ? t.verification.trustActiveDesc
              : report.publicKeyTrustStatus === "REVOKED"
                ? t.verification.trustRevokedDesc
                : t.verification.trustUnregisteredDesc}
          </p>
        </div>
      </div>

      {report.publicKeyTrustStatus === "REVOKED" && report.mathematicalValid && (
        <div
          role="alert"
          className="mt-3 flex items-start gap-2.5 rounded-xl border border-[var(--status-revoked)] bg-[var(--status-revoked-bg)] p-3 text-xs text-[var(--text-primary)]"
        >
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[var(--status-revoked)]" aria-hidden="true" />
          <p>{t.verification.revokedWarning}</p>
        </div>
      )}

      <ul className="glass-surface-subtle mt-4 space-y-1.5 rounded-xl p-3.5 text-xs text-[var(--text-secondary)]">
        {report.reasons.map((reason, idx) => (
          <li key={idx} className="flex items-start gap-2">
            <span className="mt-0.5 font-mono text-[var(--accent-cyan)]">▶</span>
            <span>{reason}</span>
          </li>
        ))}
      </ul>

      <div className="mt-4 grid gap-3 lg:grid-cols-2">
        <CryptoValueCard
          label={t.verification.actualHashLabel}
          value={report.actualSha256}
          accentClass={report.hashMatches ? "text-[var(--status-valid)]" : "text-[var(--status-invalid)]"}
        />
        <CryptoValueCard
          label={t.verification.expectedHashLabel}
          value={report.expectedSha256 || "—"}
          accentClass="text-[var(--accent-cyan)]"
        />
        <CryptoValueCard
          label={t.verification.selectedFpLabel}
          value={report.selectedFingerprint || "—"}
          accentClass="text-[var(--accent-gold)]"
        />
        <div className="glass-surface-subtle rounded-xl p-3.5 text-xs">
          <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
            {t.verification.claimedMetaTitle}
          </span>
          <dl className="mt-2 space-y-1.5 text-[var(--text-secondary)]">
            <div className="flex justify-between gap-2">
              <dt className="text-[var(--text-muted)]">{t.verification.claimedName}</dt>
              <dd className="font-medium text-[var(--text-primary)]">
                {report.claimedSignerName || "—"}
              </dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-[var(--text-muted)]">{t.verification.claimedEmail}</dt>
              <dd className="font-mono text-[var(--text-primary)]">
                {report.claimedSignerEmail || "—"}
              </dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-[var(--text-muted)]">{t.verification.claimedTime}</dt>
              <dd className="font-mono text-[var(--text-primary)]">
                {formatTimestamp(report.claimedSignedAt)}
              </dd>
            </div>
          </dl>
        </div>
      </div>
    </section>
  );
}
