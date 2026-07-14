"use client";

import { useEffect, useState } from "react";
import { useTheme } from "next-themes";

/** Sun/moon theme switch. Renders a stable placeholder until mounted to avoid hydration mismatch. */
export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  const isDark = resolvedTheme === "dark";

  return (
    <button
      type="button"
      aria-label="Toggle color theme"
      data-cursor="theme"
      onClick={() => setTheme(isDark ? "light" : "dark")}
      className="group relative flex h-9 w-9 items-center justify-center rounded-full border border-line text-ink transition-colors hover:border-oxide"
    >
      {mounted ? (
        <span className="text-sm transition-transform duration-500 group-hover:rotate-45">
          {isDark ? "☾" : "☀"}
        </span>
      ) : (
        <span className="text-sm">◌</span>
      )}
    </button>
  );
}
