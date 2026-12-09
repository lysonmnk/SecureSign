"use client";

import React, { useEffect, useState } from "react";
import { Cpu, FileSignature, KeyRound, ScrollText, ShieldCheck, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils/format";

export type VoxelFallbackKind = "key" | "signing" | "verification" | "crypto" | "history" | "generic";

const FALLBACK_META: Record<
  VoxelFallbackKind,
  { Icon: React.ComponentType<{ className?: string }>; accent: string; label: string }
> = {
  key: { Icon: KeyRound, accent: "#D9A441", label: "KEY" },
  signing: { Icon: FileSignature, accent: "#38C7DD", label: "SIGN" },
  verification: { Icon: ShieldCheck, accent: "#24BFA9", label: "GATE" },
  crypto: { Icon: Cpu, accent: "#9670EA", label: "LAB" },
  history: { Icon: ScrollText, accent: "#79B968", label: "LOG" },
  generic: { Icon: Sparkles, accent: "#45DDF5", label: "VOXEL" },
};

export interface SafeVoxelImageProps extends Omit<React.ImgHTMLAttributes<HTMLImageElement>, "src"> {
  src: string;
  alt: string;
  fallbackKind?: VoxelFallbackKind;
  fallbackClassName?: string;
}

/**
 * Reusable image element for SecureSign voxel mascots & 3D feature props.
 * Loads verified local assets cleanly and renders a branded crystal-voxel fallback
 * instead of a browser broken-image icon if an image ever fails to load.
 */
export function SafeVoxelImage({
  src,
  alt,
  fallbackKind = "generic",
  className,
  fallbackClassName,
  onError,
  ...rest
}: SafeVoxelImageProps) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (failed || !src) {
    const { Icon, accent, label } = FALLBACK_META[fallbackKind];
    return (
      <div
        role={alt ? "img" : undefined}
        aria-label={alt || undefined}
        aria-hidden={alt ? undefined : true}
        className={cn(
          "glass-surface-subtle inline-flex flex-col items-center justify-center rounded-2xl p-2 text-center select-none",
          className,
          fallbackClassName
        )}
        style={{ boxShadow: `0 10px 24px ${accent}33` }}
      >
        <span
          className="flex h-10 w-10 items-center justify-center rounded-xl"
          style={{ backgroundColor: `${accent}24`, color: accent, border: `1px solid ${accent}66` }}
        >
          <Icon className="h-5 w-5" aria-hidden="true" />
        </span>
        <span className="mt-1 font-pixel-label text-[8px] uppercase text-[var(--text-secondary)]">
          {label}
        </span>
      </div>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      className={className}
      onError={(e) => {
        setFailed(true);
        onError?.(e);
      }}
      {...rest}
    />
  );
}
