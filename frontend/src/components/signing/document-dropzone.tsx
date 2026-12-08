"use client";

import React, { useId, useRef, useState } from "react";
import { CheckCircle2, FileUp, FolderOpen, Lock, X } from "lucide-react";
import { cn, formatBytes } from "@/lib/utils/format";
import { useApp } from "@/components/providers/app-provider";
import { PixelDocumentArt } from "@/components/art/pixel-icons";
import { PixelBadge } from "@/components/ui/pixel-badge";

export interface DocumentDropzoneProps {
  label: string;
  helperText?: string;
  accept?: string;
  acceptedTags?: string[];
  selectedFile: File | null;
  onFileSelected: (file: File | null) => void;
  compact?: boolean;
}

export function DocumentDropzone({
  label,
  helperText,
  accept = ".pdf,.docx,.png,.jpg,.jpeg,.txt",
  acceptedTags = [".PDF", ".DOCX", ".PNG", ".JPG", ".TXT"],
  selectedFile,
  onFileSelected,
  compact = false,
}: DocumentDropzoneProps) {
  const { t, playSound } = useApp();
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  const handleFiles = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    playSound("upload");
    onFileSelected(files[0]);
  };

  return (
    <div className="space-y-2">
      <label
        htmlFor={inputId}
        className="block font-display-heading text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]"
      >
        {label}
      </label>

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          handleFiles(e.dataTransfer.files);
        }}
        className={cn(
          "glass-surface-subtle relative rounded-2xl border-2 border-dashed transition-all",
          compact ? "p-4" : "p-5 sm:p-7",
          dragging
            ? "border-[#C9F34A] bg-[#C9F34A]/14 scale-[1.005]"
            : selectedFile
              ? "border-[var(--status-valid)]/80 bg-[var(--status-valid-bg)]"
              : "border-[var(--glass-border-strong)] hover:border-[var(--accent-cyan)]"
        )}
      >
        <input
          ref={inputRef}
          id={inputId}
          type="file"
          accept={accept}
          onChange={(e) => handleFiles(e.target.files)}
          className="sr-only"
        />

        {selectedFile ? (
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[var(--status-valid)] bg-[var(--bg-secondary)]/85">
                <CheckCircle2 className="h-6 w-6 text-[var(--status-valid)]" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <p className="truncate font-display-heading text-sm font-bold text-[var(--text-primary)]">
                  {selectedFile.name}
                </p>
                <p className="font-mono text-xs text-[var(--text-secondary)]">
                  {formatBytes(selectedFile.size)} · {selectedFile.type || "raw binary"}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                className="glass-surface-elevated inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--accent-cyan)] cursor-pointer"
              >
                <FolderOpen className="h-3.5 w-3.5 text-[var(--accent-cyan)]" aria-hidden="true" />
                {t.signing.changeFile}
              </button>
              <button
                type="button"
                onClick={() => {
                  onFileSelected(null);
                  if (inputRef.current) inputRef.current.value = "";
                }}
                aria-label={t.common.close}
                className="flex h-8 w-8 items-center justify-center rounded-xl border border-[var(--status-invalid)]/50 bg-[var(--status-invalid-bg)] text-[var(--status-invalid)] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className={cn(
              "group flex w-full items-center justify-center gap-5 text-center cursor-pointer",
              compact ? "flex-col" : "flex-col sm:flex-row sm:text-left"
            )}
          >
            {/* Rich 3D Voxel Document Visual / Pixel Document Badge */}
            <div className="relative flex shrink-0 items-center justify-center">
              {compact ? (
                <div className="glass-clear flex h-14 w-14 items-center justify-center rounded-2xl">
                  <PixelDocumentArt className="h-9 w-9 transition-transform group-hover:scale-108" />
                </div>
              ) : (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src="/images/props/voxel-document-seal.png"
                  alt=""
                  aria-hidden="true"
                  className="h-24 w-24 object-contain drop-shadow-[0_12px_16px_rgba(3,10,24,0.38)] transition-transform duration-200 group-hover:scale-108"
                />
              )}
            </div>

            <div className={cn("min-w-0 space-y-2", !compact && "flex-1")}>
              <p className="font-display-heading text-base font-bold text-[var(--text-primary)]">
                <FileUp className="mr-1.5 inline h-4 w-4 text-[var(--accent-cyan)]" aria-hidden="true" />
                {t.signing.dropPrompt}
              </p>
              <p className="max-w-lg text-xs leading-relaxed text-[var(--text-secondary)]">
                {helperText ?? t.signing.docHelper}
              </p>

              <div
                className={cn(
                  "flex flex-wrap items-center gap-2 pt-1",
                  compact ? "justify-center" : "justify-center sm:justify-start"
                )}
              >
                <span className="inline-flex items-center gap-1.5 rounded-xl border border-[#72EEFF] bg-[#45DDF5] px-3 py-1.5 font-display-heading text-xs font-bold text-[#070B18] shadow-sm transition-transform group-hover:-translate-y-0.5">
                  <FolderOpen className="h-3.5 w-3.5" aria-hidden="true" />
                  {t.signing.browseFiles}
                </span>

                <div className="flex flex-wrap justify-center gap-1.5">
                  {acceptedTags.map((tag) => (
                    <PixelBadge key={tag} tone="neutral">
                      {tag}
                    </PixelBadge>
                  ))}
                </div>
              </div>

              <p
                className={cn(
                  "flex items-center gap-1.5 pt-0.5 font-mono text-[11px] font-medium text-[var(--status-valid)]",
                  compact ? "justify-center" : "justify-center sm:justify-start"
                )}
              >
                <Lock className="h-3 w-3 shrink-0" aria-hidden="true" />
                <span>{t.common.zeroUpload}</span>
              </p>
            </div>
          </button>
        )}
      </div>
    </div>
  );
}
