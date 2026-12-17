"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import {
  Cpu,
  FileSignature,
  KeyRound,
  Layers,
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  ScrollText,
  Settings,
  ShieldCheck,
  X,
} from "lucide-react";
import { useApp } from "@/components/providers/app-provider";
import { SecureSignMark } from "@/components/crypto-art/securesign-mark";
import { ControlsBar } from "@/components/layout/controls-bar";
import { RollingNumber } from "@/components/motion/rolling-number";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils/format";
import {
  APPLE_EASE,
  EXIT_FAST,
  INSTANT_TRANSITION,
  SPRING_MORPH,
  SPRING_SNAPPY,
  useMotionAllowed,
} from "@/lib/motion/presets";

interface NavItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

/**
 * Apple Pro Collapsible macOS Liquid Glass Sidebar (lg: >= 1024px)
 * + Floating Top Command Bar + Mobile Slide-Over Sheet (< 1024px).
 * Follows sidebars.md: max 2 hierarchy levels, no critical actions at bottom edge.
 */
export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout, localVaultKeys, locale, t } = useApp();
  const isEn = locale === "en";
  const motionAllowed = useMotionAllowed();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const navGroups: Array<{ title: string; items: NavItem[] }> = [
    {
      title: isEn ? "Workspace" : "Ruang Kerja",
      items: [
        { href: "/dashboard", label: t.nav.dashboard, icon: LayoutDashboard },
        { href: "/keys", label: t.nav.keys, icon: KeyRound },
        { href: "/signing", label: t.nav.signing, icon: FileSignature },
        { href: "/verification", label: t.nav.verification, icon: ShieldCheck },
      ],
    },
    {
      title: isEn ? "Inspection" : "Inspeksi",
      items: [
        { href: "/inspector", label: t.nav.inspector, icon: Cpu },
        { href: "/history", label: t.nav.history, icon: ScrollText },
        { href: "/modules", label: t.nav.modules, icon: Layers },
      ],
    },
    {
      title: isEn ? "Account" : "Akun",
      items: [{ href: "/settings", label: t.nav.settings, icon: Settings }],
    },
  ];

  const allItems = navGroups.flatMap((g) => g.items);
  const activeItem = allItems.find(
    (item) => pathname === item.href || pathname.startsWith(item.href + "/")
  );

  const handleLogout = async () => {
    await logout();
    setMobileOpen(false);
    router.push("/login");
  };

  return (
    <div className="flex min-h-screen w-full text-[var(--text-primary)]">
      {/* DESKTOP / LAPTOP (lg >= 1024px): Layer 2 Collapsible macOS Liquid Glass Sidebar */}
      <motion.aside
        aria-label="Primary navigation"
        initial={false}
        animate={{ width: collapsed ? 76 : 248 }}
        transition={
          motionAllowed ? { duration: 0.26, ease: APPLE_EASE } : INSTANT_TRANSITION
        }
        className="liquid-glass-functional sticky top-0 z-30 hidden h-screen shrink-0 flex-col border-r lg:flex"
      >
        {/* Sidebar Top Brand & Collapse Control */}
        <div className="flex h-14 items-center justify-between gap-2 border-b border-[var(--border-subtle)] px-3.5">
          <Link
            href="/"
            className={cn(
              "flex min-w-0 items-center gap-2.5 rounded-[10px] py-1 transition-opacity hover:opacity-90",
              collapsed && "justify-center"
            )}
          >
            <SecureSignMark className="h-8 w-8" />
            {!collapsed && (
              <div className="min-w-0">
                <span className="block truncate text-sm font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
                  SecureSign
                </span>
                <span className="block truncate font-mono text-[11px] text-[var(--text-muted)]">
                  SHA-256 · P-256
                </span>
              </div>
            )}
          </Link>

          <button
            type="button"
            onClick={() => setCollapsed((prev) => !prev)}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            {collapsed ? (
              <PanelLeftOpen className="h-4 w-4" aria-hidden="true" />
            ) : (
              <PanelLeftClose className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>

        {/* Sidebar Navigation Groups (Max 2 levels, Shared Element active pill) */}
        <nav className="flex-1 space-y-5 overflow-y-auto px-2.5 py-4">
          {navGroups.map((group) => (
            <div key={group.title} className="space-y-1">
              {!collapsed && (
                <p className="px-2.5 pb-1 text-[11px] font-medium tracking-wide text-[var(--text-muted)]">
                  {group.title}
                </p>
              )}
              {group.items.map((item) => {
                const Icon = item.icon;
                const active =
                  pathname === item.href || pathname.startsWith(item.href + "/");
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    title={collapsed ? item.label : undefined}
                    className={cn(
                      "relative flex min-h-10 items-center gap-2.5 rounded-[10px] px-2.5 text-[13px] font-medium transition-colors",
                      collapsed && "justify-center px-0",
                      active
                        ? "text-[var(--text-primary)]"
                        : "text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]/70 hover:text-[var(--text-primary)]"
                    )}
                  >
                    {active && (
                      <motion.span
                        layoutId="sidebar-active-pill"
                        transition={motionAllowed ? SPRING_SNAPPY : INSTANT_TRANSITION}
                        aria-hidden="true"
                        className="absolute inset-0 overflow-hidden rounded-[10px] border border-[var(--border-default)] bg-[var(--bg-surface)] shadow-[0_1px_3px_rgba(0,0,0,0.14)]"
                      >
                        <span
                          className="absolute inset-y-2 left-0 w-[2.5px] rounded-r-full bg-[var(--accent-fill)]"
                        />
                      </motion.span>
                    )}
                    <Icon
                      className={cn(
                        "relative z-10 h-4 w-4 shrink-0",
                        active ? "text-[var(--accent-text)]" : "text-[var(--text-muted)]"
                      )}
                      aria-hidden="true"
                    />
                    {!collapsed && (
                      <span className="relative z-10 truncate">{item.label}</span>
                    )}
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>
      </motion.aside>

      {/* RIGHT: Top Command Bar + Main Workspace */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Layer 2: Floating Liquid Glass Top Command Bar */}
        <header className="liquid-glass-functional sticky top-0 z-20 flex h-14 items-center justify-between gap-3 border-b px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-2.5">
            {/* Mobile Menu Trigger (>= 44x44 px hit region) */}
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label={t.common.openMenu}
              aria-expanded={mobileOpen}
              className="flex h-11 w-11 items-center justify-center rounded-[10px] text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-subtle)] lg:hidden cursor-pointer"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>

            <Link href="/" className="flex items-center gap-2 lg:hidden">
              <SecureSignMark className="h-7 w-7" />
              <span className="text-sm font-semibold tracking-[-0.02em]">SecureSign</span>
            </Link>

            <span className="hidden text-sm font-semibold tracking-[-0.01em] text-[var(--text-primary)] lg:inline">
              {activeItem?.label ?? "SecureSign"}
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
            {/* Morphing Local Web Crypto / RAM Vault Trust Pill */}
            <motion.div
              layout={motionAllowed ? true : undefined}
              transition={motionAllowed ? SPRING_MORPH : INSTANT_TRANSITION}
              className="hidden items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs md:inline-flex"
            >
              <span
                className="h-2 w-2 rounded-full bg-[var(--status-valid)]"
                aria-hidden="true"
              />
              <span className="font-medium text-[var(--text-secondary)]">
                Web Crypto
              </span>
              {localVaultKeys.length > 0 && (
                <>
                  <span aria-hidden="true" className="text-[var(--border-strong)]">
                    ·
                  </span>
                  <Link
                    href="/keys"
                    className="inline-flex items-center gap-1 font-mono text-xs font-medium text-[var(--accent-text)] hover:underline"
                  >
                    <RollingNumber value={localVaultKeys.length} />
                    <span>{t.nav.inRam}</span>
                  </Link>
                </>
              )}
            </motion.div>

            <ControlsBar compact layoutPrefix="topbar" />

            {user ? (
              <div className="hidden items-center gap-2 sm:flex">
                <Link
                  href="/settings"
                  className="max-w-[140px] truncate rounded-[9px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--border-default)]"
                >
                  {user.full_name}
                </Link>
                <button
                  type="button"
                  onClick={() => void handleLogout()}
                  aria-label={t.common.logout}
                  title={t.common.logout}
                  className="flex h-9 w-9 items-center justify-center rounded-[9px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] transition-colors hover:border-[var(--status-invalid-border)] hover:text-[var(--status-invalid)] cursor-pointer"
                >
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            ) : (
              <Link href="/login" className="hidden sm:inline-flex">
                <Button variant="primary" size="sm" leftIcon={<LogIn className="h-3.5 w-3.5" />}>
                  {t.common.signIn}
                </Button>
              </Link>
            )}
          </div>
        </header>

        {/* Main Workspace Canvas */}
        <main className="mx-auto w-full max-w-[1380px] flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <motion.div
            key={pathname}
            initial={motionAllowed ? { opacity: 0, y: 4 } : false}
            animate={{ opacity: 1, y: 0 }}
            transition={
              motionAllowed ? { duration: 0.16, ease: APPLE_EASE } : INSTANT_TRANSITION
            }
            className="w-full"
          >
            {children}
          </motion.div>
        </main>
      </div>

      {/* MOBILE (< 1024px): Slide-Over Liquid Glass Sheet with AnimatePresence Exit */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 flex lg:hidden" role="dialog" aria-modal="true" aria-label="Navigation menu">
            <motion.div
              initial={motionAllowed ? { opacity: 0 } : false}
              animate={{ opacity: 1 }}
              exit={motionAllowed ? { opacity: 0 } : undefined}
              transition={motionAllowed ? EXIT_FAST : INSTANT_TRANSITION}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 bg-[var(--dialog-backdrop)] backdrop-blur-sm"
              aria-hidden="true"
            />
            <motion.div
              initial={motionAllowed ? { x: "-100%" } : false}
              animate={{ x: 0 }}
              exit={motionAllowed ? { x: "-100%" } : undefined}
              transition={
                motionAllowed ? { duration: 0.24, ease: APPLE_EASE } : INSTANT_TRANSITION
              }
              className="liquid-glass-floating relative z-10 flex h-full w-[min(84vw,300px)] flex-col border-r"
            >
              <div className="flex h-14 items-center justify-between border-b border-[var(--border-subtle)] px-4">
                <Link
                  href="/"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2.5"
                >
                  <SecureSignMark className="h-7 w-7" />
                  <span className="text-sm font-semibold tracking-[-0.02em]">SecureSign</span>
                </Link>
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label={t.common.closeMenu}
                  className="flex h-11 w-11 items-center justify-center rounded-[10px] text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] cursor-pointer"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>

              <nav className="flex-1 space-y-5 overflow-y-auto p-3">
                {navGroups.map((group) => (
                  <div key={group.title} className="space-y-1">
                    <p className="px-3 pb-1 text-xs font-medium text-[var(--text-muted)]">
                      {group.title}
                    </p>
                    {group.items.map((item) => {
                      const Icon = item.icon;
                      const active =
                        pathname === item.href || pathname.startsWith(item.href + "/");
                      return (
                        <Link
                          key={item.href}
                          href={item.href}
                          onClick={() => setMobileOpen(false)}
                          aria-current={active ? "page" : undefined}
                          className={cn(
                            "flex min-h-11 items-center gap-3 rounded-[10px] px-3 text-sm font-medium transition-colors",
                            active
                              ? "border border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-primary)]"
                              : "text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]"
                          )}
                        >
                          <Icon
                            className={cn(
                              "h-4 w-4 shrink-0",
                              active ? "text-[var(--accent-text)]" : "text-[var(--text-muted)]"
                            )}
                            aria-hidden="true"
                          />
                          <span>{item.label}</span>
                        </Link>
                      );
                    })}
                  </div>
                ))}
              </nav>

              <div className="border-t border-[var(--border-subtle)] p-4">
                {user ? (
                  <div className="space-y-2.5">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-[var(--text-primary)]">
                        {user.full_name}
                      </p>
                      <p className="truncate font-mono text-xs text-[var(--text-muted)]">
                        {user.email}
                      </p>
                    </div>
                    <Button
                      variant="destructive"
                      size="md"
                      className="w-full"
                      leftIcon={<LogOut className="h-4 w-4" />}
                      onClick={() => void handleLogout()}
                    >
                      {t.common.logout}
                    </Button>
                  </div>
                ) : (
                  <Link href="/login" onClick={() => setMobileOpen(false)} className="block">
                    <Button variant="primary" size="md" className="w-full">
                      {t.common.signIn}
                    </Button>
                  </Link>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
