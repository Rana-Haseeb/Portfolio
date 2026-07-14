"use client";

/** Fixed film-grain overlay that sits above everything and ignores pointers. */
export function Grain() {
  return <div className="grain-overlay" aria-hidden="true" />;
}
