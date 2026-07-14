"use client";

import { useRef, useState, type ReactNode } from "react";
import { useMediaQuery } from "@/hooks/useMediaQuery";

/**
 * A real magnifying-glass lens (rebuilt from the skills magnifier on
 * aayushbharti.in). The children are rendered normally, and a second, scaled
 * clone is rendered inside a circular glass lens that tracks the cursor —
 * so the area under the glass appears genuinely magnified and aligned.
 *
 * Desktop / fine-pointer only; on touch it simply renders the grid.
 */
export function Magnifier({
  children,
  zoom = 1.9,
  size = 200,
}: {
  children: ReactNode;
  zoom?: number;
  size?: number;
}) {
  const fine = useMediaQuery("(hover: hover) and (pointer: fine)");
  const containerRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(false);
  const [rect, setRect] = useState({ w: 0, h: 0, left: 0, top: 0 });
  const [pointer, setPointer] = useState({ x: 0, y: 0 });

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = containerRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    setRect({ w: r.width, h: r.height, left: r.left, top: r.top });
    setPointer({ x: e.clientX - r.left, y: e.clientY - r.top });
  };

  const showLens = fine && active;

  return (
    <div
      ref={containerRef}
      onMouseEnter={() => setActive(true)}
      onMouseLeave={() => setActive(false)}
      onMouseMove={handleMove}
      className="relative"
      data-cursor={fine ? "zoom" : undefined}
    >
      {children}

      {showLens ? (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute z-30 overflow-hidden rounded-full"
          style={{
            width: size,
            height: size,
            left: pointer.x - size / 2,
            top: pointer.y - size / 2,
            boxShadow:
              "0 0 0 2px var(--color-oxide), 0 0 0 8px color-mix(in srgb, var(--color-oxide) 22%, transparent), 0 20px 40px -12px rgba(0,0,0,0.55), inset 0 0 40px rgba(0,0,0,0.25)",
            background: "var(--color-paper)",
          }}
        >
          {/* Magnified clone, offset so the point under the cursor is centered */}
          <div
            style={{
              position: "absolute",
              width: rect.w,
              height: rect.h,
              transformOrigin: "0 0",
              transform: `translate(${size / 2 - pointer.x * zoom}px, ${
                size / 2 - pointer.y * zoom
              }px) scale(${zoom})`,
            }}
          >
            {children}
          </div>

          {/* Glass gloss */}
          <div
            className="pointer-events-none absolute inset-0 rounded-full"
            style={{
              background:
                "radial-gradient(120% 120% at 30% 25%, rgba(255,255,255,0.16), transparent 45%)",
            }}
          />
        </div>
      ) : null}
    </div>
  );
}
