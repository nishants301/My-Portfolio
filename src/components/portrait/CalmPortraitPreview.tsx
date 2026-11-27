"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { looks, portrait } from "./asset";
import { posterStyle } from "./scenes";
import type { Engine, Tier } from "./engine";
import type { StageState } from "./director";

const FRAME = [0.06, 0.02, 0.94, 0.9] as const;
const REST = {
  yaw: 0, pitch: 0, surface: 1, points: 0.22, contour: 0, dissolve: 0,
  graph: 0, exposure: 1, visible: 1, sway: 0, rimSwing: 0,
};

/** Focused preview of the shared front-on relief treatment. */
export default function CalmPortraitPreview() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    let dead = false;
    let frame = 0;
    let engine: Engine | null = null;
    const tier: Tier = {
      small: true, points: [140, 175], surface: [100, 125], shadowSteps: 4,
      dpr: Math.min(window.devicePixelRatio || 1, 1.5),
    };

    const draw = (now: number) => {
      if (dead || !engine) return;
      const width = el.clientWidth;
      const height = el.clientHeight;
      const [u0, v0, u1, v1] = FRAME;
      const pivotU = portrait.landmarks.nose[0];
      const pivotV = portrait.landmarks.nose[1];
      const t = now / 1000;
      const state: StageState = {
        x: ((pivotU - u0) / (u1 - u0)) * width,
        y: ((pivotV - v0) / (v1 - v0)) * height,
        scale: width / (u1 - u0),
        yaw: 0,
        pitch: 0,
        look: looks.hero,
        beat: REST,
        graph: { x: 0, y: 0, w: 1, h: 1 },
        time: t, intro: 1, scan: 1, scanGain: 0,
      };
      engine.render(state, width, height);
      frame = requestAnimationFrame(draw);
    };

    const start = async () => {
      try {
        const { createEngine } = await import("./engine");
        const made = await createEngine(el, tier);
        if (dead) return made.dispose();
        engine = made;
        engine.resize(el.clientWidth, el.clientHeight);
        setReady(true);
        frame = requestAnimationFrame(draw);
      } catch {
        // The poster remains visible if WebGL is unavailable.
      }
    };
    void start();

    const resize = new ResizeObserver(() => engine?.resize(el.clientWidth, el.clientHeight));
    resize.observe(el);
    const lost = () => setReady(false);
    el.addEventListener("webglcontextlost", lost);

    return () => {
      dead = true;
      if (frame) cancelAnimationFrame(frame);
      resize.disconnect();
      el.removeEventListener("webglcontextlost", lost);
      engine?.dispose();
    };
  }, []);

  return (
    <div className="relative mx-auto aspect-[4/5] w-full max-w-[34rem] overflow-hidden rounded-2xl border border-rule bg-ground">
      <div className="absolute inset-0">
        <Image
          src={portrait.posters.hero}
          alt={portrait.alt}
          width={portrait.size[0]}
          height={portrait.size[1]}
          priority
          draggable={false}
          className="portrait-calm-wobble pointer-events-none"
          style={{ ...posterStyle(FRAME), opacity: ready ? 0 : 1, transition: "opacity 900ms ease" }}
        />
        <canvas
          ref={canvas}
          aria-hidden
          className="portrait-calm-wobble absolute inset-0 h-full w-full"
          style={{ opacity: ready ? 1 : 0, transition: "opacity 900ms ease" }}
        />
      </div>
    </div>
  );
}
