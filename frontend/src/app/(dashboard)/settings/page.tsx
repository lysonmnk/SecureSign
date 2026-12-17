"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import {
  LogOut,
  Monitor,
  Moon,
  ShieldCheck,
  Sun,
  Trash2,
} from "lucide-react";
import type { UserSession } from "@/types/api";
import {
  fetchActiveSessions,
  revokeUserSession,
  updateUserProfile,
} from "@/lib/api/auth";
import { formatTimestamp } from "@/lib/utils/format";
import { useApp, type ThemePreference } from "@/components/providers/app-provider";
import { SegmentedControl } from "@/components/motion/segmented-control";
import { MetaBadge, StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { SectionPanel, Skeleton } from "@/components/ui/card";
import { ModalDialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  APPLE_EASE,
  EXIT_FAST,
  INSTANT_TRANSITION,
  STAGGER_MAX_ITEMS,
  STAGGER_STEP,
  useMotionAllowed,
} from "@/lib/motion/presets";

/**
 * macOS-Style Grouped Settings (/settings)
 * Profile, Appearance & Accessibility (Theme, Language, Reduce Motion — zero arcade audio),
 * and Active Sessions with confirmation dialog & Exit Animation.
 */
export default function SettingsPage() {
  const router = useRouter();
  const {
    user,
    authLoading,
    setAuthenticatedUser,
    logout,
    reducedMotionOverride,
    setReducedMotionOverride,
    themePreference,
    setThemePreference,
    locale,
    setLocale,
    t,
    pushToast,
  } = useApp();
  const isEn = locale === "en";
  const motionAllowed = useMotionAllowed();

  const [fullName, setFullName] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileMsg, setProfileMsg] = useState<string | null>(null);
  const [profileErr, setProfileErr] = useState<string | null>(null);

  const [sessions, setSessions] = useState<UserSession[]>([]);
  const [currentSessionId, setCurrentSessionId] = useState<number | null>(null);
  const [loadingSessions, setLoadingSessions] = useState(false);
  const [revokeTarget, setRevokeTarget] = useState<UserSession | null>(null);
  const [revokingId, setRevokingId] = useState<number | null>(null);

  useEffect(() => {
    if (user) {
      setFullName(user.full_name);
    }
  }, [user]);

  const loadSessions = useCallback(async () => {
    if (!user) return;
    setLoadingSessions(true);
    try {
      const res = await fetchActiveSessions();
      setSessions(res.sessions ?? []);
      setCurrentSessionId(res.current_session_id);
    } catch {
      setSessions([]);
    } finally {
      setLoadingSessions(false);
    }
  }, [user]);

  useEffect(() => {
    void loadSessions();
  }, [loadSessions]);

  const handleSaveProfile = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setProfileMsg(null);
    setProfileErr(null);
    setSavingProfile(true);
    try {
      const updated = await updateUserProfile(fullName);
      setAuthenticatedUser(updated);
      setProfileMsg(isEn ? "Profile updated." : "Profil berhasil diperbarui.");
      pushToast({
        tone: "success",
        title: isEn ? "Profile saved" : "Profil disimpan",
        description: updated.full_name,
      });
    } catch (err) {
      setProfileErr(err instanceof Error ? err.message : "Failed to update profile.");
    } finally {
      setSavingProfile(false);
    }
  };

  const handleConfirmRevokeSession = async () => {
    if (!revokeTarget) return;
    const targetId = revokeTarget.id;
    setRevokingId(targetId);
    try {
      await revokeUserSession(targetId);
      setSessions((prev) => prev.filter((s) => s.id !== targetId));
      setRevokeTarget(null);
      pushToast({
        tone: "info",
        title: isEn ? "Session revoked" : "Sesi dicabut",
      });
      if (targetId === currentSessionId) {
        await logout();
        router.push("/login");
      }
    } finally {
      setRevokingId(null);
    }
  };

  return (
    <div className="mx-auto max-w-[820px] space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-[-0.025em] text-[var(--text-primary)] sm:text-[28px]">
          {t.nav.settings}
        </h1>
        <p className="text-sm text-[var(--text-secondary)]">
          {isEn
            ? "Manage appearance, accessibility preferences, profile identity, and active sessions."
            : "Kelola tampilan, preferensi aksesibilitas, profil akun, dan sesi login aktif."}
        </p>
      </div>

      {/* Group 1: Appearance & Accessibility */}
      <SectionPanel
        specular
        title={isEn ? "Appearance & Accessibility" : "Tampilan & Aksesibilitas"}
        description={
          isEn
            ? "System preferences are honored automatically; override locally whenever needed."
            : "Preferensi sistem dihormati otomatis; Anda dapat menyesuaikannya secara lokal kapan saja."
        }
      >
        <div className="divide-y divide-[var(--border-subtle)]">
          {/* Theme */}
          <div className="flex flex-wrap items-center justify-between gap-4 py-3.5 first:pt-0">
            <div>
              <p className="text-sm font-medium text-[var(--text-primary)]">
                {isEn ? "Appearance" : "Mode Tampilan"}
              </p>
              <p className="text-xs text-[var(--text-muted)]">
                {isEn
                  ? "Follow macOS/OS appearance or lock Light / Dark mode."
                  : "Ikuti tampilan sistem atau pilih Mode Terang / Mode Gelap."}
              </p>
            </div>
            <SegmentedControl<ThemePreference>
              layoutId="settings-theme-thumb"
              ariaLabel={isEn ? "Appearance mode" : "Mode tampilan"}
              value={themePreference}
              onChange={setThemePreference}
              options={[
                {
                  value: "system",
                  label: isEn ? "System" : "Sistem",
                  icon: <Monitor className="h-3.5 w-3.5" aria-hidden="true" />,
                },
                {
                  value: "light",
                  label: isEn ? "Light" : "Terang",
                  icon: <Sun className="h-3.5 w-3.5" aria-hidden="true" />,
                },
                {
                  value: "dark",
                  label: isEn ? "Dark" : "Gelap",
                  icon: <Moon className="h-3.5 w-3.5" aria-hidden="true" />,
                },
              ]}
            />
          </div>

          {/* Language */}
          <div className="flex flex-wrap items-center justify-between gap-4 py-3.5">
            <div>
              <p className="text-sm font-medium text-[var(--text-primary)]">
                {isEn ? "Interface Language" : "Bahasa Antarmuka"}
              </p>
              <p className="text-xs text-[var(--text-muted)]">
                {isEn
                  ? "Switch immediately between Bahasa Indonesia and English."
                  : "Beralih seketika antara Bahasa Indonesia dan English."}
              </p>
            </div>
            <SegmentedControl
              layoutId="settings-locale-thumb"
              ariaLabel={t.common.switchLanguage}
              value={locale}
              onChange={setLocale}
              options={[
                { value: "id", label: "Bahasa Indonesia" },
                { value: "en", label: "English" },
              ]}
            />
          </div>

          {/* Reduce Motion */}
          <div className="flex flex-wrap items-center justify-between gap-4 py-3.5 last:pb-0">
            <div>
              <p className="text-sm font-medium text-[var(--text-primary)]">
                {isEn ? "Reduce Motion" : "Kurangi Animasi (Reduce Motion)"}
              </p>
              <p className="text-xs text-[var(--text-muted)]">
                {isEn
                  ? "Disables spring transitions, morphing, stagger, and rolling numbers immediately."
                  : "Menonaktifkan transisi spring, morph, stagger, dan rolling numbers secara instan."}
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={reducedMotionOverride}
              onClick={() => setReducedMotionOverride(!reducedMotionOverride)}
              className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full border transition-colors cursor-pointer ${
                reducedMotionOverride
                  ? "border-[var(--accent-fill)] bg-[var(--accent-fill)]"
                  : "border-[var(--border-default)] bg-[var(--bg-recessed)]"
              }`}
            >
              <span
                className={`inline-block h-5 w-5 rounded-full bg-white shadow-sm transition-transform ${
                  reducedMotionOverride ? "translate-x-6" : "translate-x-1"
                }`}
              />
            </button>
          </div>
        </div>
      </SectionPanel>

      {/* Group 2: Account Profile */}
      {!authLoading && user ? (
        <>
          <SectionPanel
            specular
            title={isEn ? "Account Profile" : "Profil Akun"}
            description={user.email}
            headerRight={<StatusBadge status="ACTIVE" label={user.account_status} />}
          >
            <form onSubmit={handleSaveProfile} className="space-y-4">
              <AnimatePresence>
                {profileErr && (
                  <motion.p
                    key="p-err"
                    role="alert"
                    initial={motionAllowed ? { opacity: 0, y: -4 } : false}
                    animate={{ opacity: 1, y: 0 }}
                    exit={motionAllowed ? { opacity: 0 } : undefined}
                    transition={motionAllowed ? EXIT_FAST : INSTANT_TRANSITION}
                    className="rounded-[10px] border border-[var(--status-invalid-border)] bg-[var(--status-invalid-bg)] px-3.5 py-2 text-xs font-medium text-[var(--status-invalid)]"
                  >
                    {profileErr}
                  </motion.p>
                )}
                {profileMsg && (
                  <motion.p
                    key="p-ok"
                    role="status"
                    initial={motionAllowed ? { opacity: 0, y: -4 } : false}
                    animate={{ opacity: 1, y: 0 }}
                    exit={motionAllowed ? { opacity: 0 } : undefined}
                    transition={motionAllowed ? EXIT_FAST : INSTANT_TRANSITION}
                    className="rounded-[10px] border border-[var(--status-valid-border)] bg-[var(--status-valid-bg)] px-3.5 py-2 text-xs font-medium text-[var(--status-valid)]"
                  >
                    {profileMsg}
                  </motion.p>
                )}
              </AnimatePresence>

              <Input
                label={t.auth.fullName}
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
                minLength={2}
                maxLength={150}
              />

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-[var(--status-invalid)] hover:bg-[var(--status-invalid-bg)] hover:text-[var(--status-invalid)]"
                  leftIcon={<LogOut className="h-4 w-4" />}
                  onClick={async () => {
                    await logout();
                    router.push("/login");
                  }}
                >
                  {t.common.logout}
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  size="md"
                  loading={savingProfile}
                  loadingLabel={isEn ? "Saving…" : "Menyimpan…"}
                >
                  {t.common.save}
                </Button>
              </div>
            </form>
          </SectionPanel>

          {/* Group 3: Active Sessions */}
          <SectionPanel
            specular
            title={isEn ? "Active Sessions" : "Sesi Login Aktif"}
            description={
              isEn
                ? "Revoke sessions on devices you no longer recognize."
                : "Cabut sesi pada perangkat yang tidak lagi Anda gunakan."
            }
          >
            {loadingSessions ? (
              <div className="space-y-2.5">
                <Skeleton className="h-14 w-full" />
                <Skeleton className="h-14 w-full" />
              </div>
            ) : sessions.length === 0 ? (
              <p className="text-xs text-[var(--text-muted)]">
                {isEn ? "No active sessions reported." : "Tidak ada sesi aktif tercatat."}
              </p>
            ) : (
              <div className="divide-y divide-[var(--border-subtle)]">
                <AnimatePresence mode="popLayout">
                  {sessions.map((s, idx) => {
                    const isCurrent = s.id === currentSessionId;
                    return (
                      <motion.div
                        key={s.id}
                        layout={motionAllowed ? "position" : undefined}
                        initial={motionAllowed ? { opacity: 0, y: 6 } : false}
                        animate={{ opacity: 1, y: 0 }}
                        exit={motionAllowed ? { opacity: 0, x: 12 } : undefined}
                        transition={
                          motionAllowed
                            ? {
                                duration: 0.2,
                                delay: idx < STAGGER_MAX_ITEMS ? idx * STAGGER_STEP : 0,
                                ease: APPLE_EASE,
                              }
                            : INSTANT_TRANSITION
                        }
                        className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                      >
                        <div className="space-y-0.5">
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-xs font-semibold text-[var(--text-primary)]">
                              Session #{s.id}
                            </span>
                            {isCurrent && (
                              <MetaBadge tone="valid">
                                {isEn ? "Current" : "Saat ini"}
                              </MetaBadge>
                            )}
                          </div>
                          <p className="font-mono text-xs text-[var(--text-muted)]">
                            {isEn ? "Created" : "Dibuat"}: {formatTimestamp(s.created_at)} ·{" "}
                            {isEn ? "Expires" : "Kedaluwarsa"}: {formatTimestamp(s.expires_at)}
                          </p>
                        </div>

                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-[var(--status-invalid)] hover:bg-[var(--status-invalid-bg)] hover:text-[var(--status-invalid)]"
                          leftIcon={<Trash2 className="h-3.5 w-3.5" />}
                          onClick={() => setRevokeTarget(s)}
                        >
                          {isEn ? "Revoke" : "Cabut"}
                        </Button>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              </div>
            )}
          </SectionPanel>
        </>
      ) : (
        <SectionPanel
          title={isEn ? "Account" : "Akun"}
          description={
            isEn
              ? "Sign in to edit your profile and manage active login sessions."
              : "Masuk untuk mengelola profil dan sesi login aktif."
          }
        >
          <div className="flex items-center justify-between gap-3">
            <span className="inline-flex items-center gap-2 text-xs text-[var(--text-secondary)]">
              <ShieldCheck className="h-4 w-4 text-[var(--status-valid)]" aria-hidden="true" />
              {isEn ? "Guest session (local crypto available)" : "Mode tamu (kriptografi lokal aktif)"}
            </span>
            <Link href="/login">
              <Button variant="primary" size="sm">
                {t.common.signIn}
              </Button>
            </Link>
          </div>
        </SectionPanel>
      )}

      {/* Confirm Revoke Session Modal */}
      <ModalDialog
        open={Boolean(revokeTarget)}
        onClose={() => revokingId === null && setRevokeTarget(null)}
        title={isEn ? "Revoke Session?" : "Cabut Sesi?"}
        description={
          revokeTarget?.id === currentSessionId
            ? isEn
              ? "This is your current session. Revoking it will immediately sign you out."
              : "Ini adalah sesi Anda saat ini. Mencabutnya akan langsung mengeluarkan Anda."
            : isEn
              ? "The selected device will be signed out immediately."
              : "Perangkat dengan sesi ini akan segera keluar."
        }
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => setRevokeTarget(null)}
              disabled={revokingId !== null}
            >
              {t.common.cancel}
            </Button>
            <Button
              variant="destructive"
              loading={revokingId !== null}
              onClick={() => void handleConfirmRevokeSession()}
            >
              {isEn ? "Revoke Session" : "Cabut Sesi"}
            </Button>
          </>
        }
      >
        {revokeTarget && (
          <div className="surface-recessed flex items-center gap-3 rounded-[10px] p-3">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] border border-[var(--status-invalid-border)] bg-[var(--status-invalid-bg)] text-[var(--status-invalid)]">
              <Trash2 className="h-4 w-4" aria-hidden="true" />
            </span>
            <p className="font-mono text-xs text-[var(--text-secondary)]">
              Session #{revokeTarget.id} · {formatTimestamp(revokeTarget.created_at)}
            </p>
          </div>
        )}
      </ModalDialog>
    </div>
  );
}
