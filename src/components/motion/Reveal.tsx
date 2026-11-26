"use client";

import { useEffect, useRef, type ElementType, type ReactNode } from "react";

/**
 * Scroll-entrance wrapper.
 *
 * One IntersectionObserver per element, disconnected the moment it fires, and
 * the motion itself is a CSS transition on opacity and transform — so a reveal
 * never measures layout, never causes a shift, and costs nothing afterwards.
 * (This used to be GSAP ScrollTrigger; measuring showed its start-up refresh
 * was the largest single block of main-thread work on a phone.)
 *
 * The hidden state only exists when scripts are running (`html[data-js]`) and
 * the visitor has not asked for reduced motion — see globals.css. Otherwise
 * the resting state is the visible state, and nothing can be stranded.
 */
export default function Reveal({
  children,
  as: Tag = "div",
  className = "",
  /** Bring the direct children in one after another instead of as one block. */
  stagger = false,
  /** Seconds to wait once in view. */
  delay = 0,
}: {
  children: ReactNode;
  as?: ElementType;
  className?: string;
  stagger?: boolean;
  delay?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!("IntersectionObserver" in window)) {
      el.dataset.in = "1";
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        el.dataset.in = "1";
        io.disconnect();
      },
      { threshold: 0.05, rootMargin: "0px 0px -8% 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // TS cannot narrow a generic ElementType's props, so the tag is cast to a
  // plain HTML-attribute component here.
  const Component = Tag as React.ComponentType<
    React.HTMLAttributes<HTMLElement> & { ref?: React.Ref<HTMLDivElement>; "data-reveal"?: string }
  >;

  return (
    <Component
      ref={ref}
      data-reveal={stagger ? "stagger" : "block"}
      className={className}
      style={delay ? ({ "--reveal-delay": `${delay}s` } as React.CSSProperties) : undefined}
    >
      {children}
    </Component>
  );
}
