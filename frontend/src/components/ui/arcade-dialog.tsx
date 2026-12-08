"use client";

import React, { useEffect, useId, useRef } from "react";
import { X } from "lucide-react";
import { useApp } from "@/components/providers/app-provider";
import { cn } from "@/lib/utils/format";

export interface ArcadeDialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  className?: string;
}

/**
 * Native <dialog> modal styled with Pixel Glass Glassmorphism (modern-web-guidance compliant).
 */
export function GlassModal({
  open,
  onClose,
  title,
  subtitle,
  children,
  className,
}: ArcadeDialogProps) {
  const { t } = useApp();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => {
      dialog.returnValue = "";
      onClose();
    };
    dialog.addEventListener("close", handleClose);

    const supportsClosedBy =
      typeof HTMLDialogElement !== "undefined" && "closedBy" in HTMLDialogElement.prototype;
    let pressedOutside = false;

    const isOutside = (e: PointerEvent) => {
      const rect = dialog.getBoundingClientRect();
      return (
        e.clientX < rect.left ||
        e.clientX > rect.right ||
        e.clientY < rect.top ||
        e.clientY > rect.bottom
      );
    };

    const onPointerDown = (e: PointerEvent) => {
      pressedOutside = isOutside(e);
    };
    const onPointerUp = (e: PointerEvent) => {
      if (pressedOutside && isOutside(e) && dialog.open) {
        dialog.close();
      }
      pressedOutside = false;
    };

    if (!supportsClosedBy) {
      dialog.addEventListener("pointerdown", onPointerDown);
      dialog.addEventListener("pointerup", onPointerUp);
    }

    return () => {
      dialog.removeEventListener("close", handleClose);
      if (!supportsClosedBy) {
        dialog.removeEventListener("pointerdown", onPointerDown);
        dialog.removeEventListener("pointerup", onPointerUp);
      }
    };
  }, [onClose]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      {...({ closedby: "any" } as Record<string, string>)}
      className={cn("rounded-2xl bg-transparent p-0 text-[var(--text-primary)]", className)}
    >
      <div className="glass-surface-elevated relative overflow-hidden rounded-2xl">
        <span aria-hidden="true" className="absolute top-2 left-2 h-2 w-2 rounded-[1px] bg-[#FFD15A]" />
        <span aria-hidden="true" className="absolute top-2 right-2 h-2 w-2 rounded-[1px] bg-[#45DDF5]" />

        <div className="flex items-start justify-between gap-4 border-b border-[var(--glass-border)] bg-[var(--bg-secondary)]/65 px-5 py-4">
          <div>
            <h1
              id={titleId}
              className="font-display-heading text-lg font-bold uppercase tracking-wide text-[var(--text-primary)]"
            >
              {title}
            </h1>
            {subtitle && <p className="mt-1 text-xs text-[var(--text-secondary)]">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            aria-label={t.common.close}
            className="glass-surface-subtle flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[var(--text-secondary)] hover:border-[var(--accent-cyan)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="max-h-[76vh] overflow-y-auto p-5">{children}</div>
      </div>
    </dialog>
  );
}

export const ArcadeDialog = GlassModal;
