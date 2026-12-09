"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Cpu, Lock, ShieldCheck, Sparkles } from "lucide-react";
import { useApp } from "@/components/providers/app-provider";
import { GlassNavbar } from "@/components/layout/arcade-navbar";
import { PixelBackground } from "@/components/art/pixel-background";
import { PixelDocumentArt, PixelKeyArt, PixelShieldMark } from "@/components/art/pixel-icons";
import { VoxelBlockText } from "@/components/art/securesign-block-wordmark";
import { FeaturedMissionCarousel } from "@/components/dashboard/featured-mission-carousel";
import {
  DigitalSecurityOverview,
  ModuleRoomsStrip,
} from "@/components/dashboard/game-platform-sections";
import { GlassButton } from "@/components/ui/arcade-button";
import { GlassCard, type ArcadeAccent } from "@/components/ui/arcade-card";
import { PixelBadge } from "@/components/ui/pixel-badge";

export default function LandingPage() {
  const { t } = useApp();

  const stageProps = [
    "/images/props/voxel-key.png",
    "/images/props/voxel-document-seal.png",
    "/images/props/voxel-shield-portal.png",
  ];
  const stageAccents: ArcadeAccent[] = ["gold", "lime", "cyan"];

  return (
    <div className="relative isolate min-h-screen text-[var(--text-primary)]">
      <PixelBackground variant="subtle" />
      <GlassNavbar />

      <main className="relative z-10">
        {/* HERO SECTION — CINEMATIC 3D VOXEL ADVENTURE WORLD + MULTI-SIZE TRANSPARENT CHARACTERS */}
        <section className="relative isolate overflow-hidden border-b border-[var(--glass-border)] pt-8 pb-16 sm:pt-12 sm:pb-20">
          <PixelBackground variant="hero" />

          <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid items-center gap-8 lg:grid-cols-12">
              {/* Left Column — Luxury Crystal Glass Hero Card */}
              <div className="lg:col-span-6">
                <div className="glass-crystal space-y-5 rounded-[2rem] p-6 sm:p-8">
                  <div className="relative z-10 space-y-5">
                    <div className="flex flex-wrap items-center gap-2">
                      <PixelBadge tone="lime" pixel>
                        {t.landing.badge}
                      </PixelBadge>
                      <PixelBadge tone="cyan">{t.common.cryptoTag}</PixelBadge>
                    </div>

                    <div className="glass-surface-subtle rounded-2xl p-4 sm:p-5">
                      <VoxelBlockText
                        text={`${t.landing.heroTitlePrefix}\n${t.landing.heroTitleAccent}`}
                        as="h1"
                        size="page"
                        tone="crystal"
                        align="left"
                        accentFromIndex={t.landing.heroTitlePrefix.length + 1}
                        maxCharsPerLine={18}
                      />

                      <p className="mt-3 max-w-xl text-base leading-relaxed text-[var(--text-secondary)] sm:text-lg">
                        {t.landing.heroSubtitle}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 pt-1">
                      <Link href="/register">
                        <GlassButton
                          variant="lime"
                          size="lg"
                          pixelText
                          rightIcon={<ArrowRight className="h-4 w-4" />}
                        >
                          {t.landing.ctaPrimary}
                        </GlassButton>
                      </Link>
                      <Link href="#features">
                        <GlassButton variant="secondary" size="lg" pixelText>
                          {t.landing.ctaSecondary}
                        </GlassButton>
                      </Link>
                      <Link href="/verification">
                        <GlassButton variant="purple" size="lg">
                          {t.landing.ctaVerify}
                        </GlassButton>
                      </Link>
                    </div>

                    <div className="grid grid-cols-3 gap-2.5 pt-1 sm:gap-3">
                      <GlassCard variant="soft" accent="lime" pixelCorners={false} className="p-3 sm:p-3.5">
                        <span className="font-pixel-label block text-[8px] sm:text-[9px] text-[var(--status-valid)]">
                          {t.landing.statPrivateKey}
                        </span>
                        <span className="mt-1 block font-display-heading text-sm font-bold text-[var(--text-primary)] sm:text-base">
                          {t.landing.statPrivateKeyVal}
                        </span>
                      </GlassCard>
                      <GlassCard variant="soft" accent="cyan" pixelCorners={false} className="p-3 sm:p-3.5">
                        <span className="font-pixel-label block text-[8px] sm:text-[9px] text-[var(--accent-cyan)]">
                          {t.landing.statDocs}
                        </span>
                        <span className="mt-1 block font-display-heading text-sm font-bold text-[var(--text-primary)] sm:text-base">
                          {t.landing.statDocsVal}
                        </span>
                      </GlassCard>
                      <GlassCard variant="soft" accent="gold" pixelCorners={false} className="p-3 sm:p-3.5">
                        <span className="font-pixel-label block text-[8px] sm:text-[9px] text-[var(--accent-gold)]">
                          {t.landing.statSig}
                        </span>
                        <span className="mt-1 block font-display-heading text-sm font-bold text-[var(--text-primary)] sm:text-base">
                          {t.landing.statSigVal}
                        </span>
                      </GlassCard>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Column — Clean Symbolic 3D Cryptographic Objects Diorama (Zero extra mascots) */}
              <div className="relative flex flex-col items-center justify-center lg:col-span-6">
                <div className="relative flex w-full max-w-xl flex-col items-center pt-4">
                  <div
                    aria-hidden="true"
                    className="animate-portal-pulse pointer-events-none absolute top-8 h-72 w-72 rounded-full opacity-50 blur-3xl"
                    style={{
                      background:
                        "radial-gradient(circle at 35% 35%, rgba(69,221,245,0.42), rgba(201,243,74,0.24) 55%, transparent 74%)",
                    }}
                  />

                  <div className="relative z-10 flex w-full items-end justify-center gap-2 pb-4">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/props/voxel-key.png"
                      alt="3D Golden Cryptographic Key"
                      className="animate-float-tilt hidden h-36 w-36 object-contain drop-shadow-[0_18px_22px_rgba(3,6,18,0.46)] sm:block md:h-40 md:w-40"
                    />
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/props/voxel-shield-portal.png"
                      alt="3D Verification Shield Portal"
                      className="animate-float-gentle relative z-20 h-56 w-56 object-contain drop-shadow-[0_22px_28px_rgba(3,6,18,0.52)] sm:h-64 sm:w-64"
                    />
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/props/voxel-document-seal.png"
                      alt="3D Digital Document and Seal"
                      className="animate-float-bob hidden h-36 w-36 object-contain drop-shadow-[0_18px_22px_rgba(3,6,18,0.46)] sm:block md:h-40 md:w-40"
                    />
                  </div>

                  {/* Frosted Glass Cryptographic Terrace underneath symbolic objects */}
                  <div className="glass-surface-elevated relative z-10 grid w-full grid-cols-3 gap-2.5 rounded-2xl p-3">
                    <div className="glass-surface-subtle flex items-center gap-2 rounded-xl px-2.5 py-2">
                      <PixelKeyArt className="h-6 w-6 shrink-0" />
                      <div className="min-w-0 leading-tight">
                        <span className="block truncate font-pixel-label text-[8px] text-[var(--accent-gold)]">
                          .SSKEY
                        </span>
                        <span className="block truncate font-mono text-[10px] text-[var(--text-secondary)]">
                          AES-GCM
                        </span>
                      </div>
                    </div>
                    <div className="glass-surface-subtle flex items-center gap-2 rounded-xl px-2.5 py-2">
                      <PixelDocumentArt className="h-6 w-6 shrink-0" />
                      <div className="min-w-0 leading-tight">
                        <span className="block truncate font-pixel-label text-[8px] text-[var(--accent-cyan)]">
                          SHA-256
                        </span>
                        <span className="block truncate font-mono text-[10px] text-[var(--text-secondary)]">
                          Raw Bytes
                        </span>
                      </div>
                    </div>
                    <div className="glass-surface-subtle flex items-center gap-2 rounded-xl px-2.5 py-2">
                      <PixelShieldMark className="h-6 w-6 shrink-0" />
                      <div className="min-w-0 leading-tight">
                        <span className="block truncate font-pixel-label text-[8px] text-[var(--status-valid)]">
                          {t.status.VALID}
                        </span>
                        <span className="block truncate font-mono text-[10px] text-[var(--text-secondary)]">
                          r || s 64B
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* GAME-PLATFORM CRYSTAL MISSION CAROUSEL + SECURITY OVERVIEW + MODULE ROOMS */}
        <section id="features" className="mx-auto max-w-7xl space-y-12 px-4 py-16 sm:px-6 lg:px-8">
          <div className="glass-surface flex flex-wrap items-center justify-between gap-6 rounded-3xl p-5 sm:p-6">
            <div className="max-w-xl">
              <VoxelBlockText text={t.landing.modulesTitle} as="h2" size="section" tone="cyan" align="left" />
              <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
                {t.landing.modulesSubtitle}
              </p>
            </div>
            <PixelBadge tone="cyan" pixel>
              5 STATIONS · WEB CRYPTO
            </PixelBadge>
          </div>

          <div className="grid items-start gap-6 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <DigitalSecurityOverview summary={null} />
            </div>
            <div className="flex items-start justify-center lg:col-span-8">
              <FeaturedMissionCarousel className="w-full" />
            </div>
          </div>

          <ModuleRoomsStrip />
        </section>

        {/* HOW IT WORKS — 3 CRYSTAL GLASS STAGES WITH FEATURE 3D PROPS + PINK ADVENTURER */}
        <section
          id="how-it-works"
          className="border-t border-[var(--glass-border)] mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8"
        >
          <div className="glass-surface flex flex-wrap items-center justify-between gap-6 rounded-3xl px-5 py-4 sm:px-6">
            <div className="max-w-2xl">
              <VoxelBlockText text={t.landing.howTitle} as="h2" size="section" tone="lime" align="left" />
              <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                {t.landing.howSubtitle}
              </p>
            </div>
            <PixelBadge tone="lime" pixel>
              3 CRYPTO STAGES
            </PixelBadge>
          </div>

          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {t.landing.stages.map((stage, i) => (
              <GlassCard
                key={stage.code}
                variant="crystal"
                accent={stageAccents[i]}
                interactive
                className="p-6"
              >
                <div className="relative z-10 flex items-center justify-between gap-3">
                  <PixelBadge tone={stageAccents[i]} pixel>
                    {stage.code}
                  </PixelBadge>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={stageProps[i]}
                    alt={stage.title}
                    loading="lazy"
                    className="h-18 w-18 object-contain drop-shadow-[0_10px_14px_rgba(3,10,24,0.45)]"
                  />
                </div>
                <div className="glass-surface-subtle relative z-10 mt-4 rounded-xl p-4">
                  <h3 className="font-display-heading text-xl font-bold text-[var(--text-primary)]">
                    {stage.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                    {stage.desc}
                  </p>
                </div>
              </GlassCard>
            ))}
          </div>
        </section>

        {/* CRYPTOGRAPHY SECTION + CRYPTO OWL & CRYSTAL PROP */}
        <section id="cryptography" className="border-y border-[var(--glass-border)] py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="glass-surface flex flex-wrap items-center justify-between gap-6 rounded-3xl p-5 sm:p-6">
              <div className="max-w-xl">
                <VoxelBlockText text={t.landing.cryptoTitle} as="h2" size="section" tone="violet" align="left" />
                <p className="mt-2 text-sm text-[var(--text-secondary)]">
                  {t.landing.cryptoSubtitle}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-4">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/props/voxel-crypto-crystal.png"
                  alt="3D Cryptographic Crystal"
                  loading="lazy"
                  className="h-16 w-16 object-contain drop-shadow-[0_10px_14px_rgba(3,10,24,0.42)]"
                />
                <Link href="/inspector">
                  <GlassButton
                    variant="purple"
                    size="sm"
                    leftIcon={<Cpu className="h-4 w-4" />}
                    pixelText
                  >
                    {t.landing.openCryptoLab}
                  </GlassButton>
                </Link>
              </div>
            </div>

            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {t.landing.cryptoSpecs.map((spec) => (
                <GlassCard key={spec.name} variant="frosted" accent="purple" interactive className="p-5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-sm font-bold text-[var(--accent-cyan)]">
                      {spec.name}
                    </span>
                    <span className="font-mono text-[10px] uppercase text-[var(--accent-gold)]">
                      {spec.role}
                    </span>
                  </div>
                  <p className="mt-2.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                    {spec.detail}
                  </p>
                </GlassCard>
              ))}
            </div>
          </div>
        </section>

        {/* SECURITY PRINCIPLES + CRYSTAL DRAGON */}
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
            <div className="glass-surface space-y-5 rounded-3xl p-6 lg:col-span-6">
              <VoxelBlockText text={t.landing.securityTitle} as="h2" size="section" tone="gold" align="left" />
              <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                {t.landing.securitySubtitle}
              </p>
              <ul className="space-y-3 text-sm text-[var(--text-secondary)]">
                <li className="flex items-start gap-3">
                  <Lock className="mt-0.5 h-4 w-4 shrink-0 text-[var(--status-valid)]" aria-hidden="true" />
                  <span>{t.landing.securityPoints[0]}</span>
                </li>
                <li className="flex items-start gap-3">
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-cyan)]" aria-hidden="true" />
                  <span>{t.landing.securityPoints[1]}</span>
                </li>
                <li className="flex items-start gap-3">
                  <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-gold)]" aria-hidden="true" />
                  <span>{t.landing.securityPoints[2]}</span>
                </li>
              </ul>
            </div>

            <div className="lg:col-span-6">
              <GlassCard variant="crystal" accent="purple" className="p-6">
                <div className="relative z-10 flex items-center justify-between border-b border-[var(--glass-border)] pb-3">
                  <span className="font-pixel-label text-[10px] text-[var(--accent-lime)]">
                    {t.landing.boundaryTitle}
                  </span>
                  <PixelBadge tone="cyan">{t.landing.boundaryBadge}</PixelBadge>
                </div>
                <div className="relative z-10 mt-4 grid gap-4 sm:grid-cols-2">
                  <div className="glass-surface-subtle rounded-xl border-[var(--status-valid)]/45 p-4">
                    <h3 className="font-display-heading text-sm font-bold text-[var(--status-valid)]">
                      {t.landing.boundaryBrowserTitle}
                    </h3>
                    <ul className="mt-2 space-y-1.5 font-mono text-xs text-[var(--text-secondary)]">
                      {t.landing.boundaryBrowserItems.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="glass-surface-subtle rounded-xl border-[var(--accent-blue)]/45 p-4">
                    <h3 className="font-display-heading text-sm font-bold text-[var(--accent-cyan)]">
                      {t.landing.boundaryServerTitle}
                    </h3>
                    <ul className="mt-2 space-y-1.5 font-mono text-xs text-[var(--text-secondary)]">
                      {t.landing.boundaryServerItems.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </GlassCard>
            </div>
          </div>
        </section>

        {/* FINAL CTA + COMPANION DUO */}
        <section className="border-t border-[var(--glass-border)] py-16">
          <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
            <div className="group relative overflow-visible rounded-[2rem] px-6 py-10 sm:px-10">
              <div aria-hidden="true" className="glass-crystal-shell" />
              <div className="relative z-10 flex flex-col items-center">
                <PixelShieldMark className="mb-4 h-14 w-14" />
                <VoxelBlockText
                  text={t.landing.finalCtaTitle}
                  as="h2"
                  size="section"
                  tone="crystal"
                  align="center"
                />
                <p className="mx-auto mt-3 max-w-xl text-sm text-[var(--text-secondary)]">
                  {t.landing.finalCtaSubtitle}
                </p>
                <div className="mt-7 flex flex-wrap justify-center gap-3">
                  <Link href="/register">
                    <GlassButton variant="lime" size="lg" pixelText>
                      {t.landing.finalCtaRegister}
                    </GlassButton>
                  </Link>
                  <Link href="/verification">
                    <GlassButton variant="cyan" size="lg" pixelText>
                      {t.landing.finalCtaVerify}
                    </GlassButton>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="glass-surface relative z-10 rounded-none border-x-0 border-b-0 py-8">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 text-xs text-[var(--text-muted)] sm:flex-row sm:px-6 lg:px-8">
          <div className="flex items-center gap-2.5">
            <PixelShieldMark className="h-6 w-6" />
            <span className="font-display-heading font-bold text-[var(--text-secondary)]">
              {t.common.brand} — {t.common.tagline}
            </span>
          </div>
          <p className="font-mono">SHA-256 · ECDSA P-256 · Web Crypto API · Go + Gin + MySQL</p>
        </div>
      </footer>
    </div>
  );
}
