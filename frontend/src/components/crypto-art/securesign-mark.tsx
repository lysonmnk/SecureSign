import React from "react";
import { cn } from "@/lib/utils/format";

/**
 * SecureSign Clean Apple Default Brand Mark — solid accent surface with crisp shield check.
 */
export function SecureSignMark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "relative inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[9px] bg-[var(--accent-fill)] text-white shadow-sm",
        className
      )}
      aria-hidden="true"
    >
      <svg viewBox="0 0 24 24" fill="none" className="h-[60%] w-[60%]">
        <path
          d="M12 2.75L19.5 5.9V11.9C19.5 16.65 16.3 20.45 12 22.25C7.7 20.45 4.5 16.65 4.5 11.9V5.9L12 2.75Z"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinejoin="round"
        />
        <path
          d="M8.75 12.6L11 14.85L15.5 10.1"
          stroke="currentColor"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}
