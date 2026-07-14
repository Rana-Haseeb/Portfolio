/** Tiny classnames helper — filters falsy values and joins with spaces. */
export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}

/** Clamp a number to a range. */
export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

/** Linear interpolation — used by the cursor cat for smooth chasing. */
export function lerp(start: number, end: number, amount: number): number {
  return start + (end - start) * amount;
}
