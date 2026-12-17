"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Cpu,
  FileSignature,
  KeyRound,
  ScrollText,
  Settings,
  ShieldCheck,
} from "lucide-react";
import { useApp } from "@/components/providers/app-provider";
import { StaggerGroup, StaggerItem } from "@/components/motion/stagger";
import { MetaBadge } from "@/components/ui/badge";
import { SurfaceCard } from "@/components/ui/card";

/**
 * Cryptographic Module Architecture (/modules)
 * Clean Apple default cards showcasing SecureSign's six core client-side modules.
 */
export default function ModulesPage() {
  const { locale, t } = useApp();
  const isEn = locale === "en";

  const modules = [
    {
      href: "/keys",
      icon: KeyRound,
      title: isEn ? "Key Vault & Directory" : "Brankas & Direktori Kunci",
      spec: "ECDSA P-256 · AES-256-GCM",
      desc: isEn
        ? "Generate keypairs locally, export encrypted .sskey bundles, and manage Digital Credential Passes."
        : "Buat pasangan kunci lokal, ekspor cadangan .sskey terenkripsi, dan kelola Digital Credential Pass.",
    },
    {
      href: "/signing",
      icon: FileSignature,
      title: isEn ? "Signing Studio" : "Studio Penandatanganan",
      spec: "SHA-256 · IEEE-P1363",
      desc: isEn
        ? "Hash unmodified raw document bytes and create detached digital signatures in your browser."
        : "Hitung SHA-256 byte mentah dokumen dan buat tanda tangan digital terpisah di browser.",
    },
    {
      href: "/verification",
      icon: ShieldCheck,
      title: isEn ? "Signature Verification" : "Verifikasi Tanda Tangan",
      spec: "Web Crypto Verify",
      desc: isEn
        ? "Validate original documents against detached signature files and trusted public keys."
        : "Validasi keaslian dokumen terhadap file tanda tangan dan public key tepercaya.",
    },
    {
      href: "/inspector",
      icon: Cpu,
      title: isEn ? "Crypto Inspector" : "Inspektor Kriptografi",
      spec: "r · s · Q(x,y) · RFC 7638",
      desc: isEn
        ? "Examine Hex and Base64 signature parameters, JWK coordinates, and canonical thumbprints."
        : "Periksa parameter tanda tangan Hex/Base64, koordinat JWK, dan fingerprint kanonis.",
    },
    {
      href: "/history",
      icon: ScrollText,
      title: isEn ? "Activity History" : "Riwayat Aktivitas",
      spec: "Audit Trail",
      desc: isEn
        ? "Filterable timeline of signing events, verification reports, and key lifecycle changes."
        : "Linimasa terfilter untuk aktivitas signing, laporan verifikasi, dan status kunci.",
    },
    {
      href: "/settings",
      icon: Settings,
      title: t.nav.settings,
      spec: "Sessions & Accessibility",
      desc: isEn
        ? "Manage account profile, active login sessions, appearance, language, and reduced motion."
        : "Kelola profil akun, sesi aktif, tema tampilan, bahasa, dan preferensi reduced motion.",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-[-0.025em] text-[var(--text-primary)] sm:text-[28px]">
            {isEn ? "Cryptographic Modules" : "Arsitektur Modul"}
          </h1>
          <p className="text-sm text-[var(--text-secondary)]">
            {isEn
              ? "Six modular client-side cryptographic capabilities unified in one workspace."
              : "Enam modul kriptografi client-side yang terpadu dalam satu ruang kerja."}
          </p>
        </div>

        <MetaBadge tone="valid" mono>
          WEB CRYPTO · ECDSA P-256 · SHA-256
        </MetaBadge>
      </div>

      <StaggerGroup className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {modules.map((mod, idx) => {
          const Icon = mod.icon;
          return (
            <StaggerItem key={mod.href} index={idx}>
              <Link href={mod.href} className="group block h-full">
                <SurfaceCard
                  specular
                  className="flex h-full flex-col justify-between p-5 transition-colors duration-200 group-hover:border-[var(--border-strong)]"
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="flex h-10 w-10 items-center justify-center rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-primary)] transition-colors group-hover:border-[var(--accent-border)] group-hover:bg-[var(--accent-soft)] group-hover:text-[var(--accent-text)]">
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <MetaBadge tone="neutral" mono>
                        {mod.spec}
                      </MetaBadge>
                    </div>
                    <div>
                      <h2 className="text-base font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent-text)]">
                        {mod.title}
                      </h2>
                      <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                        {mod.desc}
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 flex items-center gap-1.5 border-t border-[var(--border-subtle)] pt-3 text-xs font-medium text-[var(--accent-text)]">
                    <span>{isEn ? "Open module" : "Buka modul"}</span>
                    <ArrowRight
                      className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </div>
                </SurfaceCard>
              </Link>
            </StaggerItem>
          );
        })}
      </StaggerGroup>
    </div>
  );
}
