"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Cpu,
  FileSignature,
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
import { PixelShieldMark } from "@/components/art/pixel-icons";
import { ControlsBar } from "@/components/layout/controls-bar";
import { PixelBadge } from "@/components/ui/pixel-badge";
import { cn } from "@/lib/utils/format";

export function GlassSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout, localVaultKeys, t } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { href: "/dashboard", label: t.nav.dashboard, shortTag: "HUD", icon: LayoutDashboard },
    { href: "/keys", label: t.nav.keys, shortTag: "KEYS", icon: KeyRound },
    { href: "/signing", label: t.nav.signing, shortTag: "SIGN", icon: FileSignature },
    { href: "/verification", label: t.nav.verification, shortTag: "GATE", icon: ShieldCheck },
    { href: "/inspector", label: t.nav.inspector, shortTag: "LAB", icon: Cpu },
    { href: "/history", label: t.nav.history, shortTag: "LOG", icon: ScrollText },
    { href: "/settings", label: t.nav.settings, shortTag: "CFG", icon: Settings },
  ];

  const handleLogout = async () => {
    await logout();
    router.push("/login");
  };

  const renderMenu = (onNavigate?: () => void) => (
    <div className="glass-surface flex h-full flex-col justify-between rounded-none border-y-0 border-l-0 p-4">
      <div>
        <Link
          href="/"
          onClick={onNavigate}
          className="glass-surface-subtle mb-4 flex items-center gap-3 rounded-xl p-3 transition-colors hover:border-[var(--accent-cyan)]"
        >
          <PixelShieldMark className="h-8 w-8 shrink-0" />
          <div className="min-w-0 leading-none">
            <span className="block font-display-heading text-base font-extrabold tracking-wider text-[var(--text-primary)]">
              SECURE<span className="text-[var(--accent-cyan)]">SIGN</span>
            </span>
            <span className="mt-1 block font-mono text-[10px] text-[var(--text-muted)]">
              PIXEL GLASS CRYPTO
            </span>
          </div>
        </Link>

        <div className="mb-5 flex justify-center">
          <ControlsBar />
        </div>

        <p className="mb-2.5 px-2 font-pixel-label text-[10px] uppercase text-[var(--accent-violet)]">
          {t.nav.commandMenu}
        </p>

        <nav aria-label="Dashboard navigation" className="space-y-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href || pathname.startsWith(item.href + "/");
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onNavigate}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "group flex items-center justify-between rounded-xl border px-3 py-2.5 text-sm font-semibold transition-all",
                  active
                    ? "border-[#E5FF94] bg-[#C9F34A] text-[#070B18] shadow-[0_6px_18px_rgba(201,243,74,0.28)]"
                    : "border-[var(--glass-border)] bg-[var(--bg-secondary)]/45 text-[var(--text-secondary)] hover:border-[var(--accent-cyan)] hover:bg-[var(--bg-elevated)]/70 hover:text-[var(--text-primary)]"
                )}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <span
                    aria-hidden="true"
                    className={cn(
                      "font-mono text-xs font-bold",
                      active ? "text-[#070B18]" : "text-[var(--accent-cyan)] opacity-0 group-hover:opacity-100"
                    )}
                  >
                    ▶
                  </span>
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span className="truncate font-display-heading tracking-wide">{item.label}</span>
                </span>
                <span
                  className={cn(
                    "font-mono text-[10px] uppercase",
                    active ? "text-[#070B18]/80" : "text-[var(--text-muted)]"
                  )}
                >
                  {item.shortTag}
                </span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="mt-6 space-y-3 border-t border-[var(--glass-border)] pt-4">
        <div className="glass-surface-subtle rounded-xl p-3">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-[10px] uppercase text-[var(--text-muted)]">
              {t.nav.localVault}
            </span>
            <PixelBadge tone={localVaultKeys.length > 0 ? "lime" : "neutral"}>
              {localVaultKeys.length} {t.nav.inRam}
            </PixelBadge>
          </div>
          <p className="mt-1.5 text-[11px] leading-relaxed text-[var(--text-secondary)]">
            {t.nav.vaultNote}
          </p>
        </div>

        {user ? (
          <div className="glass-surface-subtle rounded-xl p-3">
            <div className="truncate font-display-heading text-sm font-bold text-[var(--text-primary)]">
              {user.full_name}
            </div>
            <div className="truncate font-mono text-[11px] text-[var(--text-secondary)]">
              {user.email}
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg border border-[var(--status-invalid)]/55 bg-[var(--status-invalid-bg)] px-3 py-1.5 text-xs font-semibold text-[var(--status-invalid)] hover:opacity-90 cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              {t.common.logout}
            </button>
          </div>
        ) : (
          <Link
            href="/login"
            onClick={onNavigate}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-[var(--accent-cyan)] bg-[var(--bg-elevated)]/60 px-3 py-2.5 font-display-heading text-xs font-bold uppercase tracking-wider text-[var(--accent-cyan)] hover:opacity-90"
          >
            <LogIn className="h-4 w-4" aria-hidden="true" />
            {t.nav.playerAccess}
          </Link>
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile top bar */}
      <div className="glass-surface sticky top-0 z-40 flex h-14 items-center justify-between rounded-none border-x-0 border-t-0 px-4 lg:hidden">
        <Link href="/dashboard" className="flex items-center gap-2">
          <PixelShieldMark className="h-7 w-7" />
          <span className="font-display-heading text-base font-extrabold tracking-wide text-[var(--text-primary)]">
            SECURE<span className="text-[var(--accent-cyan)]">SIGN</span>
          </span>
        </Link>
        <div className="flex items-center gap-2">
          <ControlsBar compact />
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? t.common.closeMenu : t.common.openMenu}
            className="glass-surface-subtle flex h-9 w-9 items-center justify-center rounded-lg text-[var(--text-primary)] cursor-pointer"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-72 max-w-[85vw] overflow-y-auto shadow-2xl">
            {renderMenu(() => setMobileOpen(false))}
          </aside>
        </div>
      )}

      {/* Desktop persistent glass sidebar */}
      <aside className="hidden w-70 shrink-0 lg:block">
        <div className="sticky top-0 h-screen overflow-y-auto">{renderMenu()}</div>
      </aside>
    </>
  );
}

export const ArcadeSidebar = GlassSidebar;
