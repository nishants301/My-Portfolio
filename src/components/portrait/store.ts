"use client";

import { useSyncExternalStore } from "react";

/**
 * What the visitor has done to the portrait, and whether the stage is running.
 *
 * Deliberately not React state: drag deltas arrive at pointer rate and are
 * read once per frame by the director. Only the two facts the interface
 * actually renders from — status and "is it turned" — notify subscribers.
 */
export type StageStatus =
  | "pending"   // waiting to find out whether there will be a live stage
  | "live"      // WebGL is drawing the portrait
  | "late"      // the stage is slow to arrive, so the still has been brought up meanwhile
  | "static";   // there will be no stage: reduced motion, no WebGL, or a failure

export const stage = {
  status: "pending" as StageStatus,
  /** Degrees the visitor has added on top of the directed pose. */
  yaw: 0,
  pitch: 0,
  vYaw: 0,
  vPitch: 0,
  dragging: false,
  recentering: false,
  /** performance.now() of the last deliberate input. */
  lastInput: -1e9,
  pointerX: 0,
  pointerY: 0,
  turned: false,
  everTurned: false,
  /** Set by any early input: the opening jumps to its end. */
  skipIntro: false,
};

const listeners = new Set<() => void>();
export const subscribe = (fn: () => void) => {
  listeners.add(fn);
  return () => { listeners.delete(fn); };
};
const notify = () => listeners.forEach((fn) => fn());

export function setStatus(next: StageStatus) {
  if (stage.status === next) return;
  stage.status = next;
  document.documentElement.dataset.stage = next;
  notify();
}

export function setTurned(next: boolean) {
  if (stage.turned === next) return;
  stage.turned = next;
  if (next) stage.everTurned = true;
  notify();
}

export function recenter() {
  stage.recentering = true;
  stage.vYaw = 0;
  stage.vPitch = 0;
}

/** Reads one fact from the stage store, re-rendering only when it changes. */
export function useStage<T>(read: () => T, onServer: T): T {
  return useSyncExternalStore(subscribe, read, () => onServer);
}
