"use client";

import { useRef, type ReactNode } from "react";
import { DUR, EASE_CSS } from "@/lib/motion";

/**
 * Magnetic hover for primary CTAs.
 *
 * Desktop-only by design: it keys off a fine pointer, so touch devices get a
 * plain button with no phantom offset. The transform is written inside rAF
 * rather than through state, so a pointer sweep never re-renders React.
 *
 * The child is only translated — never scaled or moved far enough to make the
 * control hard to hit, which is the usual failure of this effect.
 */
export default function Magnetic({
  children,
  strength = 0.28,
}: {
  children: ReactNode;
  strength?: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const frame = useRef(0);

  const move = (e: React.MouseEvent) => {
    const el = ref.current;
    if (!el || frame.current) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const r = el.getBoundingClientRect();
    const dx = e.clientX - (r.left + r.width / 2);
    const dy = e.clientY - (r.top + r.height / 2);

    frame.current = requestAnimationFrame(() => {
      // Clamped so the control never runs away from the cursor.
      const x = Math.max(-14, Math.min(14, dx * strength));
      const y = Math.max(-10, Math.min(10, dy * strength));
      el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      frame.current = 0;
    });
  };

  const reset = () => {
    const el = ref.current;
    if (!el) return;
    if (frame.current) cancelAnimationFrame(frame.current);
    frame.current = 0;
    el.style.transform = "";
  };

  return (
    <span
      onMouseMove={move}
      onMouseLeave={reset}
      className="inline-block"
    >
      <span
        ref={ref}
        className="inline-block will-change-transform"
        style={{ transition: `transform ${DUR.hover}s ${EASE_CSS.spring}` }}
      >
        {children}
      </span>
    </span>
  );
}
