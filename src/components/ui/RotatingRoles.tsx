"use client";

import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { site } from "@/data/site";

/**
 * Cycles through the roles list with a vertical flip.
 *
 * Uses a grid "stack": an invisible sizer (the longest role) and the animated
 * role occupy the exact same grid cell, so width and baseline are pinned to the
 * sizer and the animated copies can never reflow or overlap neighboring lines
 * (the overlap bug from the first pass). overflow-hidden clips the slide.
 */
export function RotatingRoles() {
  const [i, setI] = useState(0);

  const longest = useMemo(
    () =>
      site.roles.reduce((a, b) => (b.length > a.length ? b : a), site.roles[0]),
    []
  );

  useEffect(() => {
    const id = setInterval(
      () => setI((prev) => (prev + 1) % site.roles.length),
      2600
    );
    return () => clearInterval(id);
  }, []);

  return (
    <span className="relative inline-grid whitespace-nowrap align-baseline">
      <span
        className="invisible col-start-1 row-start-1"
        aria-hidden="true"
      >
        {longest}
      </span>
      <span className="col-start-1 row-start-1 overflow-hidden">
        {/* wait mode: the current role fully flips out before the next flips in,
            so exactly one role is ever mounted (no stacking) and it can't overlap
            neighboring text. The role sits at the end of its own line, so the
            width the sizer reserves is just harmless trailing space. */}
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={site.roles[i]}
            initial={{ y: "105%" }}
            animate={{ y: "0%" }}
            exit={{ y: "-105%" }}
            transition={{ duration: 0.4, ease: [0.76, 0, 0.24, 1] }}
            className="block whitespace-nowrap text-oxide"
          >
            {site.roles[i]}
          </motion.span>
        </AnimatePresence>
      </span>
    </span>
  );
}
