"use client";

import React from "react";
import { cn } from "@/lib/utils/format";

/**
 * Editorial 8-character grouped hex/hash display.
 * Keeps high-contrast monochrome ink (zero gradient over hex characters)
 * and highlights mismatched blocks when comparing expected vs actual hashes.
 */
export function HashBlocks({
  value,
  compareWith,
  groupSize = 8,
  className,
}: {
  value: string;
  compareWith?: string;
  groupSize?: number;
  className?: string;
}) {
  const clean = value.trim();
  if (!clean) {
    return (
      <span className="font-mono text-xs text-[var(--text-muted)]">—</span>
    );
  }

  const isHexLike = /^[0-9a-fA-F]+$/.test(clean) && clean.length >= 16;
  if (!isHexLike) {
    return (
      <code
        className={cn(
          "block break-all font-mono text-xs leading-relaxed text-[var(--text-primary)]",
          className
        )}
      >
        {clean}
      </code>
    );
  }

  const chunks: string[] = [];
  for (let i = 0; i < clean.length; i += groupSize) {
    chunks.push(clean.slice(i, i + groupSize));
  }

  const cmp = compareWith?.trim().toLowerCase();

  return (
    <div
      className={cn(
        "flex flex-wrap gap-x-2 gap-y-1 font-mono text-xs leading-relaxed tabular-nums",
        className
      )}
    >
      {chunks.map((chunk, idx) => {
        const cmpChunk = cmp ? cmp.slice(idx * groupSize, (idx + 1) * groupSize) : undefined;
        const mismatch = cmpChunk !== undefined && chunk.toLowerCase() !== cmpChunk;
        return (
          <span
            key={idx}
            className={cn(
              "rounded px-1 py-0.5 transition-colors",
              mismatch
                ? "bg-[var(--status-invalid-bg)] text-[var(--status-invalid)] font-semibold"
                : idx % 2 === 0
                  ? "text-[var(--text-primary)]"
                  : "text-[var(--text-secondary)]"
            )}
          >
            {chunk}
          </span>
        );
      })}
    </div>
  );
}

/**
 * Restrained syntax-tinted Public JWK viewer (Electric Blue keys, Emerald string values)
 * keeping WCAG AA contrast on both dark and light recessed surfaces.
 */
export function JwkSyntaxView({
  jwk,
  className,
}: {
  jwk: Record<string, unknown>;
  className?: string;
}) {
  const entries = Object.entries(jwk);
  return (
    <pre
      className={cn(
        "overflow-x-auto font-mono text-xs leading-relaxed text-[var(--jwk-brace)]",
        className
      )}
    >
      {"{\n"}
      {entries.map(([key, val], idx) => (
        <React.Fragment key={key}>
          {"  "}
          <span className="text-[var(--jwk-key)]">&quot;{key}&quot;</span>
          {": "}
          <span className="text-[var(--jwk-str)]">{JSON.stringify(val)}</span>
          {idx < entries.length - 1 ? ",\n" : "\n"}
        </React.Fragment>
      ))}
      {"}"}
    </pre>
  );
}
