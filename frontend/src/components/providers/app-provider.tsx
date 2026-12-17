"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { CheckCircle2, Info, ShieldAlert, X } from "lucide-react";
import type { User } from "@/types/api";
import type { LocalVaultEntry } from "@/types/crypto";
import type { DetachedSignatureFile } from "@/types/signature";
import { fetchCurrentUser, logoutAccount } from "@/lib/api/auth";
import { clearApiGetCache } from "@/lib/api/client";
import { DEFAULT_LOCALE, getDictionary, type Dictionary, type Locale } from "@/i18n";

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
  // Toasts (actions only — toast list stays local to AppProvider to prevent app-wide re-renders)
  pushToast: (toast: Omit<ToastMessage, "id">) => void;
  dismissToast: (id: string) => void;
}

const THEME_STORAGE_KEY = "securesign_theme";
const LOCALE_STORAGE_KEY = "securesign_lang";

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

  const [themePreference, setThemePrefState] = useState<ThemePreference>("system");
  const [resolvedTheme, setResolvedTheme] = useState<ResolvedTheme>("dark");
  const [locale, setLocaleState] = useState<Locale>(DEFAULT_LOCALE);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const toastTimersRef = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());

  useEffect(() => {
    const timers = toastTimersRef.current;
    return () => {
      for (const timer of timers.values()) {
        clearTimeout(timer);
      }
      timers.clear();
    };
  }, []);

  useEffect(() => {
    try {
      const savedTheme = localStorage.getItem(THEME_STORAGE_KEY);
      const pref: ThemePreference =
        savedTheme === "light" || savedTheme === "dark" ? savedTheme : "system";
      const resolved = resolveThemeFromPreference(pref);
      setThemePrefState(pref);
      setResolvedTheme(resolved);
      applyThemeToDocument(pref, resolved);

      const savedLocale = localStorage.getItem(LOCALE_STORAGE_KEY);
      if (savedLocale === "id" || savedLocale === "en") {
        setLocaleState(savedLocale);
        document.documentElement.lang = savedLocale;
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  // Follow OS prefers-color-scheme live when preference is "system"
  useEffect(() => {
    if (themePreference !== "system" || typeof window === "undefined" || !window.matchMedia) {
      return;
    }
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => {
      const nextResolved: ResolvedTheme = mq.matches ? "dark" : "light";
      setResolvedTheme(nextResolved);
      applyThemeToDocument("system", nextResolved);
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [themePreference]);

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

  const setThemePreference = useCallback((pref: ThemePreference) => {
    const resolved = resolveThemeFromPreference(pref);
    setThemePrefState(pref);
    setResolvedTheme(resolved);
    applyThemeToDocument(pref, resolved);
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
    const existing = toastTimersRef.current.get(id);
    if (existing) {
      clearTimeout(existing);
      toastTimersRef.current.delete(id);
    }
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const pushToast = useCallback((toast: Omit<ToastMessage, "id">) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev.slice(-3), { ...toast, id }]);
    const timer = setTimeout(() => {
      toastTimersRef.current.delete(id);
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 4500);
    toastTimersRef.current.set(id, timer);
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
    clearApiGetCache();
    setUser(u);
    setAuthLoading(false);
  }, []);

  const logout = useCallback(async () => {
    await logoutAccount();
    clearApiGetCache();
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

  const contextValue = useMemo<AppContextValue>(
    () => ({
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
      pushToast,
      dismissToast,
    }),
    [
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
      reducedMotionOverride,
      themePreference,
      resolvedTheme,
      setThemePreference,
      toggleTheme,
      locale,
      setLocale,
      toggleLocale,
      t,
      pushToast,
      dismissToast,
    ]
  );

  return (
    <MotionConfig reducedMotion={reducedMotionOverride ? "always" : "user"}>
      <AppContext.Provider value={contextValue}>
        {children}

        {/* Layer 3 Floating Liquid Glass Toast Stack with AnimatePresence Exit Animation */}
        <div
          aria-live="polite"
          className="pointer-events-none fixed right-4 bottom-4 z-50 flex w-[min(92vw,23rem)] flex-col gap-2"
        >
          <AnimatePresence mode="popLayout">
            {toasts.map((toast) => (
              <motion.div
                key={toast.id}
                layout="position"
                initial={reducedMotionOverride ? false : { opacity: 0, y: 12, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={reducedMotionOverride ? undefined : { opacity: 0, x: 16, scale: 0.96 }}
                transition={{ duration: 0.16, ease: [0.32, 0.72, 0, 1] }}
                role="status"
                className="liquid-glass-floating pointer-events-auto flex items-start gap-3 rounded-[14px] px-4 py-3 text-xs"
              >
                <span className="mt-0.5 shrink-0">
                  {toast.tone === "success" ? (
                    <CheckCircle2 className="h-4 w-4 text-[var(--status-valid)]" aria-hidden="true" />
                  ) : toast.tone === "error" ? (
                    <ShieldAlert className="h-4 w-4 text-[var(--status-invalid)]" aria-hidden="true" />
                  ) : (
                    <Info className="h-4 w-4 text-[var(--accent-text)]" aria-hidden="true" />
                  )}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-[13px] font-semibold text-[var(--text-primary)]">
                    {toast.title}
                  </p>
                  {toast.description && (
                    <p className="mt-0.5 leading-relaxed text-[var(--text-secondary)]">
                      {toast.description}
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => dismissToast(toast.id)}
                  aria-label="Dismiss notification"
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </AppContext.Provider>
    </MotionConfig>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error("useApp must be used within AppProvider");
  }
  return ctx;
}
