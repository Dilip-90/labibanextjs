"use client";

import { motion } from "motion/react";
import type { ReactNode } from "react";
import { useSyncExternalStore } from "react";
import {
  reducedMotionSnapshot,
  reducedMotionServerSnapshot,
  subscribeReducedMotion,
} from "@/lib/reducedMotion";

const EASE = [0.22, 1, 0.36, 1] as const;

type Direction = "up" | "down" | "left" | "right" | "none";

const offset: Record<Direction, { x: number; y: number }> = {
  up: { x: 0, y: 28 },
  down: { x: 0, y: -28 },
  left: { x: 36, y: 0 },
  right: { x: -36, y: 0 },
  none: { x: 0, y: 0 },
};

/*
 * These reveals are animated in JavaScript, so the stylesheet's
 * `prefers-reduced-motion` rule does not apply to them. When the visitor has
 * asked for reduced motion the travel is dropped and only a short fade is
 * left, which is the part of the effect that does not move anything.
 */
function useReducedMotion(): boolean {
  return useSyncExternalStore(
    subscribeReducedMotion,
    reducedMotionSnapshot,
    reducedMotionServerSnapshot,
  );
}

export function Reveal({
  children,
  delay = 0,
  duration = 0.7,
  direction = "up",
  className,
  once = true,
}: {
  children: ReactNode;
  delay?: number;
  duration?: number;
  direction?: Direction;
  className?: string;
  once?: boolean;
}) {
  const still = useReducedMotion();
  const { x, y } = still ? offset.none : offset[direction];

  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, x, y }}
      whileInView={{ opacity: 1, x: 0, y: 0 }}
      viewport={{ once, margin: "-80px" }}
      transition={{
        duration: still ? 0.2 : duration,
        delay: still ? 0 : delay,
        ease: EASE,
      }}
    >
      {children}
    </motion.div>
  );
}

/** The gap between one item appearing and the next. */
const STAGGER_STEP = 0.09;
/** Beyond this many places the wait stops growing, so a long grid still
    finishes its entrance rather than trailing off for several seconds. */
const STAGGER_CAP = 8;

/*
 * A plain wrapper. The reveal belongs to each item, not to the group.
 *
 * The group used to hold the animation and hand it down through variants,
 * triggered by `whileInView` with `once`. That works for the items present
 * when the group first scrolls into view and for no others: items added
 * afterwards — the next page of results, a narrowed set of filters, another
 * tab of the catalogue — mounted into the group's `hidden` state and waited
 * for a trigger that, being `once`, had already been spent. They stayed at
 * nought opacity: laid out, measured, carrying their images, and invisible.
 * Clicking through to page two of the shop left an empty column behind.
 */
export function StaggerGroup({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return <div className={className}>{children}</div>;
}

export function StaggerItem({
  children,
  className,
  index = 0,
}: {
  children: ReactNode;
  className?: string;
  /** Its place in the group, which sets how long it waits its turn. */
  index?: number;
}) {
  /* Reads the same store as everything else that moves on the page. */
  const still = useReducedMotion();

  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: still ? 0 : 26 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-70px" }}
      transition={{
        duration: still ? 0.2 : 0.7,
        delay: still ? 0 : 0.05 + Math.min(index, STAGGER_CAP) * STAGGER_STEP,
        ease: EASE,
      }}
    >
      {children}
    </motion.div>
  );
}
