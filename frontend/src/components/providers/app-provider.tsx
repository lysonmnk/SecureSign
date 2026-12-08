"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { User } from "@/types/api";
import type { LocalVaultEntry } from "@/types/crypto";
import type { DetachedSignatureFile } from "@/types/signature";
import { fetchCurrentUser, logoutAccount } from "@/lib/api/auth";
import { DEFAULT_LOCALE, getDictionary, type Dictionary, type Locale } from "@/i18n";
import {
  arcadeSound,
  DEFAULT_SOUND_SETTINGS,
  type ArcadeSoundEffect,
  type SoundSettings,
} from "@/lib/audio/arcade-sound";

export type ThemePreference = "dark" | "light" | "system";
export type ResolvedTheme = "dark" | "light";

export interface ToastMessage {
  id: string;
  tone: "success" | "error" | "info";
  title: string;
  description?: string;
}

interface AppContextValue {
  user: User | null;
  currentSessionId: number | null;
  authLoading: boolean;
  refreshUser: () => Promise<void>;
  setAuthenticatedUser: (user: User | null) => void;
  logout: () => Promise<void>;
  /**
   * In-memory only vault for encrypted .sskey bundles created/imported in this tab.
   * NEVER persisted to localStorage or sessionStorage.
   */
  localVaultKeys: LocalVaultEntry[];
  addLocalVaultKey: (entry: LocalVaultEntry) => void;
  removeLocalVaultKey: (fingerprint: string) => void;
  inspectedSignature: DetachedSignatureFile | null;
  setInspectedSignature: (sig: DetachedSignatureFile | null) => void;
  reducedMotionOverride: boolean;
  setReducedMotionOverride: (val: boolean) => void;
  // Theme
  themePreference: ThemePreference;
  resolvedTheme: ResolvedTheme;
  setThemePreference: (pref: ThemePreference) => void;
  toggleTheme: () => void;
  // i18n
  locale: Locale;
  setLocale: (loc: Locale) => void;
  toggleLocale: () => void;
  t: Dictionary;
  // Arcade Sound
  soundSettings: SoundSettings;
  updateSoundSettings: (patch: Partial<SoundSettings>) => void;
  toggleSound: () => void;
  playSound: (effect: ArcadeSoundEffect) => void;
  // Toasts
  toasts: ToastMessage[];
  pushToast: (toast: Omit<ToastMessage, "id">) => void;
  dismissToast: (id: string) => void;
}

const THEME_STORAGE_KEY = "securesign_theme";
const LOCALE_STORAGE_KEY = "securesign_lang";
const SOUND_STORAGE_KEY = "securesign_sound";

const AppContext = createContext<AppContextValue | undefined>(undefined);

function resolveThemeFromPreference(pref: ThemePreference): ResolvedTheme {
  if (pref === "light" || pref === "dark") return pref;
  if (typeof window !== "undefined" && window.matchMedia) {
    return window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
  }
  return "dark";
}

function applyThemeToDocument(pref: ThemePreference, resolved: ResolvedTheme) {
  if (typeof document === "undefined") return;
  document.documentElement.dataset.theme = resolved;
  const meta = document.querySelector('meta[name="color-scheme"]');
  if (meta) {
    meta.setAttribute("content", pref === "system" ? "light dark" : pref);
  }
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [currentSessionId, setCurrentSessionId] = useState<number | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [localVaultKeys, setLocalVaultKeys] = useState<LocalVaultEntry[]>([]);
  const [inspectedSignature, setInspectedSignature] = useState<DetachedSignatureFile | null>(null);
  const [reducedMotionOverride, setReducedMotionOverride] = useState(false);

  const [themePreference, setThemePrefState] = useState<ThemePreference>("light");
  const [resolvedTheme, setResolvedTheme] = useState<ResolvedTheme>("light");
  const [locale, setLocaleState] = useState<Locale>(DEFAULT_LOCALE);
  const [soundSettings, setSoundSettingsState] = useState<SoundSettings>(DEFAULT_SOUND_SETTINGS);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    try {
      const savedTheme = localStorage.getItem(THEME_STORAGE_KEY);
      if (savedTheme === "light" || savedTheme === "dark") {
        setThemePrefState(savedTheme);
        setResolvedTheme(savedTheme);
        applyThemeToDocument(savedTheme, savedTheme);
      } else {
        setThemePrefState("light");
        setResolvedTheme("light");
        applyThemeToDocument("light", "light");
      }

      const savedLocale = localStorage.getItem(LOCALE_STORAGE_KEY);
      if (savedLocale === "id" || savedLocale === "en") {
        setLocaleState(savedLocale);
        document.documentElement.lang = savedLocale;
      }

      const savedSound = localStorage.getItem(SOUND_STORAGE_KEY);
      if (savedSound) {
        const parsed = JSON.parse(savedSound) as Partial<SoundSettings>;
        const merged: SoundSettings = {
          enabled: typeof parsed.enabled === "boolean" ? parsed.enabled : true,
          masterVolume: typeof parsed.masterVolume === "number" ? parsed.masterVolume : 0.65,
          uiVolume: typeof parsed.uiVolume === "number" ? parsed.uiVolume : 0.7,
          operationVolume:
            typeof parsed.operationVolume === "number" ? parsed.operationVolume : 0.8,
          // Ambient audio stays OFF on fresh load to respect browser autoplay rules
          ambientEnabled: false,
          ambientVolume: typeof parsed.ambientVolume === "number" ? parsed.ambientVolume : 0.25,
        };
        setSoundSettingsState(merged);
        arcadeSound.updateSettings(merged);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === THEME_STORAGE_KEY) {
        const nextPref: ThemePreference =
          e.newValue === "light" || e.newValue === "dark" ? e.newValue : "system";
        const nextResolved = resolveThemeFromPreference(nextPref);
        setThemePrefState(nextPref);
        setResolvedTheme(nextResolved);
        applyThemeToDocument(nextPref, nextResolved);
      }
      if (e.key === LOCALE_STORAGE_KEY && (e.newValue === "id" || e.newValue === "en")) {
        setLocaleState(e.newValue);
        document.documentElement.lang = e.newValue;
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const updateSoundSettings = useCallback((patch: Partial<SoundSettings>) => {
    setSoundSettingsState((prev) => {
      const next: SoundSettings = { ...prev, ...patch };
      arcadeSound.updateSettings(next);
      if (next.enabled && next.ambientEnabled) {
        arcadeSound.startAmbientFromUserGesture();
      } else {
        arcadeSound.stopAmbient();
      }
      try {
        localStorage.setItem(
          SOUND_STORAGE_KEY,
          JSON.stringify({ ...next, ambientEnabled: false })
        );
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const toggleSound = useCallback(() => {
    setSoundSettingsState((prev) => {
      const next: SoundSettings = {
        ...prev,
        enabled: !prev.enabled,
        ambientEnabled: !prev.enabled ? prev.ambientEnabled : false,
      };
      arcadeSound.updateSettings(next);
      if (next.enabled) {
        arcadeSound.play("click");
      } else {
        arcadeSound.stopAmbient();
      }
      try {
        localStorage.setItem(
          SOUND_STORAGE_KEY,
          JSON.stringify({ ...next, ambientEnabled: false })
        );
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const playSound = useCallback((effect: ArcadeSoundEffect) => {
    arcadeSound.play(effect);
  }, []);

  const setThemePreference = useCallback((pref: ThemePreference) => {
    const resolved = resolveThemeFromPreference(pref);
    setThemePrefState(pref);
    setResolvedTheme(resolved);
    applyThemeToDocument(pref, resolved);
    arcadeSound.play("themeChange");
    try {
      if (pref === "system") {
        localStorage.removeItem(THEME_STORAGE_KEY);
      } else {
        localStorage.setItem(THEME_STORAGE_KEY, pref);
      }
    } catch {
      // ignore
    }
  }, []);

  const toggleTheme = useCallback(() => {
    const next: ThemePreference = resolvedTheme === "dark" ? "light" : "dark";
    setThemePreference(next);
  }, [resolvedTheme, setThemePreference]);

  const setLocale = useCallback((loc: Locale) => {
    setLocaleState(loc);
    arcadeSound.play("langChange");
    if (typeof document !== "undefined") {
      document.documentElement.lang = loc;
    }
    try {
      localStorage.setItem(LOCALE_STORAGE_KEY, loc);
    } catch {
      // ignore
    }
  }, []);

  const toggleLocale = useCallback(() => {
    setLocale(locale === "id" ? "en" : "id");
  }, [locale, setLocale]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const pushToast = useCallback((toast: Omit<ToastMessage, "id">) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    if (toast.tone === "info") {
      arcadeSound.play("notify");
    }
    setToasts((prev) => [...prev.slice(-3), { ...toast, id }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 4500);
  }, []);

  const refreshUser = useCallback(async () => {
    setAuthLoading(true);
    try {
      const res = await fetchCurrentUser();
      setUser(res.user);
      setCurrentSessionId(res.current_session_id);
    } catch {
      setUser(null);
      setCurrentSessionId(null);
    } finally {
      setAuthLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshUser();
  }, [refreshUser]);

  useEffect(() => {
    if (typeof document !== "undefined") {
      document.documentElement.dataset.reducedMotion = reducedMotionOverride ? "true" : "false";
    }
  }, [reducedMotionOverride]);

  const setAuthenticatedUser = useCallback((u: User | null) => {
    setUser(u);
    setAuthLoading(false);
  }, []);

  const logout = useCallback(async () => {
    await logoutAccount();
    setUser(null);
    setCurrentSessionId(null);
    setLocalVaultKeys([]);
  }, []);

  const addLocalVaultKey = useCallback((entry: LocalVaultEntry) => {
    setLocalVaultKeys((prev) => {
      const filtered = prev.filter((item) => item.fingerprint !== entry.fingerprint);
      return [entry, ...filtered];
    });
  }, []);

  const removeLocalVaultKey = useCallback((fingerprint: string) => {
    setLocalVaultKeys((prev) => prev.filter((item) => item.fingerprint !== fingerprint));
  }, []);

  const t = useMemo(() => getDictionary(locale), [locale]);

  return (
    <AppContext.Provider
      value={{
        user,
        currentSessionId,
        authLoading,
        refreshUser,
        setAuthenticatedUser,
        logout,
        localVaultKeys,
        addLocalVaultKey,
        removeLocalVaultKey,
        inspectedSignature,
        setInspectedSignature,
        reducedMotionOverride,
        setReducedMotionOverride,
        themePreference,
        resolvedTheme,
        setThemePreference,
        toggleTheme,
        locale,
        setLocale,
        toggleLocale,
        t,
        soundSettings,
        updateSoundSettings,
        toggleSound,
        playSound,
        toasts,
        pushToast,
        dismissToast,
      }}
    >
      {children}
      <div
        aria-live="polite"
        className="pointer-events-none fixed right-4 bottom-4 z-50 flex w-[min(92vw,24rem)] flex-col gap-2"
      >
        {toasts.map((toast) => (
          <div
            key={toast.id}
            role="status"
            className="glass-surface-elevated pointer-events-auto flex items-start justify-between gap-3 rounded-xl px-4 py-3 text-xs"
            style={{
              borderColor:
                toast.tone === "success"
                  ? "var(--status-valid)"
                  : toast.tone === "error"
                    ? "var(--status-invalid)"
                    : "var(--accent-cyan)",
            }}
          >
            <div>
              <p className="font-display-heading text-sm font-bold text-[var(--text-primary)]">
                {toast.title}
              </p>
              {toast.description && (
                <p className="mt-0.5 text-[var(--text-secondary)]">{toast.description}</p>
              )}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              className="font-mono text-[10px] uppercase text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              ×
            </button>
          </div>
        ))}
      </div>
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error("useApp must be used within AppProvider");
  }
  return ctx;
}
