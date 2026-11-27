"use client";

import { useEffect, useRef } from "react";
import { Director } from "./director";
import type { Engine, Tier } from "./engine";
import { setStatus, stage } from "./store";

/** How long the live stage may take before the still is shown in its place. */
const LATE_AFTER = 2200;

/** Decides how much to draw. Decided once, from what the device says about itself. */
function pickTier(): Tier {
  const cores = navigator.hardwareConcurrency ?? 4;
  const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8;
  const small = window.innerWidth < 900 || cores <= 4 || memory <= 4;
  const dpr = Math.min(window.devicePixelRatio || 1, memory <= 2 ? 1 : 1.5);
  if (small) return { small, points: [140, 175], surface: [100, 125], shadowSteps: 4, dpr };
  return cores >= 8
    ? { small, points: [280, 350], surface: [200, 250], shadowSteps: 10, dpr }
    : { small, points: [220, 275], surface: [160, 200], shadowSteps: 8, dpr };
}

/**
 * The live portrait: one fixed, full-viewport canvas behind the page.
 *
 * Guards, in the order they are checked:
 *  - prefers-reduced-motion: no stage at all. The stills carry the page.
 *  - no WebGL2: the same.
 *  - slow arrival: after LATE_AFTER the still comes up, and the stage
 *    cross-fades in over it when it is ready instead of replaying the opening.
 *  - phone-class device: the still is there from the first paint, and the
 *    stage boots only once the page has loaded and the main thread is idle.
 *  - a lost context or any load failure: back to the stills.
 *  - hidden tab, or nothing of the portrait on screen: the frame loop stops.
 * three.js is imported only after the first three have passed.
 */
export default function Stage() {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = canvas.current;
    if (!el) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setStatus("static");
      return;
    }
    let supported = false;
    try {
      // Probed on a throwaway canvas: asking the real one would fix its context type.
      supported = Boolean(document.createElement("canvas").getContext("webgl2"));
    } catch { /* treated as unsupported */ }
    if (!supported) {
      setStatus("static");
      return;
    }

    let dead = false;
    let engine: Engine | null = null;
    let frame = 0;
    let last = 0;
    let idle = 0;
    const director = new Director();
    const tier = pickTier();
    // On a phone the still is already on screen (CSS shows it there from the first paint), so
    // the stage is an enhancement that arrives later and cross-fades in. Say so straight away.
    if (tier.small) setStatus("late");
    const late = window.setTimeout(() => stage.status === "pending" && setStatus("late"), LATE_AFTER);

    const tick = (now: number) => {
      frame = 0;
      if (dead || !engine) return;
      // Capped only against a long stall. Every motion here is time-based and stable at any step,
      // so a slow device gets fewer frames of the same movement, not a slower movement.
      const dt = Math.min(0.5, Math.max(0.001, (now - last) / 1000));
      last = now;
      const state = director.compute(now, dt, window.innerHeight);
      // The relief stays front-on; the shared CSS layer handles its tiny wobble.
      state.yaw = 0;
      state.pitch = 0;
      engine.render(state, el.clientWidth, el.clientHeight);
      // Nothing of the portrait on screen: stop drawing until the page moves again.
      idle = state.beat.visible < 0.004 ? idle + 1 : 0;
      if (idle < 6 && !document.hidden) frame = requestAnimationFrame(tick);
    };
    const wake = () => {
      if (frame || dead || !engine || document.hidden) return;
      idle = 0;
      last = performance.now() - 16;
      frame = requestAnimationFrame(tick);
    };

    const fail = () => {
      dead = true;
      if (frame) cancelAnimationFrame(frame);
      window.clearTimeout(late);
      setStatus("static");
    };

    const boot = async () => {
      if (dead) return;
      try {
        const { createEngine } = await import("./engine");
        const made = await createEngine(el, tier);
        if (dead) {
          made.dispose();
          return;
        }
        engine = made;
        engine.resize(el.clientWidth, el.clientHeight);
        director.query();
        window.clearTimeout(late);
        let seen = false;
        try {
          seen = sessionStorage.getItem("ns:opened") === "1";
          sessionStorage.setItem("ns:opened", "1");
        } catch { /* storage can be blocked; the opening simply plays */ }
        // The full opening plays once per visit, and only if the still is not already up.
        director.begin(seen || stage.status === "late");
        setStatus("live");
        wake();
      } catch {
        fail();
      }
    };

    // A desktop starts at once, so the opening plays as the page arrives. A phone waits until
    // the page has loaded and the main thread is idle: words and the still first, the 3D after.
    let idleHandle = 0;
    const whenIdle = () => {
      if (typeof window.requestIdleCallback === "function") idleHandle = window.requestIdleCallback(() => void boot(), { timeout: 2500 });
      else idleHandle = window.setTimeout(() => void boot(), 600);
    };
    if (!tier.small) void boot();
    else if (document.readyState === "complete") whenIdle();
    else window.addEventListener("load", whenIdle, { once: true });

    const onResize = () => {
      engine?.resize(el.clientWidth, el.clientHeight);
      wake();
    };
    const onPointer = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      stage.pointerX = (e.clientX / window.innerWidth) * 2 - 1;
      stage.pointerY = (e.clientY / window.innerHeight) * 2 - 1;
    };
    // Any deliberate input ends the opening early. Nothing is ever blocked while it plays.
    const skip = () => { stage.skipIntro = true; };
    const lost = (e: Event) => {
      e.preventDefault();
      fail();
    };

    const ro = new ResizeObserver(onResize);
    ro.observe(el);
    window.addEventListener("scroll", wake, { passive: true });
    window.addEventListener("pointermove", onPointer, { passive: true });
    document.addEventListener("visibilitychange", wake);
    el.addEventListener("webglcontextlost", lost);
    const skippers = ["wheel", "touchstart", "keydown", "pointerdown"] as const;
    skippers.forEach((type) => window.addEventListener(type, skip, { passive: true, once: true }));

    return () => {
      dead = true;
      if (frame) cancelAnimationFrame(frame);
      window.clearTimeout(late);
      window.removeEventListener("load", whenIdle);
      if (typeof window.cancelIdleCallback === "function") window.cancelIdleCallback(idleHandle);
      else window.clearTimeout(idleHandle);
      ro.disconnect();
      window.removeEventListener("scroll", wake);
      window.removeEventListener("pointermove", onPointer);
      document.removeEventListener("visibilitychange", wake);
      el.removeEventListener("webglcontextlost", lost);
      skippers.forEach((type) => window.removeEventListener(type, skip));
      engine?.dispose();
    };
  }, []);

  return <canvas ref={canvas} aria-hidden className="stage-canvas portrait-calm-wobble pointer-events-none fixed left-0 top-0 z-0 w-full" />;
}
