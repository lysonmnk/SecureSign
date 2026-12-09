"use client";

import React from "react";
import {
  FileSignature,
  KeyRound,
  LogIn,
  LogOut,
  ScrollText,
  ShieldCheck,
  ShieldOff,
  ShieldX,
  UserCheck,
} from "lucide-react";
import type { AuditLog } from "@/types/api";
import { formatTimestamp } from "@/lib/utils/format";
import { useApp } from "@/components/providers/app-provider";
import { PixelBadge, type PixelBadgeTone } from "@/components/ui/pixel-badge";

export function QuestTimeline({ logs }: { logs: AuditLog[] }) {
  const { t } = useApp();

  if (!logs.length) {
    return (
      <div className="glass-surface-subtle flex flex-col items-center justify-center gap-2.5 rounded-2xl border-dashed p-8 text-center">
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[var(--accent-cyan)]/40 bg-[var(--accent-cyan)]/12 text-[var(--accent-cyan)]">
          <ScrollText className="h-6 w-6" aria-hidden="true" />
        </span>
        <p className="max-w-sm text-sm font-medium text-[var(--text-secondary)]">
          {t.mascots.voxelDog.empty}
        </p>
      </div>
    );
  }

  const actionMeta: Record<
    string,
    { label: string; tone: PixelBadgeTone; icon: React.ReactNode }
  > = {
    PUBLIC_KEY_REGISTERED: {
      label: t.history.actions.PUBLIC_KEY_REGISTERED,
      tone: "cyan",
      icon: <KeyRound className="h-4 w-4 text-[var(--accent-cyan)]" aria-hidden="true" />,
    },
    PUBLIC_KEY_REVOKED: {
      label: t.history.actions.PUBLIC_KEY_REVOKED,
      tone: "pink",
      icon: <ShieldOff className="h-4 w-4 text-[var(--status-revoked)]" aria-hidden="true" />,
    },
    DOCUMENT_SIGNED: {
      label: t.history.actions.DOCUMENT_SIGNED,
      tone: "lime",
      icon: <FileSignature className="h-4 w-4 text-[var(--accent-lime)]" aria-hidden="true" />,
    },
    SIGNATURE_VERIFIED: {
      label: t.history.actions.SIGNATURE_VERIFIED,
      tone: "lime",
      icon: <ShieldCheck className="h-4 w-4 text-[var(--status-valid)]" aria-hidden="true" />,
    },
    VERIFICATION_FAILED: {
      label: t.history.actions.VERIFICATION_FAILED,
      tone: "pink",
      icon: <ShieldX className="h-4 w-4 text-[var(--status-invalid)]" aria-hidden="true" />,
    },
    USER_REGISTERED: {
      label: t.history.actions.USER_REGISTERED,
      tone: "purple",
      icon: <UserCheck className="h-4 w-4 text-[var(--accent-violet)]" aria-hidden="true" />,
    },
    USER_LOGGED_IN: {
      label: t.history.actions.USER_LOGGED_IN,
      tone: "blue",
      icon: <LogIn className="h-4 w-4 text-[var(--accent-blue)]" aria-hidden="true" />,
    },
    USER_LOGGED_OUT: {
      label: t.history.actions.USER_LOGGED_OUT,
      tone: "neutral",
      icon: <LogOut className="h-4 w-4 text-[var(--text-secondary)]" aria-hidden="true" />,
    },
  };

  return (
    <ol className="relative space-y-3 border-l-2 border-[var(--glass-border-strong)] pl-5">
      {logs.map((log) => {
        const meta = actionMeta[log.action] ?? {
          label: log.action.replace(/_/g, " "),
          tone: "neutral" as PixelBadgeTone,
          icon: <KeyRound className="h-4 w-4 text-[var(--text-secondary)]" aria-hidden="true" />,
        };
        const details = log.details || {};
        const docName = typeof details.document_name === "string" ? details.document_name : null;
        const keyName = typeof details.key_name === "string" ? details.key_name : null;
        const result = typeof details.result === "string" ? details.result : null;
        const failureCode =
          typeof details.failure_code === "string" && details.failure_code
            ? details.failure_code
            : null;

        return (
          <li
            key={log.id}
            className="glass-surface-subtle relative rounded-2xl p-4 transition-colors hover:border-[var(--accent-cyan)]"
          >
            <span
              aria-hidden="true"
              className="absolute top-5 -left-[27px] h-3 w-3 rounded-[2px] border-2 border-[var(--accent-cyan)] bg-[var(--bg-primary)]"
            />

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="glass-surface-subtle flex h-8 w-8 items-center justify-center rounded-lg">
                  {meta.icon}
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-display-heading text-sm font-bold text-[var(--text-primary)]">
                    {meta.label}
                  </span>
                  <PixelBadge tone={meta.tone}>{log.action}</PixelBadge>
                </div>
              </div>
              <time className="font-mono text-[11px] text-[var(--text-muted)]">
                {formatTimestamp(log.created_at)}
              </time>
            </div>

            {(docName || keyName || result || failureCode) && (
              <div className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1 pl-10 font-mono text-xs text-[var(--text-secondary)]">
                {docName && (
                  <span>
                    Doc: <strong className="text-[var(--text-primary)]">{docName}</strong>
                  </span>
                )}
                {keyName && (
                  <span>
                    Key: <strong className="text-[var(--accent-gold)]">{keyName}</strong>
                  </span>
                )}
                {result && (
                  <span>
                    Result: <strong className="text-[var(--accent-cyan)]">{result}</strong>
                  </span>
                )}
                {failureCode && (
                  <span>
                    Code: <strong className="text-[var(--status-invalid)]">{failureCode}</strong>
                  </span>
                )}
              </div>
            )}
          </li>
        );
      })}
    </ol>
  );
}
