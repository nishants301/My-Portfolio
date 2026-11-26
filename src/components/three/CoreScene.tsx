"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { Canvas } from "@react-three/fiber";
import Core from "./Core";

/**
 * Mounts the computational core, and carries every performance guard:
 *
 * - WebGL is probed before mounting; without it we render a static fallback.
 * - Device pixel ratio is capped at 1.5. A soft, rim-lit scene gains nothing
 *   from 3x and pays nine times the fragment cost.
 * - Quality drops to half geometry on low-core devices.
 * - The frame loop stops when the tab is hidden *or* the hero scrolls out of
 *   view, so an idle background tab is not spinning a GPU.
 * - prefers-reduced-motion renders the fallback instead of an animated scene.
 *
 * Scroll progress is passed through a ref rather than state: it updates every
 * frame, and routing that through React would re-render the tree continuously.
 */

function Fallback() {
  return (
    <div className="absolute inset-0" aria-hidden>
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 50% 46%, rgba(200,247,81,0.16) 0%, rgba(200,247,81,0.05) 26%, transparent 62%)",
        }}
      />
      {/* A still ring, so the space still reads as deliberate rather than empty. */}
      <svg className="absolute inset-0 h-full w-full" viewBox="0 0 400 400" aria-hidden>
        <circle cx="200" cy="200" r="88" fill="none" stroke="#f2efe8" strokeOpacity="0.14" />
        <circle cx="200" cy="200" r="124" fill="none" stroke="#f2efe8" strokeOpacity="0.09" />
        <circle cx="200" cy="200" r="60" fill="none" stroke="#c8f751" strokeOpacity="0.3" />
      </svg>
    </div>
  );
}

export default function CoreScene() {
  const host = useRef<HTMLDivElement>(null);
  const scroll = useRef(0);

  const [support, setSupport] = useState<null | boolean>(null);
  const [quality, setQuality] = useState<"high" | "low">("high");
  const [running, setRunning] = useState(true);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setSupport(false);
      return;
    }
    try {
      const c = document.createElement("canvas");
      const gl = c.getContext("webgl2") || c.getContext("webgl");
      setSupport(Boolean(gl));
    } catch {
      setSupport(false);
      return;
    }
    const cores = navigator.hardwareConcurrency ?? 4;
    setQuality(cores >= 8 && window.innerWidth >= 1024 ? "high" : "low");
  }, []);

  // Pause when the hero leaves the viewport or the tab is hidden.
  useEffect(() => {
    const el = host.current;
    if (!el) return;

    let visible = true;
    let onscreen = true;
    const sync = () => setRunning(visible && onscreen);

    const io = new IntersectionObserver(
      ([e]) => { onscreen = e.isIntersecting; sync(); },
      { threshold: 0.01 }
    );
    io.observe(el);

    const onVis = () => { visible = !document.hidden; sync(); };
    document.addEventListener("visibilitychange", onVis);

    return () => { io.disconnect(); document.removeEventListener("visibilitychange", onVis); };
  }, []);

  // Scroll progress 0→1 across the hero's own height.
  useEffect(() => {
    let frame = 0;
    const onScroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        const el = host.current;
        if (el) {
          const h = el.offsetHeight || 1;
          scroll.current = Math.min(1, Math.max(0, window.scrollY / h));
        }
        frame = 0;
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div ref={host} className="absolute inset-0" aria-hidden>
      {support === false && <Fallback />}
      {support === true && (
        <Canvas
          camera={{ position: [0, 0, 7.2], fov: 42 }}
          dpr={[1, 1.5]}
          gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
          frameloop={running ? "always" : "never"}
          style={{ pointerEvents: "none" }}
        >
          <Suspense fallback={null}>
            <Core quality={quality} scrollRef={scroll} />
          </Suspense>
        </Canvas>
      )}
    </div>
  );
}
