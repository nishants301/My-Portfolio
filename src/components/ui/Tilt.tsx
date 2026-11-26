"use client";

import { useRef, type ReactNode } from "react";
import { DUR, EASE_CSS } from "@/lib/motion";

/**
 * Gives a project visual a little physical presence: it leans toward the
 * pointer, a few degrees at most, in perspective.
 *
 * Fine pointers only, and never under reduced motion. The transform is written
 * inside requestAnimationFrame, so sweeping the pointer across it does not
 * re-render anything.
 */
export default function Tilt({ children, max = 4 }: { children: ReactNode; max?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const frame = useRef(0);

  const move = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el || frame.current || e.pointerType !== "mouse") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const r = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    frame.current = requestAnimationFrame(() => {
      el.style.transform = `rotateY(${(x * max * 2).toFixed(2)}deg) rotateX(${(-y * max * 2).toFixed(2)}deg)`;
      frame.current = 0;
    });
  };

  const leave = () => {
    if (frame.current) cancelAnimationFrame(frame.current);
    frame.current = 0;
    if (ref.current) ref.current.style.transform = "";
  };

  return (
    <div onPointerMove={move} onPointerLeave={leave} style={{ perspective: "1100px" }}>
      <div
        ref={ref}
        className="will-change-transform"
        style={{ transition: `transform ${DUR.slow}s ${EASE_CSS.out}`, transformStyle: "preserve-3d" }}
      >
        {children}
      </div>
    </div>
  );
}
