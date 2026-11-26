/**
 * The single source of truth for motion.
 *
 * Three curves and five durations cover the whole site, and none of them
 * overshoots: the subject is a sculpture, and things with weight do not bounce.
 * The same curves are declared as --ease-* in globals.css.
 */

/** Cubic-bezier control points. */
export const EASE = {
  /** Arrival. Reveals and anything entering the frame. */
  out: [0.16, 1, 0.3, 1],
  /** State change. Something that was one thing becomes another. */
  inOut: [0.65, 0, 0.35, 1],
  /** Hover and press. Short, quiet. */
  soft: [0.33, 1, 0.68, 1],
} as const;

const css = (e: readonly number[]) => `cubic-bezier(${e.join(",")})`;

export const EASE_CSS = {
  out: css(EASE.out),
  inOut: css(EASE.inOut),
  soft: css(EASE.soft),
} as const;

/** Seconds, named by intent. */
export const DUR = {
  fast: 0.18,
  base: 0.32,
  slow: 0.6,
  reveal: 1.05,
  /** The opening: darkness to a lit portrait. Skippable, and never blocks input. */
  intro: 2.6,
} as const;

/** True when the visitor has asked for less motion. Safe on the server (false). */
export const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const smoothstep = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a || 1e-9));
  return t * t * (3 - 2 * t);
};
/** Frame-rate independent approach: how far to move toward a target this frame. */
export const damp = (rate: number, dt: number) => 1 - Math.exp(-rate * dt);
