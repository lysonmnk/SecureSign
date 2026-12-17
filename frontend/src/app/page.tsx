"use client";

import React from "react";
import Link from "next/link";
import { motion } from "motion/react";
import {
  ArrowRight,
  Cpu,
  FileSignature,
  KeyRound,
  Lock,
  ShieldCheck,
} from "lucide-react";
import { useApp } from "@/components/providers/app-provider";
import { EllipticCurveArt } from "@/components/crypto-art/elliptic-curve-art";
import { SecureSignMark } from "@/components/crypto-art/securesign-mark";
import { ControlsBar } from "@/components/layout/controls-bar";
import { StaggerGroup, StaggerItem } from "@/components/motion/stagger";
import { Button } from "@/components/ui/button";
import { SurfaceCard } from "@/components/ui/card";
import { APPLE_EASE, INSTANT_TRANSITION, useMotionAllowed } from "@/lib/motion/presets";

/**
 * Product Entry Portal (/) — Zero promotional hero, zero mascots.
 * Direct, trustworthy entry into the client-side cryptographic workspace.
 */
export default function ProductEntryPage() {
  const { user, t, locale } = useApp();
  const motionAllowed = useMotionAllowed();
  const isEn = locale === "en";

  const specs = [
    {
      icon: KeyRound,
      label: isEn ? "Private Key" : "Private Key",
      value: isEn ? "Browser Only (.sskey)" : "Lokal di Browser (.sskey)",
      detail: "AES-256-GCM · PBKDF2",
    },
    {
      icon: FileSignature,
      label: isEn ? "Document Digest" : "Hash Dokumen",
      value: "SHA-256 Raw Bytes",
      detail: isEn ? "Zero file upload" : "Tanpa unggah dokumen",
    },
    {
      icon: ShieldCheck,
      label: isEn ? "Digital Signature" : "Tanda Tangan Digital",
      value: "ECDSA P-256",
      detail: "IEEE-P1363 · r || s (64B)",
    },
    {
      icon: Cpu,
      label: isEn ? "Key Identity" : "Identitas Kunci",
      value: "RFC 7638 Thumbprint",
      detail: isEn ? "Canonical JWK SHA-256" : "JWK Kanonis SHA-256",
    },
  ];

  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden text-[var(--text-primary)]">
      {/* Subtle architectural P-256 elliptic curve hairline motif + static Electric Blue & Liquid Spectrum optical halo */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 flex items-center justify-center overflow-hidden"
      >
        <div
          className="absolute h-[420px] w-[620px] rounded-full opacity-25 blur-3xl"
          style={{
            background:
              "radial-gradient(circle at 35% 42%, rgba(61, 93, 255, 0.55), rgba(80, 219, 236, 0.22) 48%, rgba(215, 74, 199, 0.14) 72%, transparent 86%)",
          }}
        />
        <EllipticCurveArt className="relative w-[min(1100px,96vw)] max-w-none text-[var(--text-primary)] opacity-85" />
      </div>

      {/* Minimal Floating Top Command Bar */}
      <header className="liquid-glass-functional sticky top-0 z-20 border-b">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-3 px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <SecureSignMark className="h-8 w-8" />
            <span className="text-sm font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
              SecureSign
            </span>
          </Link>

          <div className="flex items-center gap-2.5">
            <span className="hidden items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1 text-xs font-medium text-[var(--text-secondary)] sm:inline-flex">
              <span className="h-2 w-2 rounded-full bg-[var(--status-valid)]" aria-hidden="true" />
              Web Crypto Local Engine
            </span>
            <ControlsBar compact layoutPrefix="entry" />
          </div>
        </div>
      </header>

      {/* Centered Elevated Product Entry Surface */}
      <main className="relative z-10 mx-auto flex w-full max-w-4xl flex-1 flex-col items-center justify-center px-4 py-12 sm:px-6">
        <motion.div
          initial={motionAllowed ? { opacity: 0, y: 12 } : false}
          animate={{ opacity: 1, y: 0 }}
          transition={motionAllowed ? { duration: 0.3, ease: APPLE_EASE } : INSTANT_TRANSITION}
          className="w-full"
        >
          <SurfaceCard elevated specular className="p-6 sm:p-10">
            <div className="flex flex-col gap-8">
              <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
                <div className="max-w-xl space-y-3">
                  <div className="flex items-center gap-3">
                    <SecureSignMark className="h-10 w-10" />
                    <h1 className="text-2xl font-semibold tracking-[-0.03em] text-[var(--text-primary)] sm:text-3xl">
                      SecureSign
                    </h1>
                  </div>
                  <p className="text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
                    {isEn
                      ? "Client-side digital document signing and cryptographic verification. Original files and private keys never leave your browser."
                      : "Platform penandatanganan digital dan verifikasi keaslian dokumen di sisi klien. Dokumen asli dan private key tidak pernah meninggalkan browser Anda."}
                  </p>
                </div>

                <div className="flex w-full flex-col gap-2.5 sm:w-auto sm:min-w-[210px]">
                  <Link href={user ? "/dashboard" : "/login"} className="block">
                    <Button
                      variant="primary"
                      size="lg"
                      className="w-full"
                      rightIcon={<ArrowRight className="h-4 w-4" />}
                    >
                      {user
                        ? isEn
                          ? "Open Workspace"
                          : "Buka Ruang Kerja"
                        : t.common.signIn}
                    </Button>
                  </Link>
                  <Link href="/verification" className="block">
                    <Button
                      variant="secondary"
                      size="lg"
                      className="w-full"
                      leftIcon={<ShieldCheck className="h-4 w-4" />}
                    >
                      {isEn ? "Verify Document" : "Verifikasi Dokumen"}
                    </Button>
                  </Link>
                </div>
              </div>

              {/* Technical Invariants Grid */}
              <div className="border-t border-[var(--border-subtle)] pt-6">
                <StaggerGroup className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  {specs.map((spec, idx) => {
                    const Icon = spec.icon;
                    return (
                      <StaggerItem key={spec.label} index={idx}>
                        <div className="surface-recessed h-full rounded-[12px] p-3.5">
                          <div className="flex items-center gap-2 text-xs font-medium text-[var(--text-muted)]">
                            <Icon className="h-3.5 w-3.5 text-[var(--accent-text)]" aria-hidden="true" />
                            <span>{spec.label}</span>
                          </div>
                          <p className="mt-2 text-sm font-semibold text-[var(--text-primary)]">
                            {spec.value}
                          </p>
                          <p className="mt-0.5 font-mono text-xs text-[var(--text-muted)]">
                            {spec.detail}
                          </p>
                        </div>
                      </StaggerItem>
                    );
                  })}
                </StaggerGroup>
              </div>

              {/* Compact Secondary Navigation Strip */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-5 text-xs text-[var(--text-muted)]">
                <span className="inline-flex items-center gap-1.5">
                  <Lock className="h-3.5 w-3.5 text-[var(--status-valid)]" aria-hidden="true" />
                  {isEn
                    ? "All cryptographic operations execute locally via Web Crypto API"
                    : "Seluruh operasi kriptografi berjalan lokal melalui Web Crypto API"}
                </span>

                <div className="flex flex-wrap items-center gap-4 font-medium">
                  {!user && (
                    <Link href="/register" className="text-[var(--accent-text)] hover:underline">
                      {t.common.register}
                    </Link>
                  )}
                  <Link href="/inspector" className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:underline">
                    {t.nav.inspector}
                  </Link>
                  <Link href="/keys" className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:underline">
                    {t.nav.keys}
                  </Link>
                </div>
              </div>
            </div>
          </SurfaceCard>
        </motion.div>
      </main>
    </div>
  );
}
