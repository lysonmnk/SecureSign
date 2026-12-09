"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Activity,
  ArrowUpRight,
  Binary,
  BookOpenCheck,
  CheckCircle2,
  Cpu,
  Download,
  FileCheck2,
  FileJson,
  FileSignature,
  FileUp,
  Fingerprint,
  Globe,
  Hash,
  History,
  KeyRound,
  PlusCircle,
  ScrollText,
  Settings,
  ShieldCheck,
  SlidersHorizontal,
  Upload,
  UserCog,
  Volume2,
  type LucideIcon,
} from "lucide-react";
import Folder, { type FolderItemObject } from "@/components/Folder";
import { useApp } from "@/components/providers/app-provider";
import { cn } from "@/lib/utils/format";

export type ModuleFolderId =
  | "keys"
  | "signing"
  | "verification"
  | "inspector"
  | "history"
  | "settings";

interface FolderActionRoute {
  href: string;
  icon: LucideIcon;
}

interface ModuleFolderConfig {
  id: ModuleFolderId;
  href: string;
  color: string;
  accentGlow: string;
  symbolIcon: LucideIcon;
  actions: [FolderActionRoute, FolderActionRoute, FolderActionRoute, FolderActionRoute];
}

/**
 * Clean configuration for SecureSign's 6 interactive ultra-clear crystal glass module folders.
 * Strictly zero mascots & zero floating prop clutter — restrained cryptographic symbols only.
 */
export const MODULE_FOLDERS_CONFIG: readonly ModuleFolderConfig[] = [
  {
    id: "keys",
    href: "/keys",
    color: "#D9A441",
    accentGlow: "from-[#FFD15A]/18 via-[#D9A441]/8 to-transparent",
    symbolIcon: KeyRound,
    actions: [
      { href: "/keys?action=generate", icon: PlusCircle },
      { href: "/keys?action=import", icon: Upload },
      { href: "/keys#public-keys", icon: BookOpenCheck },
      { href: "/keys", icon: KeyRound },
    ],
  },
  {
    id: "signing",
    href: "/signing",
    color: "#38C7DD",
    accentGlow: "from-[#45DDF5]/18 via-[#38C7DD]/8 to-transparent",
    symbolIcon: FileSignature,
    actions: [
      { href: "/signing#select-document", icon: FileUp },
      { href: "/signing#select-key", icon: KeyRound },
      { href: "/signing#sign-action", icon: FileSignature },
      { href: "/signing#signature-output", icon: Download },
    ],
  },
  {
    id: "verification",
    href: "/verification",
    color: "#24BFA9",
    accentGlow: "from-[#24BFA9]/18 via-[#45DDF5]/8 to-transparent",
    symbolIcon: ShieldCheck,
    actions: [
      { href: "/verification#verify-document", icon: FileCheck2 },
      { href: "/verification#verify-signature", icon: FileJson },
      { href: "/verification#verify-key", icon: KeyRound },
      { href: "/verification#verify-action", icon: ShieldCheck },
    ],
  },
  {
    id: "inspector",
    href: "/inspector",
    color: "#9670EA",
    accentGlow: "from-[#9670EA]/18 via-[#C084FC]/8 to-transparent",
    symbolIcon: Cpu,
    actions: [
      { href: "/inspector#sha256-digest", icon: Hash },
      { href: "/inspector#ecdsa-components", icon: Binary },
      { href: "/inspector#public-jwk", icon: Cpu },
      { href: "/inspector#rfc7638-fingerprint", icon: Fingerprint },
    ],
  },
  {
    id: "history",
    href: "/history",
    color: "#79B968",
    accentGlow: "from-[#79B968]/18 via-[#C9F34A]/8 to-transparent",
    symbolIcon: ScrollText,
    actions: [
      { href: "/history?filter=DOCUMENT_SIGNED", icon: FileSignature },
      { href: "/history?filter=SIGNATURE_VERIFIED", icon: CheckCircle2 },
      { href: "/history?filter=PUBLIC_KEY_REGISTERED", icon: Activity },
      { href: "/history", icon: History },
    ],
  },
  {
    id: "settings",
    href: "/settings",
    color: "#3B82F6",
    accentGlow: "from-[#60A5FA]/18 via-[#3B82F6]/8 to-transparent",
    symbolIcon: Settings,
    actions: [
      { href: "/settings", icon: Globe },
      { href: "/settings", icon: Volume2 },
      { href: "/settings", icon: SlidersHorizontal },
      { href: "/settings", icon: UserCog },
    ],
  },
];

/**
 * Responsive folder scale tailored for the balanced 3x2 desktop / 2x3 tablet / 1-col mobile grid.
 */
function useResponsiveFolderSize(): number {
  const [size, setSize] = useState(1.0);

  useEffect(() => {
    const compute = () => {
      const w = window.innerWidth;
      if (w >= 1440) return 1.04;
      if (w >= 1200) return 0.98;
      if (w >= 1024) return 0.92;
      if (w >= 768) return 0.9;
      if (w >= 640) return 0.86;
      return 0.8;
    };
    const update = () => setSize(compute());
    update();
    window.addEventListener("resize", update, { passive: true });
    return () => window.removeEventListener("resize", update);
  }, []);

  return size;
}

interface SecureSignModuleFolderProps {
  config: ModuleFolderConfig;
  isOpen: boolean;
  onOpenChange: (id: ModuleFolderId, nextOpen: boolean) => void;
  folderSize: number;
  className?: string;
}

/**
 * Preserved React Bits crystal glass folder representing one SecureSign module.
 * Ultra-clear glass surface (~85-92% visually transparent) so the voxel forest shines through
 * while crisp specular edges and readable action cards remain sharp.
 */
export function SecureSignModuleFolder({
  config,
  isOpen,
  onOpenChange,
  folderSize,
  className,
}: SecureSignModuleFolderProps) {
  const router = useRouter();
  const { t, resolvedTheme, playSound } = useApp();
  const isNight = resolvedTheme === "dark";
  const folderCopy = t.platform.moduleFolders[config.id];
  const SymbolIcon = config.symbolIcon;
  const lastPeekRef = useRef(0);

  const handleOpenChange = useCallback(
    (nextOpen: boolean) => {
      if (nextOpen) {
        playSound("folderOpen");
      } else if (isOpen) {
        playSound("folderClose");
      }
      onOpenChange(config.id, nextOpen);
    },
    [config.id, isOpen, onOpenChange, playSound]
  );

  const handleFolderHoverPeek = useCallback(() => {
    if (isOpen) return;
    const now = performance.now();
    if (now - lastPeekRef.current < 240) return;
    lastPeekRef.current = now;
    playSound("folderPeek");
  }, [isOpen, playSound]);

  const handleItemClick = useCallback(
    (_item: unknown, index: number) => {
      const target = config.actions[index];
      if (!target) return;
      playSound("navigate");
      onOpenChange(config.id, false);
      router.push(target.href);
    },
    [config.actions, config.id, onOpenChange, playSound, router]
  );

  const folderItems = useMemo<FolderItemObject[]>(() => {
    return folderCopy.items.map((itemCopy, idx) => {
      const action = config.actions[idx];
      const Icon = action.icon;
      return {
        title: itemCopy.title,
        description: itemCopy.desc,
        content: (
          <div
            className="flex h-full w-full flex-col justify-between p-2.5 text-left"
            style={{
              background: isNight
                ? "linear-gradient(155deg, #16294C, #0E1D38)"
                : "linear-gradient(155deg, #FFFFFF, #EFF8FF)",
            }}
          >
            <div>
              <div className="flex items-center gap-1.5">
                <span
                  className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md"
                  style={{
                    backgroundColor: `${config.color}24`,
                    color: isNight ? "#F4FAFF" : "#0B1E3B",
                    border: `1px solid ${config.color}66`,
                  }}
                >
                  <Icon className="h-3 w-3" aria-hidden="true" />
                </span>
                <span
                  className="truncate text-[10px] font-bold leading-tight tracking-tight"
                  style={{ color: isNight ? "#F6FBFF" : "#091B36" }}
                >
                  {itemCopy.title}
                </span>
              </div>

              <p
                className="mt-1.5 line-clamp-3 text-[9px] leading-snug"
                style={{ color: isNight ? "#C3D6F0" : "#254063" }}
              >
                {itemCopy.desc}
              </p>
            </div>

            <div
              className="flex items-center justify-between gap-1 border-t pt-1.5"
              style={{
                borderColor: isNight ? "rgba(255,255,255,0.12)" : "rgba(15,23,42,0.08)",
              }}
            >
              <span
                className="rounded px-1.5 py-0.5 font-mono text-[8px] font-bold uppercase tracking-wider"
                style={{
                  backgroundColor: `${config.color}22`,
                  color: isNight ? "#E5F6FF" : "#0F2647",
                }}
              >
                {itemCopy.badge}
              </span>
              <ArrowUpRight
                className="h-3 w-3 shrink-0"
                style={{ color: config.color }}
                aria-hidden="true"
              />
            </div>
          </div>
        ),
      };
    });
  }, [config.actions, config.color, folderCopy.items, isNight]);

  return (
    <div
      data-module-folder={config.id}
      data-folder-active={isOpen ? "true" : "false"}
      className={cn(
        "group relative flex w-full max-w-[330px] flex-col items-center overflow-visible transition-[z-index] duration-200",
        isOpen ? "z-30" : "z-10 hover:z-20",
        className
      )}
    >
      {/* Subtle Ambient Crystal Reflection behind Folder */}
      <div
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-x-6 top-6 bottom-16 rounded-3xl bg-gradient-to-b blur-xl transition-opacity duration-300",
          config.accentGlow,
          isOpen ? "opacity-75" : "opacity-40 group-hover:opacity-65"
        )}
      />

      {/* Interactive Crystal Folder — Rich Glass + Tactile Peek/Open/Close Folder Sound */}
      <div
        onMouseEnter={handleFolderHoverPeek}
        className="relative z-20 flex flex-col items-center overflow-visible pt-4 pb-2"
      >
        <Folder
          mode="flap"
          variant="glass"
          openOn="click"
          layout="stack"
          size={folderSize}
          frost={0.18}
          tilt={0.2}
          speed={0.9}
          bounce={0.22}
          peek
          intro
          draggable={false}
          zoomOnClick={false}
          color={config.color}
          paperColor={isNight ? "#122342" : "#FFFFFF"}
          tabPosition="center"
          theme={resolvedTheme}
          label={folderCopy.tabLabel}
          items={folderItems}
          open={isOpen}
          onOpenChange={handleOpenChange}
          onItemClick={handleItemClick}
          className="ss-crystal-folder"
        />
      </div>

      {/* Minimalist & Simple Borderless Module Label Pill */}
      <Link
        href={config.href}
        onClick={() => {
          playSound("openModule");
          if (isOpen) onOpenChange(config.id, false);
        }}
        className={cn(
          "relative z-10 mt-1.5 inline-flex items-center gap-2 rounded-full border-0 px-3.5 py-1.5 transition-all duration-200 hover:-translate-y-0.5",
          isNight
            ? "bg-slate-950/60 text-slate-100 backdrop-blur-md hover:bg-slate-900/78"
            : "bg-white/74 text-slate-900 shadow-[0_6px_18px_rgba(12,38,72,0.10)] backdrop-blur-md hover:bg-white/90",
          isOpen && "shadow-[0_8px_22px_rgba(14,48,96,0.22)]"
        )}
      >
        <SymbolIcon className="h-3.5 w-3.5 shrink-0" style={{ color: config.color }} aria-hidden="true" />
        <span className="font-display-heading text-[11px] font-bold uppercase tracking-wide">
          {folderCopy.label}
        </span>
        <ArrowUpRight className="h-3 w-3 shrink-0 opacity-65" aria-hidden="true" />
      </Link>
    </div>
  );
}

/**
 * Clean Six-Folder Responsive Grid for the dedicated Ruang Modul (/modules) page:
 * - Desktop (lg): 3 columns x 2 rows (6 equally balanced crystal folders)
 * - Tablet (sm/md): 2 columns x 3 rows
 * - Mobile: 1 column centered stack, zero horizontal overflow
 */
export function SecureSignModuleFolderGrid() {
  const [activeFolder, setActiveFolder] = useState<ModuleFolderId | null>(null);
  const folderSize = useResponsiveFolderSize();

  const handleOpenChange = useCallback((id: ModuleFolderId, isOpen: boolean) => {
    setActiveFolder((prev) => {
      if (isOpen) return id;
      return prev === id ? null : prev;
    });
  }, []);

  return (
    <div className="relative overflow-visible pt-10 pb-4">
      <div className="mx-auto grid max-w-[1100px] grid-cols-1 items-end justify-items-center gap-x-8 gap-y-14 overflow-visible sm:grid-cols-2 lg:grid-cols-3">
        {MODULE_FOLDERS_CONFIG.map((config) => (
          <SecureSignModuleFolder
            key={config.id}
            config={config}
            isOpen={activeFolder === config.id}
            onOpenChange={handleOpenChange}
            folderSize={folderSize}
          />
        ))}
      </div>
    </div>
  );
}
