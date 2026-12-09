"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { motion, useReducedMotion } from "motion/react";
import {
  ArrowLeft,
  Cpu,
  FileSignature,
  FolderOpen,
  KeyRound,
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  ScrollText,
  Settings,
  ShieldCheck,
  X,
} from "lucide-react";
import { useApp } from "@/components/providers/app-provider";
import { PixelBackground } from "@/components/art/pixel-background";
import { PixelShieldMark } from "@/components/art/pixel-icons";
import { SecureSignBlockWordmark } from "@/components/art/securesign-block-wordmark";
import { ControlsBar } from "@/components/layout/controls-bar";
import { GlassButton } from "@/components/ui/arcade-button";
import { PixelBadge } from "@/components/ui/pixel-badge";
import { cn } from "@/lib/utils/format";

/**
 * Game-Platform Horizontal Glass Navbar Layout for all Dashboard & Module pages.
 * Gives desktop the full 3-column width (Left Security Overview | Center Mission Carousel | Right Mission Feed)
 * while keeping every SecureSign station 1 click away on both desktop and mobile.
 */
export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout, localVaultKeys, playSound, t } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);
  const reduceMotion = useReducedMotion();

  const navItems = [
    { href: "/dashboard", label: t.nav.dashboard, icon: LayoutDashboard },
    { href: "/modules", label: t.nav.modules, icon: FolderOpen },
    { href: "/keys", label: t.nav.keys, icon: KeyRound },
    { href: "/signing", label: t.nav.signing, icon: FileSignature },
    { href: "/verification", label: t.nav.verification, icon: ShieldCheck },
    { href: "/inspector", label: t.nav.inspector, icon: Cpu },
    { href: "/history", label: t.nav.history, icon: ScrollText },
    { href: "/settings", label: t.nav.settings, icon: Settings },
  ];

  const handleLogout = async () => {
    await logout();
    router.push("/login");
  };

  const handleBack = () => {
    playSound("navigate");
    if (typeof window !== "undefined" && window.history.length > 1) {
      router.back();
    } else {
      router.push(pathname === "/dashboard" ? "/" : "/dashboard");
    }
  };

  return (
    <div className="relative isolate min-h-screen flex flex-col">
      <PixelBackground variant="subtle" />

      {/* TOP — Full-Width Horizontal Glass Navigation */}
      <header className="glass-surface sticky top-0 z-40 rounded-none border-x-0 border-t-0">
        <div className="mx-auto flex h-16 max-w-[1600px] items-center justify-between gap-1.5 px-2.5 sm:gap-2 sm:px-5 lg:px-6">
          {/* Left: Minimalist Back Pill + Logo + Descriptor */}
          <div className="flex min-w-0 items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleBack}
              aria-label={t.common.prev}
              title={t.common.prev}
              className="glass-surface-subtle inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-[var(--text-primary)] transition-transform hover:-translate-x-0.5"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            </button>

            <Link href="/" className="flex min-w-0 items-center gap-1.5 sm:gap-2 shrink-0 group">
              <PixelShieldMark className="h-6 w-6 sm:h-9 sm:w-9 transition-transform group-hover:scale-105" />
              <div className="leading-none">
                <SecureSignBlockWordmark
                  size="brand"
                  as="span"
                  align="left"
                  className="max-w-[104px] sm:max-w-none"
                />
                <span className="mt-0.5 hidden sm:block font-mono text-[9px] sm:text-[10px] tracking-wider text-[var(--text-muted)]">
                  {t.common.cryptoTag}
                </span>
              </div>
            </Link>
          </div>

          {/* Center: Horizontal Station Links with Smooth Sliding Active Pill */}
          <nav aria-label="Dashboard navigation" className="hidden items-center gap-0.5 xl:flex">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href || pathname.startsWith(item.href + "/");
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => playSound("navigate")}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "relative inline-flex items-center gap-1 whitespace-nowrap rounded-lg px-2 py-1.5 text-[11px] font-semibold transition-colors duration-200 2xl:gap-1.5 2xl:px-2.5 2xl:text-xs",
                    active
                      ? "text-[#070B18]"
                      : "text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)]/45 hover:text-[var(--text-primary)]"
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="dashboard-active-nav"
                      transition={
                        reduceMotion
                          ? { duration: 0 }
                          : { type: "spring", stiffness: 380, damping: 32, mass: 0.8 }
                      }
                      aria-hidden="true"
                      className="absolute inset-0 -z-10 rounded-lg bg-[#C9F34A] shadow-[0_4px_14px_rgba(201,243,74,0.28)]"
                    />
                  )}
                  <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Right: ID/EN + Sound + Theme + Account */}
          <div className="hidden shrink-0 items-center gap-1.5 md:flex">
            <ControlsBar />
            {localVaultKeys.length > 0 && (
              <PixelBadge tone="lime" className="hidden 2xl:inline-flex">
                {localVaultKeys.length} {t.nav.inRam}
              </PixelBadge>
            )}
            {user ? (
              <div className="flex items-center gap-1.5">
                <Link
                  href="/settings"
                  className="glass-surface-subtle hidden max-w-[128px] truncate rounded-lg px-2 py-1.5 font-mono text-[11px] font-semibold text-[var(--text-primary)] hover:border-[var(--accent-cyan)] 2xl:inline-block"
                >
                  {user.full_name}
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  aria-label={t.common.logout}
                  title={t.common.logout}
                  className="glass-surface-subtle flex h-8 w-8 items-center justify-center rounded-lg text-[var(--status-invalid)] hover:border-[var(--status-invalid)] cursor-pointer"
                >
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            ) : (
              <Link href="/login">
                <GlassButton variant="cyan" size="sm" leftIcon={<LogIn className="h-3.5 w-3.5" />}>
                  {t.common.signIn}
                </GlassButton>
              </Link>
            )}

            {/* Compact menu trigger on tablet/laptop below xl */}
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-label={mobileOpen ? t.common.closeMenu : t.common.openMenu}
              className="glass-surface-subtle flex h-8 w-8 items-center justify-center rounded-lg text-[var(--text-primary)] xl:hidden cursor-pointer"
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>

          {/* Mobile Controls */}
          <div className="flex shrink-0 items-center gap-1.5 md:hidden">
            <ControlsBar compact />
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-label={mobileOpen ? t.common.closeMenu : t.common.openMenu}
              className="glass-surface-subtle flex h-8 w-8 items-center justify-center rounded-lg text-[var(--text-primary)] cursor-pointer"
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Mobile / Tablet Drawer */}
        {mobileOpen && (
          <div className="border-t border-[var(--glass-border)] bg-[var(--bg-secondary)]/95 px-4 py-4 backdrop-blur-xl xl:hidden">
            <nav aria-label="Mobile dashboard navigation" className="grid gap-1.5 sm:grid-cols-2">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = pathname === item.href || pathname.startsWith(item.href + "/");
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex items-center gap-2.5 rounded-xl border px-3 py-2.5 text-sm font-semibold",
                      active
                        ? "border-[#E5FF94] bg-[#C9F34A] text-[#070B18]"
                        : "border-[var(--glass-border)] bg-[var(--bg-surface)]/45 text-[var(--text-secondary)]"
                    )}
                  >
                    <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--glass-border)] pt-3">
              {user ? (
                <>
                  <span className="font-mono text-xs text-[var(--text-secondary)]">
                    {user.full_name} ({user.email})
                  </span>
                  <GlassButton variant="danger" size="sm" onClick={handleLogout}>
                    {t.common.logout}
                  </GlassButton>
                </>
              ) : (
                <Link href="/login" onClick={() => setMobileOpen(false)} className="w-full">
                  <GlassButton variant="cyan" size="sm" className="w-full">
                    {t.nav.playerAccess}
                  </GlassButton>
                </Link>
              )}
            </div>
          </div>
        )}
      </header>

      <main className="relative z-10 mx-auto w-full max-w-[1600px] flex-1 px-4 py-6 sm:px-6 lg:px-8">
        <motion.div
          key={pathname}
          initial={reduceMotion ? false : { opacity: 0, y: 12, scale: 0.992 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={
            reduceMotion
              ? { duration: 0 }
              : { duration: 0.34, ease: [0.22, 1, 0.36, 1] }
          }
          className="w-full will-change-[transform,opacity]"
        >
          {children}
        </motion.div>
      </main>
    </div>
  );
}
