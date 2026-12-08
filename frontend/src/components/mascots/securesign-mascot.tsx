"use client";

import React, { useState } from "react";
import { HelpCircle, Sparkles, X } from "lucide-react";
import { useApp } from "@/components/providers/app-provider";
import { cn } from "@/lib/utils/format";

export type MascotCharacter =
  | "guardian-knight"
  | "key-vault-pig"
  | "voxel-dog"
  | "hash-slime"
  | "crypto-owl"
  | "fox-explorer"
  | "security-bot"
  | "data-turtle"
  | "pixel-wizard"
  | "golden-golem"
  | "pixel-frog"
  | "crystal-dragon"
  | "pink-adventurer"
  | "energy-guardian"
  | "companion-duo";

export type MascotMood =
  | "idle"
  | "happy"
  | "thinking"
  | "working"
  | "celebrating"
  | "warning"
  | "sad";

export type MascotSize = "sm" | "md" | "lg" | "xl" | "hero";

interface MascotMeta {
  imageSrc: string;
  dictKey: keyof ReturnType<typeof useApp>["t"]["mascots"];
  glowColor: string;
}

export const MASCOT_REGISTRY: Record<MascotCharacter, MascotMeta> = {
  "guardian-knight": {
    imageSrc: "/images/mascots/guardian-knight-chicken.png",
    dictKey: "guardianKnight",
    glowColor: "rgba(201, 243, 74, 0.42)",
  },
  "key-vault-pig": {
    imageSrc: "/images/mascots/key-vault-pig.png",
    dictKey: "keyVaultPig",
    glowColor: "rgba(255, 209, 90, 0.42)",
  },
  "voxel-dog": {
    imageSrc: "/images/mascots/voxel-dog.png",
    dictKey: "voxelDog",
    glowColor: "rgba(69, 221, 245, 0.36)",
  },
  "hash-slime": {
    imageSrc: "/images/mascots/hash-slime.png",
    dictKey: "hashSlime",
    glowColor: "rgba(69, 221, 245, 0.48)",
  },
  "crypto-owl": {
    imageSrc: "/images/mascots/crypto-owl.png",
    dictKey: "cryptoOwl",
    glowColor: "rgba(156, 106, 255, 0.46)",
  },
  "fox-explorer": {
    imageSrc: "/images/mascots/fox-explorer.png",
    dictKey: "foxExplorer",
    glowColor: "rgba(255, 181, 71, 0.42)",
  },
  "security-bot": {
    imageSrc: "/images/mascots/security-bot.png",
    dictKey: "securityBot",
    glowColor: "rgba(66, 143, 255, 0.48)",
  },
  "data-turtle": {
    imageSrc: "/images/mascots/data-turtle.png",
    dictKey: "dataTurtle",
    glowColor: "rgba(52, 211, 153, 0.4)",
  },
  "pixel-wizard": {
    imageSrc: "/images/mascots/pixel-wizard.png",
    dictKey: "pixelWizard",
    glowColor: "rgba(156, 106, 255, 0.46)",
  },
  "golden-golem": {
    imageSrc: "/images/mascots/golden-golem.png",
    dictKey: "goldenGolem",
    glowColor: "rgba(255, 209, 90, 0.45)",
  },
  "pixel-frog": {
    imageSrc: "/images/mascots/pixel-frog.png",
    dictKey: "pixelFrog",
    glowColor: "rgba(52, 211, 153, 0.42)",
  },
  "crystal-dragon": {
    imageSrc: "/images/mascots/crystal-dragon.png",
    dictKey: "crystalDragon",
    glowColor: "rgba(156, 106, 255, 0.5)",
  },
  "pink-adventurer": {
    imageSrc: "/images/mascots/pink-adventurer.png",
    dictKey: "pinkAdventurer",
    glowColor: "rgba(255, 105, 170, 0.45)",
  },
  "energy-guardian": {
    imageSrc: "/images/mascots/energy-guardian.png",
    dictKey: "energyGuardian",
    glowColor: "rgba(69, 221, 245, 0.52)",
  },
  "companion-duo": {
    imageSrc: "/images/mascots/companion-duo.png",
    dictKey: "companionDuo",
    glowColor: "rgba(255, 209, 90, 0.48)",
  },
};

const sizeMap: Record<MascotSize, string> = {
  sm: "h-16 w-16",
  md: "h-28 w-28 sm:h-34 sm:w-34",
  lg: "h-44 w-44 sm:h-52 sm:w-52",
  xl: "h-52 w-52 sm:h-60 sm:w-60",
  hero: "h-80 w-80 sm:h-[25rem] sm:w-[25rem] lg:h-[26.5rem] lg:w-[26.5rem]",
};

export interface SecureSignMascotProps {
  character: MascotCharacter;
  mood?: MascotMood;
  size?: MascotSize;
  animated?: boolean;
  message?: string;
  showSpeechBubble?: boolean;
  layout?: "horizontal" | "vertical";
  className?: string;
}

/**
 * Renders isolated transparent-alpha 3D voxel mascots floating naturally over the glass UI
 * with soft ambient rim glow and contact shadows — zero rectangular boxes or source backdrops.
 */
export function SecureSignMascot({
  character,
  mood = "idle",
  size = "md",
  animated = true,
  message,
  showSpeechBubble = true,
  layout = "horizontal",
  className,
}: SecureSignMascotProps) {
  const { t, playSound } = useApp();
  const [helpOpen, setHelpOpen] = useState(false);

  const meta = MASCOT_REGISTRY[character];
  const copy = t.mascots[meta.dictKey] as Record<string, string>;

  const resolvedMessage =
    message ||
    (mood === "celebrating" && copy.celebrating) ||
    (mood === "working" && copy.working) ||
    (mood === "happy" && copy.happy) ||
    (mood === "warning" && copy.warning) ||
    (mood === "sad" && copy.sad) ||
    copy.idle;

  const animClass = !animated
    ? ""
    : mood === "working"
      ? "animate-mascot-work"
      : mood === "celebrating"
        ? "animate-mascot-celebrate"
        : "animate-float-gentle";

  const activeGlow =
    mood === "celebrating" || mood === "happy"
      ? "rgba(52, 211, 153, 0.5)"
      : mood === "warning" || mood === "sad"
        ? "rgba(255, 92, 108, 0.5)"
        : meta.glowColor;

  return (
    <div
      className={cn(
        "relative flex gap-3.5",
        layout === "vertical" ? "flex-col items-center text-center" : "items-center",
        className
      )}
    >
      <button
        type="button"
        onClick={() => {
          playSound("select");
          setHelpOpen((prev) => !prev);
        }}
        aria-expanded={helpOpen}
        aria-label={`${copy.name} — ${t.common.clickMascotTip}`}
        title={t.common.clickMascotTip}
        className={cn(
          "group relative shrink-0 rounded-2xl bg-transparent p-1 transition-transform duration-200 hover:scale-[1.06] cursor-pointer focus-visible:outline-2",
          animClass
        )}
      >
        {/* Subtle ambient rim halo behind the isolated transparent cutout */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-2 -z-10 rounded-full blur-xl opacity-65 transition-opacity group-hover:opacity-95"
          style={{ background: `radial-gradient(circle, ${activeGlow} 0%, transparent 72%)` }}
        />

        <div className={cn("relative flex items-center justify-center", sizeMap[size])}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={meta.imageSrc}
            alt={`${copy.name} — ${copy.role}`}
            loading="lazy"
            className="h-full w-full object-contain drop-shadow-[0_14px_18px_rgba(3,6,18,0.55)]"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute right-0 bottom-0 flex h-5 w-5 items-center justify-center rounded-full border border-white/20 bg-black/55 text-[#F5F7FF] opacity-80 backdrop-blur-xs transition-opacity group-hover:opacity-100"
          >
            {mood === "celebrating" ? (
              <Sparkles className="h-3 w-3 text-[#C9F34A]" />
            ) : (
              <HelpCircle className="h-3 w-3 text-[#45DDF5]" />
            )}
          </span>
        </div>

        {/* Soft ground contact shadow */}
        <span
          aria-hidden="true"
          className="pointer-events-none mx-auto mt-0.5 block h-2 w-3/5 rounded-full bg-black/35 blur-xs"
        />
      </button>

      {showSpeechBubble && (
        <div className={cn("min-w-0 flex-1", layout === "vertical" && "max-w-xs")}>
          <div className="glass-surface-subtle relative rounded-2xl px-3.5 py-2.5 text-left">
            <div className="flex flex-col gap-0.5 sm:flex-row sm:flex-wrap sm:items-baseline sm:justify-between sm:gap-x-2">
              <span className="font-pixel-label whitespace-nowrap text-[10px] uppercase text-[var(--accent-cyan)]">
                {copy.name}
              </span>
              <span className="font-mono text-[10px] text-[var(--text-muted)]">
                {copy.role}
              </span>
            </div>
            <p className="mt-1 text-xs leading-relaxed text-[var(--text-primary)] sm:text-sm">
              {helpOpen ? copy.help : resolvedMessage}
            </p>
            {helpOpen && (
              <button
                type="button"
                onClick={() => setHelpOpen(false)}
                className="mt-2 inline-flex items-center gap-1 font-mono text-[10px] uppercase text-[var(--accent-cyan)] hover:underline cursor-pointer"
              >
                <X className="h-3 w-3" /> {t.common.close}
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
