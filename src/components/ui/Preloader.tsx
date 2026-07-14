"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { site } from "@/data/site";
import { usePrefersReducedMotion } from "@/hooks/useMediaQuery";

/**
 * One-time intro curtain: a percentage counter races to 100 while the name
 * types in, then the panel splits and lifts to reveal the page. Skipped for
 * users who prefer reduced motion.
 */
export function Preloader() {
  const reduced = usePrefersReducedMotion();
  const [done, setDone] = useState(false);
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (reduced) {
      setDone(true);
      return;
    }
    document.body.style.overflow = "hidden";
    let raf = 0;
    const start = performance.now();
    const duration = 1500;

    const tick = (now: number) => {
      const progress = Math.min((now - start) / duration, 1);
      // easeOutExpo for a snappy finish
      const eased = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
      setCount(Math.round(eased * 100));
      if (progress < 1) {
        raf = requestAnimationFrame(tick);
      } else {
        setTimeout(() => setDone(true), 350);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [reduced]);

  useEffect(() => {
    if (done) document.body.style.overflow = "";
  }, [done]);

  if (reduced) return null;

  return (
    <AnimatePresence>
      {!done && (
        <motion.div
          className="fixed inset-0 z-[10000] flex flex-col items-center justify-center bg-paper"
          exit={{ y: "-100%" }}
          transition={{ duration: 0.8, ease: [0.76, 0, 0.24, 1] }}
        >
          <motion.span
            className="eyebrow mb-6"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.1 }}
          >
            Loading portfolio
          </motion.span>
          <div className="font-display text-5xl font-extrabold tracking-tightest text-ink sm:text-7xl">
            {site.initials}
            <span className="text-oxide">.</span>
          </div>
          <div className="mt-8 flex w-56 items-center justify-between font-mono text-xs text-muted sm:w-72">
            <span>{site.shortName}</span>
            <span className="tabular-nums text-ink">{count}%</span>
          </div>
          <div className="mt-2 h-px w-56 overflow-hidden bg-line sm:w-72">
            <motion.div
              className="h-full bg-oxide"
              initial={{ width: "0%" }}
              animate={{ width: `${count}%` }}
              transition={{ duration: 0.1 }}
            />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
