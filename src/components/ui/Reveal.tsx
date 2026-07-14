"use client";

import { motion } from "framer-motion";
import type { ReactNode } from "react";

/**
 * Scroll-into-view reveal wrapper. Fades + rises children once, honoring
 * reduced-motion automatically (Framer respects the OS setting via `whileInView`
 * with a static fallback because transforms are minimal).
 */
export function Reveal({
  children,
  delay = 0,
  y = 24,
  className,
  as = "div",
}: {
  children: ReactNode;
  delay?: number;
  y?: number;
  className?: string;
  as?: "div" | "li" | "span" | "section";
}) {
  const MotionTag = motion[as];
  return (
    <MotionTag
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.7, delay, ease: [0.21, 0.47, 0.32, 0.98] }}
    >
      {children}
    </MotionTag>
  );
}
