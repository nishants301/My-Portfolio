import type { CSSProperties } from "react";
import { portrait, type LookName, type PosterName } from "./asset";

/**
 * The shot list.
 *
 * The page is directed as eight scenes. Each one says how the portrait is
 * framed, how it is lit, and what it is made of at the moment the scene
 * starts (`from`) and at the moment it ends (`to`). Scroll position moves
 * between those two beats, and between neighbouring scenes at the boundary.
 *
 * Where the portrait sits on screen is NOT here. That is decided by CSS: every
 * scene has an anchor box in its own section, and the stage draws the framed
 * part of the bust into that box. Layout stays in the layout layer.
 */
export type SceneId =
  | "reveal" | "rotate" | "deconstruct" | "reconstruct" | "work" | "lab" | "engineer" | "contact";

/** Part of the bust an anchor box shows: u0, v0, u1, v1, measured from the top-left. */
export type Frame = readonly [number, number, number, number];

export type Beat = {
  /** Degrees, directed. Whatever the visitor adds by dragging sits on top. */
  yaw: number;
  pitch: number;
  /** 0..1 — the lit photographic surface. */
  surface: number;
  /** 0..1 — the point cloud. */
  points: number;
  /** 0..1 — iso-height contour lines. */
  contour: number;
  /** 0..1 — surface erosion, and the points separating into depth strata. */
  dissolve: number;
  /** 0..1 — points re-targeting into the pipeline graph. */
  graph: number;
  exposure: number;
  /** 0 hides the stage entirely (and lets it stop rendering). */
  visible: number;
  /** Idle sway, as a multiple of the default. */
  sway: number;
  /** How far the rim light wanders, 0..1. */
  rimSwing: number;
};

export type SceneDef = {
  id: SceneId;
  frame: Frame | null;
  look: LookName;
  poster: PosterName | null;
  from: Beat;
  to: Beat;
  /**
   * The part of the section over which `from` becomes `to`, as fractions of its height.
   * Outside it the scene simply holds. Defaults to the whole section.
   */
  span?: readonly [number, number];
};

const rest: Beat = {
  yaw: 0, pitch: 0, surface: 1, points: 0.22, contour: 0, dissolve: 0, graph: 0,
  exposure: 1, visible: 1, sway: 1, rimSwing: 0,
};
const gone: Beat = { ...rest, surface: 0, points: 1, dissolve: 1, graph: 1, visible: 0, sway: 0.5 };

export const SCENES: SceneDef[] = [
  { // 01 — the face comes out of the dark
    id: "reveal", frame: [0.06, 0.02, 0.94, 0.9], look: "hero", poster: "hero", span: [0.5, 1],
    from: { ...rest },
    to: { ...rest, yaw: 9, exposure: 0.94 },
  },
  { // 02 — the head turns through its whole honest range, key light on the other side
    id: "rotate", frame: [0.13, 0.02, 0.87, 0.76], look: "rotate", poster: "hero", span: [0.1, 0.9],
    from: { ...rest, yaw: 16, pitch: 2, sway: 0.5 },
    to: { ...rest, yaw: -16, pitch: -2, sway: 0.5 },
  },
  { // 03 — surface erodes, points separate into strata, contours take over
    id: "deconstruct", frame: [0.08, 0, 0.92, 0.84], look: "hero", poster: "hero", span: [0.14, 0.8],
    from: { ...rest, yaw: -14, points: 0.35, sway: 0.6 },
    to: { ...rest, yaw: 18, surface: 0, points: 1, contour: 0.75, dissolve: 1, sway: 0.6 },
  },
  { // 04 — the same points become the pipeline
    id: "reconstruct", frame: null, look: "hero", poster: null, span: [0.1, 0.6],
    from: { ...rest, yaw: 18, surface: 0, points: 1, contour: 0.5, dissolve: 1, sway: 0.5 },
    to: { ...rest, surface: 0, points: 1, dissolve: 1, graph: 1, sway: 0.5 },
  },
  { id: "work", frame: null, look: "hero", poster: null, from: gone, to: gone },
  { id: "lab", frame: null, look: "engineer", poster: null, from: gone, to: gone },
  { // 06 — he returns, lit from behind
    id: "engineer", frame: [0.19, 0.05, 0.81, 0.67], look: "engineer", poster: "engineer",
    from: { ...rest, yaw: 13, points: 0.24, rimSwing: 1 },
    to: { ...rest, yaw: 5, points: 0.24, rimSwing: 1 },
  },
  { // 07 — close, slow, settling
    id: "contact", frame: [0.25, 0.09, 0.75, 0.59], look: "contact", poster: "contact", span: [0.05, 0.5],
    from: { ...rest, yaw: -8, points: 0.5, exposure: 0.96, sway: 0.5 },
    to: { ...rest, yaw: 0, points: 0.16, exposure: 0.9, sway: 0.22 },
  },
];

export const sceneById = (id: SceneId) => SCENES.find((s) => s.id === id)!;

/** Positions the still inside an anchor box so it shows exactly the framed part of the bust. */
export function posterStyle(frame: Frame): CSSProperties {
  const [u0, v0, u1, v1] = frame;
  const noseX = ((portrait.landmarks.nose[0] - u0) / (u1 - u0)) * 100;
  return {
    position: "absolute",
    width: `${100 / (u1 - u0)}%`,
    maxWidth: "none",
    height: "auto",
    left: `${(-u0 / (u1 - u0)) * 100}%`,
    top: `${(-v0 / (v1 - v0)) * 100}%`,
    transform: `scaleX(${portrait.widthScale})`,
    transformOrigin: `${noseX}% 50%`,
  };
}
