"use client";

import React, { useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  FileCode2,
  FileImage,
  FileText,
  FileUp,
  Lock,
  RefreshCw,
  X,
} from "lucide-react";
import { cn, formatBytes } from "@/lib/utils/format";
import { useApp } from "@/components/providers/app-provider";
import { RollingNumber } from "@/components/motion/rolling-number";
import { MetaBadge } from "@/components/ui/badge";
import { APPLE_EASE, EXIT_FAST, INSTANT_TRANSITION, useMotionAllowed } from "@/lib/motion/presets";

export interface DocumentDropzoneProps {
  label: string;
  helperText?: string;
  accept?: string;
  acceptedTags?: string[];
  selectedFile: File | null;
  onFileSelected: (file: File | null) => void;
  enablePreview?: boolean;
  compact?: boolean;
}

/**
 * Tactile Document Dropzone with optional Native Lightweight Preview
 * (<img> for images, <pre> for .txt, native browser blob <object> for .pdf,
 * structured metadata card for .docx — zero heavy dependencies, zero fake controls).
 */
export function DocumentDropzone({
  label,
  helperText,
  accept = ".pdf,.docx,.png,.jpg,.jpeg,.txt",
  acceptedTags = [".PDF", ".DOCX", ".PNG", ".JPG", ".TXT"],
  selectedFile,
  onFileSelected,
  enablePreview = false,
  compact = false,
}: DocumentDropzoneProps) {
  const { t, locale } = useApp();
  const isEn = locale === "en";
  const motionAllowed = useMotionAllowed();
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  const [objectUrl, setObjectUrl] = useState<string | null>(null);
  const [textPreview, setTextPreview] = useState<string | null>(null);

  const ext = selectedFile?.name.split(".").pop()?.toLowerCase() ?? "";
  const isImage = Boolean(selectedFile && (selectedFile.type.startsWith("image/") || ["png", "jpg", "jpeg"].includes(ext)));
  const isPdf = Boolean(selectedFile && (selectedFile.type === "application/pdf" || ext === "pdf"));
  const isText = Boolean(selectedFile && (selectedFile.type.startsWith("text/") || ext === "txt" || ext === "json"));

  useEffect(() => {
    if (!enablePreview || !selectedFile) {
      setObjectUrl(null);
      setTextPreview(null);
      return;
    }

    if (isImage || isPdf) {
      const url = URL.createObjectURL(selectedFile);
      setObjectUrl(url);
      setTextPreview(null);
      return () => URL.revokeObjectURL(url);
    }

    if (isText) {
      let cancelled = false;
      selectedFile
        .slice(0, 16_384)
        .text()
        .then((txt) => {
          if (!cancelled) setTextPreview(txt);
        })
        .catch(() => {
          if (!cancelled) setTextPreview(null);
        });
      setObjectUrl(null);
      return () => {
        cancelled = true;
      };
    }

    setObjectUrl(null);
    setTextPreview(null);
  }, [enablePreview, selectedFile, isImage, isPdf, isText]);

  const handleFiles = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    onFileSelected(files[0]);
  };

  const sizeInKb = selectedFile ? selectedFile.size / 1024 : 0;

  return (
    <div className="space-y-2">
      {!compact && (
        <label
          htmlFor={inputId}
          className="block text-xs font-medium text-[var(--text-secondary)]"
        >
          {label}
        </label>
      )}

      <input
        ref={inputRef}
        id={inputId}
        type="file"
        aria-label={label}
        accept={accept}
        onChange={(e) => handleFiles(e.target.files)}
        className="sr-only"
      />

      <motion.div
        layout={motionAllowed ? "position" : undefined}
        transition={motionAllowed ? { duration: 0.24, ease: APPLE_EASE } : INSTANT_TRANSITION}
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
          "relative overflow-hidden rounded-[14px] border transition-colors",
          dragging
            ? "border-[var(--accent-ring)] bg-[var(--accent-soft)]"
            : selectedFile
              ? "border-[var(--border-default)] bg-[var(--bg-recessed)]"
              : "border-dashed border-[var(--border-default)] bg-[var(--bg-recessed)] hover:border-[var(--border-strong)]"
        )}
      >
        <AnimatePresence mode="wait" initial={false}>
          {selectedFile ? (
            <motion.div
              key={`file-${selectedFile.name}-${selectedFile.size}`}
              initial={motionAllowed ? { opacity: 0, y: 4 } : false}
              animate={{ opacity: 1, y: 0 }}
              exit={motionAllowed ? { opacity: 0, y: -4 } : undefined}
              transition={motionAllowed ? EXIT_FAST : INSTANT_TRANSITION}
              className="space-y-3 p-4"
            >
              {/* File Header Row */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--accent-text)]">
                    {isImage ? (
                      <FileImage className="h-5 w-5" aria-hidden="true" />
                    ) : isText ? (
                      <FileCode2 className="h-5 w-5" aria-hidden="true" />
                    ) : (
                      <FileText className="h-5 w-5" aria-hidden="true" />
                    )}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-[var(--text-primary)]">
                      {selectedFile.name}
                    </p>
                    <p className="mt-0.5 flex flex-wrap items-center gap-2 font-mono text-xs text-[var(--text-muted)]">
                      <span>
                        {selectedFile.size >= 1024 ? (
                          <RollingNumber
                            value={sizeInKb >= 1024 ? sizeInKb / 1024 : sizeInKb}
                            decimals={1}
                            suffix={sizeInKb >= 1024 ? " MB" : " KB"}
                          />
                        ) : (
                          formatBytes(selectedFile.size)
                        )}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{selectedFile.type || `.${ext || "bin"}`}</span>
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => inputRef.current?.click()}
                    className="inline-flex min-h-9 items-center gap-1.5 rounded-[8px] border border-[var(--border-default)] bg-[var(--bg-surface)] px-2.5 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)] cursor-pointer"
                  >
                    <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{t.signing.changeFile}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onFileSelected(null);
                      if (inputRef.current) inputRef.current.value = "";
                    }}
                    aria-label={t.common.close}
                    className="flex h-9 w-9 items-center justify-center rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-muted)] transition-colors hover:border-[var(--status-invalid-border)] hover:text-[var(--status-invalid)] cursor-pointer"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>

              {/* Native Lightweight Document Preview Tray */}
              {enablePreview && (
                <div className="overflow-hidden rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
                  {isImage && objectUrl ? (
                    <div className="flex max-h-[340px] items-center justify-center bg-[var(--bg-canvas)]/50 p-4">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={objectUrl}
                        alt={selectedFile.name}
                        className="max-h-[300px] w-auto rounded-[8px] object-contain shadow-sm"
                      />
                    </div>
                  ) : isPdf && objectUrl ? (
                    <object
                      data={objectUrl}
                      type="application/pdf"
                      className="h-[340px] w-full"
                      aria-label={selectedFile.name}
                    >
                      <div className="p-6 text-center text-xs text-[var(--text-muted)]">
                        {isEn
                          ? "PDF loaded in memory. Raw bytes ready for SHA-256 hashing."
                          : "PDF dimuat di memori. Byte mentah siap dihitung dengan SHA-256."}
                      </div>
                    </object>
                  ) : isText && textPreview !== null ? (
                    <pre className="max-h-[260px] overflow-auto p-4 font-mono text-xs leading-relaxed text-[var(--text-secondary)]">
                      {textPreview}
                      {selectedFile.size > 16_384 ? "\n… (preview truncated at 16 KB)" : ""}
                    </pre>
                  ) : (
                    <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-5 text-xs">
                      <div className="space-y-1">
                        <p className="font-medium text-[var(--text-primary)]">
                          {isEn
                            ? "Binary Document Ready (Unmodified Raw Bytes)"
                            : "Dokumen Biner Siap (Byte Mentah Utuh)"}
                        </p>
                        <p className="text-[var(--text-muted)]">
                          {isEn
                            ? "SecureSign hashes exact file bytes without converting or altering document contents."
                            : "SecureSign menghitung hash dari byte asli file tanpa mengonversi atau mengubah isi dokumen."}
                        </p>
                      </div>
                      <MetaBadge tone="valid" mono>
                        RAW BYTES
                      </MetaBadge>
                    </div>
                  )}
                </div>
              )}
            </motion.div>
          ) : (
            <motion.button
              key="empty-dropzone"
              type="button"
              initial={motionAllowed ? { opacity: 0 } : false}
              animate={{ opacity: 1 }}
              exit={motionAllowed ? { opacity: 0 } : undefined}
              transition={motionAllowed ? EXIT_FAST : INSTANT_TRANSITION}
              onClick={() => inputRef.current?.click()}
              className={cn(
                "group flex w-full flex-col items-center justify-center text-center cursor-pointer",
                compact ? "gap-2 px-4 py-5" : "gap-3 px-6 py-10"
              )}
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-[12px] border border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--accent-text)] transition-transform group-hover:-translate-y-0.5">
                <FileUp className="h-5 w-5" aria-hidden="true" />
              </span>
              <div className="space-y-1">
                <p className="text-sm font-semibold text-[var(--text-primary)]">
                  {t.signing.dropPrompt}
                </p>
                {!compact && (
                  <p className="mx-auto max-w-md text-xs leading-relaxed text-[var(--text-muted)]">
                    {helperText ?? t.signing.docHelper}
                  </p>
                )}
              </div>
              <div className="flex flex-wrap items-center justify-center gap-1.5 pt-1">
                {acceptedTags.map((tag) => (
                  <MetaBadge key={tag} mono tone="neutral">
                    {tag}
                  </MetaBadge>
                ))}
              </div>
              {!compact && (
                <p className="flex items-center gap-1.5 pt-1 text-xs font-medium text-[var(--status-valid)]">
                  <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{t.common.zeroUpload}</span>
                </p>
              )}
            </motion.button>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
