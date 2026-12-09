"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  LogOut,
  Monitor,
  Moon,
  ShieldCheck,
  Sun,
  Trash2,
  Volume2,
  VolumeX,
} from "lucide-react";
import type { UserSession } from "@/types/api";
import {
  fetchActiveSessions,
  revokeUserSession,
  updateUserProfile,
} from "@/lib/api/auth";
import { formatTimestamp } from "@/lib/utils/format";
import { useApp, type ThemePreference } from "@/components/providers/app-provider";
import { VoxelBlockText } from "@/components/art/securesign-block-wordmark";
import { GlassButton } from "@/components/ui/arcade-button";
import { GlassCard, GlassPanel } from "@/components/ui/arcade-card";
import { GlassInput } from "@/components/ui/arcade-input";
import { PixelBadge, PixelStatus } from "@/components/ui/pixel-badge";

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
    soundSettings,
    updateSoundSettings,
    playSound,
    t,
    pushToast,
  } = useApp();

  const [fullName, setFullName] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileMsg, setProfileMsg] = useState<string | null>(null);
  const [profileErr, setProfileErr] = useState<string | null>(null);

  const [sessions, setSessions] = useState<UserSession[]>([]);
  const [currentSessionId, setCurrentSessionId] = useState<number | null>(null);
  const [loadingSessions, setLoadingSessions] = useState(false);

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
      setProfileMsg(t.settings.profileSaved);
      playSound("verifyValid");
      pushToast({
        tone: "success",
        title: t.settings.profileTitle,
        description: t.settings.profileSaved,
      });
    } catch (err) {
      playSound("error");
      setProfileErr(err instanceof Error ? err.message : "Failed to update profile.");
    } finally {
      setSavingProfile(false);
    }
  };

  const handleRevokeSession = async (id: number) => {
    await revokeUserSession(id);
    if (id === currentSessionId) {
      await logout();
      router.push("/login");
      return;
    }
    await loadSessions();
  };

  const handleLogout = async () => {
    await logout();
    router.push("/login");
  };

  const themeOptions: Array<{ value: ThemePreference; label: string; icon: React.ReactNode }> = [
    { value: "light", label: t.common.daylightLabel, icon: <Sun className="h-3.5 w-3.5" /> },
    { value: "dark", label: t.common.nightLabel, icon: <Moon className="h-3.5 w-3.5" /> },
    { value: "system", label: "SYSTEM", icon: <Monitor className="h-3.5 w-3.5" /> },
  ];

  return (
    <div className="space-y-6">
      <GlassCard elevated accent="blue" className="p-5 sm:p-6">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <VoxelBlockText text={t.settings.title} as="h1" size="page" tone="crystal" align="left" />
            <p className="mt-2 text-sm text-[var(--text-secondary)]">{t.settings.subtitle}</p>
          </div>
          <div className="glass-surface-subtle flex items-center gap-3 rounded-2xl px-4 py-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[var(--status-valid)]/40 bg-[var(--status-valid-bg)] text-[var(--status-valid)]">
              <ShieldCheck className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="text-xs">
              <span className="block font-mono font-bold uppercase text-[var(--text-primary)]">
                {profileErr ? "ACTION REQUIRED" : loadingSessions ? "SYNCING..." : "SYSTEM READY"}
              </span>
              <span className="text-[var(--text-secondary)]">{t.mascots.securityBot.idle}</span>
            </div>
          </div>
        </div>
      </GlassCard>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          {!authLoading && !user ? (
            <GlassCard accent="gold" className="p-6">
              <h2 className="font-display-heading text-lg font-bold text-[var(--accent-gold)]">
                {t.settings.authTitle}
              </h2>
              <p className="mt-1 text-sm text-[var(--text-secondary)]">{t.settings.authDesc}</p>
              <div className="mt-4">
                <Link href="/login">
                  <GlassButton variant="gold" size="sm" pixelText>
                    {t.common.signIn}
                  </GlassButton>
                </Link>
              </div>
            </GlassCard>
          ) : (
            <>
              <GlassPanel title={t.settings.profileTitle} accent="blue">
                <form onSubmit={handleSaveProfile} className="space-y-4">
                  {profileMsg && (
                    <div
                      role="status"
                      className="rounded-xl border border-[var(--status-valid)] bg-[var(--status-valid-bg)] px-3 py-2 text-xs text-[var(--status-valid)]"
                    >
                      {profileMsg}
                    </div>
                  )}
                  {profileErr && (
                    <div
                      role="alert"
                      className="rounded-xl border border-[var(--status-invalid)] bg-[var(--status-invalid-bg)] px-3 py-2 text-xs text-[var(--status-invalid)]"
                    >
                      {profileErr}
                    </div>
                  )}

                  <GlassInput
                    id="settings-full-name"
                    label={t.auth.fullName}
                    autoComplete="name"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                  />
                  <GlassInput
                    id="settings-email"
                    label={t.auth.email}
                    value={user?.email || ""}
                    disabled
                    hint={t.settings.emailImmutable}
                  />

                  <div className="flex justify-end">
                    <GlassButton type="submit" variant="cyan" size="sm" loading={savingProfile}>
                      {t.settings.saveProfile}
                    </GlassButton>
                  </div>
                </form>
              </GlassPanel>

              <GlassPanel
                title={t.settings.sessionsTitle}
                subtitle={t.settings.sessionsSub}
                accent="purple"
              >
                {loadingSessions ? (
                  <p className="font-mono text-xs text-[var(--text-secondary)]">{t.common.loading}</p>
                ) : (
                  <ul className="space-y-2.5">
                    {sessions.map((s) => {
                      const isCurrent = s.id === currentSessionId;
                      const isRevoked = Boolean(s.revoked_at);
                      return (
                        <li
                          key={s.id}
                          className="glass-surface-subtle flex flex-wrap items-center justify-between gap-3 rounded-xl p-3 text-xs"
                        >
                          <div className="space-y-0.5">
                            <div className="flex items-center gap-2">
                              <span className="font-mono font-semibold text-[var(--text-primary)]">
                                Session #{s.id}
                              </span>
                              {isCurrent && <PixelBadge tone="lime">{t.settings.currentTag}</PixelBadge>}
                              <PixelStatus status={isRevoked ? "REVOKED" : "ACTIVE"} />
                            </div>
                            <p className="font-mono text-[11px] text-[var(--text-muted)]">
                              {formatTimestamp(s.created_at)} → {formatTimestamp(s.expires_at)}
                            </p>
                          </div>

                          {!isRevoked && (
                            <GlassButton
                              variant="danger"
                              size="sm"
                              leftIcon={<Trash2 className="h-3.5 w-3.5" />}
                              onClick={() => handleRevokeSession(s.id)}
                            >
                              {t.settings.revokeSession}
                            </GlassButton>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                )}
              </GlassPanel>
            </>
          )}

          {/* Arcade Sound Design Controls */}
          <GlassPanel title={t.sound.title} subtitle={t.sound.subtitle} accent="lime">
            <div className="space-y-4 text-xs">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="font-display-heading text-sm font-bold text-[var(--text-primary)]">
                    {t.sound.enableLabel}
                  </p>
                  <p className="text-[var(--text-secondary)]">{t.sound.enableDesc}</p>
                </div>
                <GlassButton
                  variant={soundSettings.enabled ? "lime" : "secondary"}
                  size="sm"
                  soundEffect="none"
                  leftIcon={
                    soundSettings.enabled ? (
                      <Volume2 className="h-4 w-4" />
                    ) : (
                      <VolumeX className="h-4 w-4" />
                    )
                  }
                  onClick={() => {
                    const next = !soundSettings.enabled;
                    updateSoundSettings({ enabled: next, ambientEnabled: next ? soundSettings.ambientEnabled : false });
                    if (next) playSound("select");
                  }}
                >
                  {soundSettings.enabled ? t.common.soundOn : t.common.soundOff}
                </GlassButton>
              </div>

              <div className="grid gap-4 border-t border-[var(--glass-border)] pt-4 sm:grid-cols-3">
                <label className="space-y-1.5">
                  <div className="flex justify-between font-mono text-[11px]">
                    <span className="text-[var(--text-secondary)]">{t.sound.masterVolume}</span>
                    <span className="text-[var(--accent-cyan)]">
                      {Math.round(soundSettings.masterVolume * 100)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={Math.round(soundSettings.masterVolume * 100)}
                    disabled={!soundSettings.enabled}
                    onChange={(e) =>
                      updateSoundSettings({ masterVolume: Number(e.target.value) / 100 })
                    }
                    className="w-full accent-[#45DDF5]"
                  />
                </label>

                <label className="space-y-1.5">
                  <div className="flex justify-between font-mono text-[11px]">
                    <span className="text-[var(--text-secondary)]">{t.sound.uiVolume}</span>
                    <span className="text-[var(--accent-lime)]">
                      {Math.round(soundSettings.uiVolume * 100)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={Math.round(soundSettings.uiVolume * 100)}
                    disabled={!soundSettings.enabled}
                    onChange={(e) =>
                      updateSoundSettings({ uiVolume: Number(e.target.value) / 100 })
                    }
                    className="w-full accent-[#C9F34A]"
                  />
                </label>

                <label className="space-y-1.5">
                  <div className="flex justify-between font-mono text-[11px]">
                    <span className="text-[var(--text-secondary)]">{t.sound.operationVolume}</span>
                    <span className="text-[var(--accent-gold)]">
                      {Math.round(soundSettings.operationVolume * 100)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={Math.round(soundSettings.operationVolume * 100)}
                    disabled={!soundSettings.enabled}
                    onChange={(e) =>
                      updateSoundSettings({ operationVolume: Number(e.target.value) / 100 })
                    }
                    className="w-full accent-[#FFD15A]"
                  />
                </label>
              </div>

              <div className="space-y-3 border-t border-[var(--glass-border)] pt-4">
                <label className="flex items-start justify-between gap-4 cursor-pointer">
                  <span>
                    <strong className="block text-sm text-[var(--text-primary)]">
                      {t.sound.ambientLabel}
                    </strong>
                    <span className="text-[var(--text-secondary)]">{t.sound.ambientDesc}</span>
                  </span>
                  <input
                    type="checkbox"
                    checked={soundSettings.ambientEnabled}
                    disabled={!soundSettings.enabled}
                    onChange={(e) => updateSoundSettings({ ambientEnabled: e.target.checked })}
                    className="mt-1 h-4 w-4 accent-[#9C6AFF]"
                  />
                </label>

                <label className="block space-y-1.5">
                  <div className="flex justify-between font-mono text-[11px]">
                    <span className="text-[var(--text-secondary)]">{t.sound.ambientVolume}</span>
                    <span className="text-[var(--accent-violet)]">
                      {Math.round(soundSettings.ambientVolume * 100)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={Math.round(soundSettings.ambientVolume * 100)}
                    disabled={!soundSettings.enabled || !soundSettings.ambientEnabled}
                    onChange={(e) =>
                      updateSoundSettings({ ambientVolume: Number(e.target.value) / 100 })
                    }
                    className="w-full accent-[#9C6AFF]"
                  />
                </label>
              </div>

              <div className="flex justify-end pt-1">
                <GlassButton
                  variant="cyan"
                  size="sm"
                  soundEffect="none"
                  disabled={!soundSettings.enabled}
                  onClick={() => playSound("verifyValid")}
                >
                  {t.sound.testButton}
                </GlassButton>
              </div>
            </div>
          </GlassPanel>
        </div>

        <div className="space-y-6 lg:col-span-5">
          <GlassPanel title={t.settings.prefsTitle} accent="cyan">
            <div className="space-y-5">
              <div>
                <p className="font-display-heading text-sm font-bold text-[var(--text-primary)]">
                  {t.settings.themeTitle}
                </p>
                <p className="mt-0.5 text-xs text-[var(--text-secondary)]">{t.settings.themeDesc}</p>
                <div className="mt-2.5 grid grid-cols-3 gap-2">
                  {themeOptions.map((opt) => (
                    <GlassButton
                      key={opt.value}
                      variant={themePreference === opt.value ? "cyan" : "secondary"}
                      size="sm"
                      soundEffect="none"
                      leftIcon={opt.icon}
                      onClick={() => setThemePreference(opt.value)}
                    >
                      {opt.label}
                    </GlassButton>
                  ))}
                </div>
              </div>

              <div className="border-t border-[var(--glass-border)] pt-4">
                <p className="font-display-heading text-sm font-bold text-[var(--text-primary)]">
                  {t.settings.langTitle}
                </p>
                <p className="mt-0.5 text-xs text-[var(--text-secondary)]">{t.settings.langDesc}</p>
                <div className="mt-2.5 grid grid-cols-2 gap-2">
                  <GlassButton
                    variant={locale === "id" ? "lime" : "secondary"}
                    size="sm"
                    soundEffect="none"
                    onClick={() => setLocale("id")}
                  >
                    Bahasa Indonesia (ID)
                  </GlassButton>
                  <GlassButton
                    variant={locale === "en" ? "lime" : "secondary"}
                    size="sm"
                    soundEffect="none"
                    onClick={() => setLocale("en")}
                  >
                    English (EN)
                  </GlassButton>
                </div>
              </div>

              <div className="border-t border-[var(--glass-border)] pt-4">
                <label className="flex items-start justify-between gap-4 text-xs text-[var(--text-secondary)] cursor-pointer">
                  <span>
                    <strong className="block text-sm text-[var(--text-primary)]">
                      {t.settings.reduceMotionTitle}
                    </strong>
                    {t.settings.reduceMotionDesc}
                  </span>
                  <input
                    type="checkbox"
                    checked={reducedMotionOverride}
                    onChange={(e) => setReducedMotionOverride(e.target.checked)}
                    className="mt-1 h-4 w-4 accent-[#45DDF5]"
                  />
                </label>
              </div>
            </div>
          </GlassPanel>

          <GlassPanel title={t.settings.securityTitle} accent="neutral">
            <div className="space-y-3 text-xs text-[var(--text-secondary)]">
              <div className="glass-surface-subtle flex items-center justify-between rounded-xl p-3">
                <span>{t.dashboard.accountStatus}</span>
                <PixelStatus status={user ? "ACTIVE" : "UNREGISTERED"} />
              </div>
              <div className="glass-surface-subtle flex items-center gap-2.5 rounded-xl p-3">
                <ShieldCheck className="h-4 w-4 shrink-0 text-[var(--status-valid)]" aria-hidden="true" />
                <span>{t.settings.securityNote}</span>
              </div>
              {user && (
                <div className="pt-2">
                  <GlassButton
                    variant="danger"
                    size="sm"
                    leftIcon={<LogOut className="h-4 w-4" />}
                    onClick={handleLogout}
                    className="w-full"
                  >
                    {t.settings.logoutButton}
                  </GlassButton>
                </div>
              )}
            </div>
          </GlassPanel>
        </div>
      </div>
    </div>
  );
}
