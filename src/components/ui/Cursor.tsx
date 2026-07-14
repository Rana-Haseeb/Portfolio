"use client";

import { useEffect, useState } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";
import { useMediaQuery } from "@/hooks/useMediaQuery";

/**
 * A minimal custom cursor: an outer ring that lags with spring physics and a
 * precise center dot. Grows and labels itself when hovering interactive
 * elements tagged with [data-cursor]. Desktop / fine-pointer only.
 */
export function Cursor() {
  const fine = useMediaQuery("(hover: hover) and (pointer: fine)");
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const ringX = useSpring(x, { stiffness: 320, damping: 28, mass: 0.4 });
  const ringY = useSpring(y, { stiffness: 320, damping: 28, mass: 0.4 });

  const [hovering, setHovering] = useState(false);
  const [label, setLabel] = useState("");

  useEffect(() => {
    if (!fine) return;
    document.documentElement.classList.add("cursor-none-desktop");

    const move = (e: MouseEvent) => {
      x.set(e.clientX);
      y.set(e.clientY);
      const el = (e.target as HTMLElement)?.closest(
        "a, button, [data-cursor]"
      ) as HTMLElement | null;
      if (el) {
        setHovering(true);
        setLabel(el.getAttribute("data-cursor") || "");
      } else {
        setHovering(false);
        setLabel("");
      }
    };
    window.addEventListener("mousemove", move);
    return () => {
      window.removeEventListener("mousemove", move);
      document.documentElement.classList.remove("cursor-none-desktop");
    };
  }, [fine, x, y]);

  if (!fine) return null;

  return (
    <>
      {/* Center dot — pixel-accurate. Fixed white + mix-blend-difference means
          it inverts against whatever is behind it, so it stays visible in both
          light and dark themes. */}
      <motion.div
        className="cursor-dot bg-white"
        style={{ x, y, width: 6, height: 6, translateX: "-50%", translateY: "-50%" }}
        aria-hidden="true"
      />
      {/* Lagging ring */}
      <motion.div
        className="cursor-dot flex items-center justify-center border border-white"
        style={{
          x: ringX,
          y: ringY,
          translateX: "-50%",
          translateY: "-50%",
        }}
        animate={{
          width: hovering ? 56 : 30,
          height: hovering ? 56 : 30,
          backgroundColor: hovering ? "#ffffff" : "rgba(0,0,0,0)",
        }}
        transition={{ type: "spring", stiffness: 260, damping: 22 }}
        aria-hidden="true"
      >
        {label ? (
          <span className="font-mono text-[8px] uppercase tracking-widest text-paper mix-blend-normal">
            {label}
          </span>
        ) : null}
      </motion.div>
    </>
  );
}
