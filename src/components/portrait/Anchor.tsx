"use client";

import Image from "next/image";
import { useRef } from "react";
import { clamp, lerp } from "@/lib/motion";
import { portrait } from "./asset";
import { posterStyle, sceneById, type SceneId } from "./scenes";
import { recenter, stage, useStage } from "./store";

/**
 * Where the portrait goes in a scene — and three other things, because they
 * all have to occupy exactly the same box:
 *
 *  1. The box itself. The stage draws the framed part of the bust into it, so
 *     composition is ordinary CSS and is responsive for free.
 *  2. The still. A real <img>, lit by the same model as the live frame. It is
 *     what reduced-motion visitors, crawlers and WebGL-less browsers get.
 *  3. The handle. Dragging it turns the head; so do the arrow keys.
 *
 * Touch drags only take the horizontal axis (touch-action: pan-y), so a thumb
 * resting on the portrait still scrolls the page.
 */
export default function Anchor({
  scene,
  className = "",
  interactive = false,
  describe = false,
  priority = false,
  sizes = "(min-width: 1024px) 50vw, 100vw",
}: {
  scene: SceneId;
  className?: string;
  /** Whether the visitor may turn the portrait from this box. */
  interactive?: boolean;
  /** Give the still its alt text. Only one anchor per page should, or it is announced repeatedly. */
  describe?: boolean;
  priority?: boolean;
  sizes?: string;
}) {
  const def = sceneById(scene);
  const live = useStage(() => stage.status === "live", false);
  const turned = useStage(() => stage.turned, false);
  const everTurned = useStage(() => stage.everTurned, false);
  const drag = useRef({ id: -1, x: 0, y: 0, t: 0, w: 1 });
  const active = live && interactive;

  const down = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!active || (e.pointerType === "mouse" && e.button !== 0)) return;
    if ((e.target as HTMLElement).closest("button, a")) return;
    drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now(), w: e.currentTarget.clientWidth || 1 };
    stage.dragging = true;
    stage.recentering = false;
    stage.vYaw = 0;
    stage.vPitch = 0;
    stage.lastInput = drag.current.t;
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const move = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!stage.dragging || e.pointerId !== d.id) return;
    const now = performance.now();
    const dt = Math.max(0.004, (now - d.t) / 1000);
    const perPx = 62 / d.w; // dragging right across the box asks for about sixty degrees
    const dYaw = (e.clientX - d.x) * perPx;
    const dPitch = e.pointerType === "touch" ? 0 : (e.clientY - d.y) * perPx * 0.5;
    stage.yaw += dYaw;
    stage.pitch += dPitch;
    // Release velocity, smoothed so one jittery sample cannot fling the head.
    stage.vYaw = clamp(lerp(stage.vYaw, dYaw / dt, 0.4), -160, 160);
    stage.vPitch = clamp(lerp(stage.vPitch, dPitch / dt, 0.4), -80, 80);
    d.x = e.clientX;
    d.y = e.clientY;
    d.t = now;
    stage.lastInput = now;
  };

  const up = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerId !== drag.current.id) return;
    drag.current.id = -1;
    stage.dragging = false;
    stage.lastInput = performance.now();
    if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
  };

  const key = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (!active || e.target !== e.currentTarget) return;
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      e.preventDefault();
      stage.yaw += e.key === "ArrowLeft" ? -7 : 7;
      stage.recentering = false;
      stage.lastInput = performance.now();
    } else if (e.key === "Home" || e.key === "Escape") {
      e.preventDefault();
      recenter();
    }
  };

  return (
    <div
      data-stage-anchor={scene}
      role={active ? "group" : undefined}
      aria-label={
        active
          ? "Portrait of Nishant Shekhar. Drag it, or use the left and right arrow keys, to turn it. Home recentres it."
          : undefined
      }
      tabIndex={active ? 0 : undefined}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={up}
      onKeyDown={key}
      style={{ touchAction: "pan-y" }}
      className={[
        "relative aspect-[4/5] select-none",
        active ? "cursor-grab active:cursor-grabbing" : "",
        className,
      ].join(" ")}
    >
      {def.frame && def.poster && (
        <Image
          src={portrait.posters[def.poster]}
          alt={describe ? portrait.alt : ""}
          width={portrait.size[0]}
          height={portrait.size[1]}
          sizes={sizes}
          priority={priority}
          draggable={false}
          className="poster portrait-calm-wobble pointer-events-none"
          style={posterStyle(def.frame)}
        />
      )}

      {interactive && (
        <div className="stage-only-flex pointer-events-none absolute inset-x-[4%] top-[3%] flex items-center justify-between gap-4 lg:inset-x-[6%] lg:bottom-[9%] lg:top-auto">
          <span
            aria-hidden
            className={`mono-label transition-opacity duration-700 ${everTurned ? "opacity-0" : "opacity-100"}`}
          >
            ↔ Drag to turn
          </span>
          <button
            type="button"
            onClick={recenter}
            tabIndex={turned ? 0 : -1}
            aria-hidden={!turned}
            className={`btn btn-line !min-h-9 !px-4 transition-opacity duration-300 ${
              turned ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"
            }`}
          >
            Recenter
          </button>
        </div>
      )}
    </div>
  );
}
