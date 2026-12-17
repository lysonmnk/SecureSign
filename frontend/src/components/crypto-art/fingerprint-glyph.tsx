import React from "react";
import { cn } from "@/lib/utils/format";

/**
 * Deterministic 5x5 symmetrical cryptographic glyph derived directly from
 * a key's RFC 7638 SHA-256 hex fingerprint. Helps humans visually verify key
 * identity at a glance while elevating Key Vault aesthetics.
 */
export function FingerprintGlyph({
  fingerprint,
  size = 36,
  status = "ACTIVE",
  className,
}: {
  fingerprint: string;
  size?: number;
  status?: "ACTIVE" | "REVOKED" | "LOCAL";
  className?: string;
}) {
  const clean = (fingerprint || "0000000000000000").replace(/[^0-9a-f]/gi, "").padEnd(32, "0");

  // 5 rows x 3 half-columns mirrored horizontally -> 15 deterministic bits
  const cells: Array<{ x: number; y: number; opacity: number }> = [];
  for (let row = 0; row < 5; row++) {
    for (let col = 0; col < 3; col++) {
      const idx = row * 3 + col;
      const nibble = parseInt(clean[idx % clean.length] || "0", 16);
      const active = (nibble & 1) === 1 || (row === 2 && col === 2);
      if (active) {
        const opacity = nibble >= 10 ? 0.92 : 0.52;
        cells.push({ x: col, y: row, opacity });
        if (col < 2) {
          cells.push({ x: 4 - col, y: row, opacity });
        }
      }
    }
  }

  const fillVar =
    status === "REVOKED"
      ? "var(--status-revoked)"
      : status === "LOCAL"
        ? "var(--status-valid)"
        : "var(--accent-text)";

  return (
    <div
      style={{ width: size, height: size }}
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-recessed)] p-1.5",
        className
      )}
      aria-hidden="true"
    >
      <svg viewBox="0 0 25 25" className="h-full w-full">
        {cells.map((cell, i) => (
          <rect
            key={i}
            x={cell.x * 5 + 0.6}
            y={cell.y * 5 + 0.6}
            width="3.8"
            height="3.8"
            rx="1"
            fill={fillVar}
            fillOpacity={cell.opacity}
          />
        ))}
      </svg>
    </div>
  );
}
