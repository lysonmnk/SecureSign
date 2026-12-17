"use client";

import React from "react";
import { motion } from "motion/react";
import { cn } from "@/lib/utils/format";
import {
  APPLE_EASE,
  INSTANT_TRANSITION,
  STAGGER_MAX_ITEMS,
  STAGGER_STEP,
  useMotionAllowed,
} from "@/lib/motion/presets";

export function StaggerGroup({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return <div className={className}>{children}</div>;
}

export function StaggerItem({
  index = 0,
  children,
  className,
  layoutPosition = false,
}: {
  index?: number;
  children: React.ReactNode;
  className?: string;
  layoutPosition?: boolean;
}) {
  const motionAllowed = useMotionAllowed();
  const cappedIndex = Math.min(index, STAGGER_MAX_ITEMS);
  const delay = index < STAGGER_MAX_ITEMS ? cappedIndex * STAGGER_STEP : 0;

  return (
    <motion.div
      layout={layoutPosition ? "position" : undefined}
      initial={motionAllowed ? { opacity: 0, y: 8 } : false}
      animate={{ opacity: 1, y: 0 }}
      transition={
        motionAllowed
          ? { duration: 0.24, delay, ease: APPLE_EASE }
          : INSTANT_TRANSITION
      }
      className={cn(className)}
    >
      {children}
    </motion.div>
  );
}
