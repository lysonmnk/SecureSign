"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { useApp } from "@/components/providers/app-provider";
import { PixelShieldMark } from "@/components/art/pixel-icons";
import { ControlsBar } from "@/components/layout/controls-bar";
import { GlassButton } from "@/components/ui/arcade-button";
import { PixelBadge } from "@/components/ui/pixel-badge";
import { cn } from "@/lib/utils/format";

export function GlassNavbar() {
  const pathname = usePathname();
  const { user, playSound, t } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);

  const publicLinks = [
    { href: "/#how-it-works", label: t.nav.howItWorks },
    { href: "/#features", label: t.nav.modules },
    { href: "/#cryptography", label: t.nav.cryptography },
    { href: "/verification", label: t.nav.verifyGate },
    { href: "/inspector", label: t.nav.cryptoLab },
  ];

  return (
    <header className="glass-surface sticky top-0 z-40 rounded-none border-x-0 border-t-0">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-3 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2 group shrink-0">
          <PixelShieldMark className="h-8 w-8 sm:h-9 sm:w-9 transition-transform group-hover:scale-105" />
          <div className="leading-none">
            <span className="font-display-heading text-base sm:text-lg font-extrabold tracking-wide text-[var(--text-primary)]">
              SECURE<span className="text-[var(--accent-cyan)]">SIGN</span>
            </span>
            <span className="mt-0.5 hidden sm:block font-mono text-[10px] tracking-widest text-[var(--text-muted)]">
              {t.common.cryptoTag}
            </span>
          </div>
        </Link>

        <nav aria-label="Primary" className="hidden items-center gap-1 lg:flex">
          {publicLinks.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => playSound("navigate")}
                className={cn(
                  "rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                  active
                    ? "bg-[var(--bg-elevated)] text-[var(--accent-cyan)]"
                    : "text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)]/60 hover:text-[var(--text-primary)]"
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-2.5 md:flex">
          <ControlsBar />
          {user ? (
            <>
              <PixelBadge tone="lime" className="hidden xl:inline-flex">
                {user.full_name}
              </PixelBadge>
              <Link href="/dashboard">
                <GlassButton variant="cyan" size="sm" pixelText>
                  {t.nav.missionControl}
                </GlassButton>
              </Link>
            </>
          ) : (
            <>
              <Link href="/login">
                <GlassButton variant="secondary" size="sm">
                  {t.common.signIn}
                </GlassButton>
              </Link>
              <Link href="/register">
                <GlassButton variant="lime" size="sm" pixelText>
                  {t.nav.enterApp}
                </GlassButton>
              </Link>
            </>
          )}
        </div>

        <div className="flex items-center gap-2 md:hidden">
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

      {mobileOpen && (
        <div className="border-t border-[var(--glass-border)] bg-[var(--bg-secondary)]/95 px-4 py-4 backdrop-blur-xl md:hidden">
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            {publicLinks.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2.5 text-sm font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]"
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="mt-4 flex flex-col gap-2 border-t border-[var(--glass-border)] pt-4">
            {user ? (
              <Link href="/dashboard" onClick={() => setMobileOpen(false)}>
                <GlassButton variant="cyan" className="w-full" pixelText>
                  {t.nav.missionControl}
                </GlassButton>
              </Link>
            ) : (
              <>
                <Link href="/login" onClick={() => setMobileOpen(false)}>
                  <GlassButton variant="secondary" className="w-full">
                    {t.common.signIn}
                  </GlassButton>
                </Link>
                <Link href="/register" onClick={() => setMobileOpen(false)}>
                  <GlassButton variant="lime" className="w-full" pixelText>
                    {t.nav.enterApp}
                  </GlassButton>
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

export const ArcadeNavbar = GlassNavbar;
