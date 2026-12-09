"use client";

import React, { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import FlipCard from "@/components/FlipCard";
import { useApp } from "@/components/providers/app-provider";
import { SafeVoxelImage } from "@/components/ui/safe-voxel-image";

/**
 * SINGLE DUAL-SURFACE FLIPCARD GATEWAY — Dashboard Center Column
 * - Front: Full-bleed user-supplied voxel adventure photo (/images/cards/ruang-modul-cover.jpg)
 *          with high-gloss acrylic sheen, hover light sweep, interactive glare, no white border,
 *          and no click instruction text.
 * - Back:  Dark midnight navy glass (#101923 -> #172332) with minimal text-only 2-col module list & CTA.
 */
export function RuangModulFlipGateway() {
  const router = useRouter();
  const { t, playSound } = useApp();

  const hostRef = useRef<HTMLDivElement | null>(null);
  const [flipped, setFlipped] = useState(false);
  const [dims, setDims] = useState<{ width: number; height: number }>({
    width: 296,
    height: 416,
  });

  useEffect(() => {
    const el = hostRef.current;
    if (!el) return;

    const update = () => {
      const avail = Math.floor(el.getBoundingClientRect().width);
      if (avail <= 0) return;
      const width = Math.min(308, Math.max(256, avail - 16));
      const height = Math.round(Math.min(436, Math.max(384, width * 1.4)));
      setDims((prev) => (prev.width === width && prev.height === height ? prev : { width, height }));
    };

    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    window.addEventListener("resize", update, { passive: true });
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", update);
    };
  }, []);

  const gw = t.platform.gatewayFlip;

  const moduleEntries = gw.modules.map((name, idx) => ({
    num: String(idx + 1).padStart(2, "0"),
    name,
  }));

  const handleEnterModules = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    playSound("openModule");
    router.push("/modules");
  };

  return (
    <div
      ref={hostRef}
      data-dashboard-flipcard="ruang-modul-gateway"
      className="flex w-full items-center justify-center overflow-visible py-2"
    >
      <FlipCard
        className="securesign-flipcard"
        flipped={flipped}
        onFlipChange={(next) => {
          playSound("cardFlip");
          setFlipped(next);
        }}
        axis="y"
        flipOnClick
        draggable={false}
        tilt
        tiltMax={6}
        glare
        glareOpacity={0.32}
        hoverScale={1.02}
        perspective={1250}
        stiffness={170}
        damping={23}
        width={dims.width}
        height={dims.height}
        radius={24}
        background="transparent"
        color="#F0F4F8"
        shadow
        shadowColor="#061526"
        shadowOpacity={0.28}
        ariaLabel={gw.frontTitle}
        front={
          <div className="relative h-full w-full overflow-hidden rounded-[24px]">
            {/* Full-bleed user-supplied voxel adventure artwork */}
            <SafeVoxelImage
              src="/images/cards/ruang-modul-cover.jpg"
              alt="SecureSign Ruang Modul"
              fallbackKind="crypto"
              className="h-full w-full object-cover object-[50%_72%] select-none"
            />

            {/* High-gloss acrylic sheen + dynamic hover light sweep */}
            <span aria-hidden="true" className="ss-glossy-coating" />
            <span aria-hidden="true" className="ss-glossy-sweep" />

            {/* Delicate bottom readability scrim (keeps characters bright & unobstructed) */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-slate-950/78 via-slate-950/24 to-transparent"
            />

            {/* Top subtle floating badge in sky area */}
            <div className="absolute inset-x-4 top-4 flex items-center justify-center">
              <span className="rounded-full bg-slate-950/38 px-3 py-1 font-mono text-[9.5px] font-bold uppercase tracking-[0.14em] text-white/95 backdrop-blur-md">
                {gw.badge}
              </span>
            </div>

            {/* Bottom clean title only (NO click instruction, NO white rim) */}
            <div className="absolute inset-x-4 bottom-4 text-center">
              <h2 className="font-display-heading text-lg font-black uppercase tracking-wider text-white drop-shadow-[0_3px_12px_rgba(2,8,23,0.92)] sm:text-xl">
                {gw.frontTitle}
              </h2>
            </div>
          </div>
        }
        back={
          <div className="relative flex h-full w-full flex-col justify-between px-6 py-6 text-left text-[#F0F4F8]">
            {/* Minimal Editorial Heading & Supporting Copy (Zero logos, zero icons) */}
            <div className="space-y-1.5">
              <h3 className="font-sans text-lg font-bold tracking-tight text-[#F0F4F8]">
                {gw.backTitle}
              </h3>
              <p className="text-[11.5px] leading-relaxed text-[#A8B5C5]">
                {gw.backDesc}
              </p>
            </div>

            {/* Clean Two-Column Text-Only List of Exactly Six Modules */}
            <ol className="my-3 grid grid-cols-2 gap-x-4 gap-y-3 py-3">
              {moduleEntries.map((item) => (
                <li key={item.num} className="min-w-0">
                  <span className="block font-mono text-[9.5px] font-medium tracking-wider text-[#6E859E]">
                    {item.num}
                  </span>
                  <span className="mt-0.5 block text-[11px] font-semibold leading-snug tracking-wide text-[#F0F4F8]">
                    {item.name}
                  </span>
                </li>
              ))}
            </ol>

            {/* Minimalist Editorial CTA (guarded against re-flipping, zero bright block/borders) + Return Hint */}
            <div className="space-y-2.5">
              <button
                type="button"
                data-flip-action="true"
                data-enter-ruang-modul="true"
                onClick={handleEnterModules}
                className="flex h-10 w-full cursor-pointer items-center justify-center rounded-xl bg-white/[0.08] px-4 font-sans text-xs font-medium tracking-wide text-[#F0F4F8] transition-colors hover:bg-white/[0.15] focus:outline-none"
              >
                {gw.cta}
              </button>
              <p className="text-center text-[10.5px] text-[#7F94AA]">
                {gw.backHint}
              </p>
            </div>
          </div>
        }
      />
    </div>
  );
}
