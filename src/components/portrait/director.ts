import { DUR, clamp, damp, lerp, smoothstep } from "@/lib/motion";
import { looks, portrait, type Look } from "./asset";
import { SCENES, type Beat, type SceneDef } from "./scenes";
import { setTurned, stage } from "./store";

/**
 * The director: turns "where the page is" and "what the visitor is doing"
 * into one description of the frame to draw.
 *
 * It reads layout and never changes it. Sections scroll natively; nothing is
 * pinned and the scroll position is never altered. The one thing it publishes
 * is a custom property on the graph box, so the stage labels can follow along. Each scene contributes a
 * beat chosen by how far the middle of the viewport has travelled through its
 * section, and neighbouring scenes cross-blend over the boundary between them.
 */
export type StageState = {
  /** Where the pivot (the nose) sits, in CSS px from the canvas origin. */
  x: number;
  y: number;
  /** CSS px per unit of bust width. */
  scale: number;
  /** Radians. */
  yaw: number;
  pitch: number;
  look: Look;
  beat: Beat;
  graph: { x: number; y: number; w: number; h: number };
  time: number;
  intro: number;
  scan: number;
  scanGain: number;
};

type Place = { x: number; y: number; s: number };
type Sample = { beat: Beat; look: Look; place: Place | null };

const DEG = Math.PI / 180;
const PIVOT_U = portrait.landmarks.nose[0];
const PIVOT_V = portrait.landmarks.nose[1];
const BEAT_KEYS = Object.keys(SCENES[0].from) as (keyof Beat)[];

function mixBeat(a: Beat, b: Beat, t: number): Beat {
  const out = { ...a };
  for (const k of BEAT_KEYS) out[k] = lerp(a[k], b[k], t);
  return out;
}

function mixLook(a: Look, b: Look, t: number): Look {
  if (a === b) return a;
  return {
    key: [lerp(a.key[0], b.key[0], t), lerp(a.key[1], b.key[1], t), lerp(a.key[2], b.key[2], t)],
    rim: [lerp(a.rim[0], b.rim[0], t), lerp(a.rim[1], b.rim[1], t)],
    fill: lerp(a.fill, b.fill, t),
    gain: lerp(a.gain, b.gain, t),
    mix: lerp(a.mix, b.mix, t),
    wrap: lerp(a.wrap, b.wrap, t),
    rimGain: lerp(a.rimGain, b.rimGain, t),
    shadow: lerp(a.shadow, b.shadow, t),
    fade: [lerp(a.fade[0], b.fade[0], t), lerp(a.fade[1], b.fade[1], t)],
  };
}

function mixPlace(a: Place | null, b: Place | null, t: number): Place | null {
  if (!a) return b;
  if (!b) return a;
  return { x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t), s: Math.exp(lerp(Math.log(a.s), Math.log(b.s), t)) };
}

/** A limit with give: approaches it, never passes it, never snaps. */
const soft = (v: number, max: number) => max * Math.tanh(v / max);

export class Director {
  private sections: (HTMLElement | null)[] = [];
  private anchors: (HTMLElement | null)[] = [];
  private graphEl: HTMLElement | null = null;
  private yaw = 0;
  private pitch = 0;
  private ptrX = 0;
  private ptrY = 0;
  private introT = 0;
  private introFrom = 0;
  private introStart = -1;
  private introLen: number = DUR.intro;
  private introOn = false;
  private place: Place = { x: 0, y: 0, s: 1 };
  private graph = { x: 0, y: 0, w: 1, h: 1 };
  private graphShown = -1;
  private t0 = performance.now();

  /** Finds every scene section, anchor box and the graph box. Call again if the page changes. */
  query() {
    this.sections = SCENES.map((s) => document.querySelector<HTMLElement>(`[data-scene="${s.id}"]`));
    this.anchors = SCENES.map((s) =>
      s.frame ? document.querySelector<HTMLElement>(`[data-stage-anchor="${s.id}"]`) : null
    );
    this.graphEl = document.querySelector<HTMLElement>("[data-stage-graph]");
  }

  /** Starts the opening. `late` means the still is already on screen, so this only cross-fades. */
  begin(late: boolean) {
    this.introOn = true;
    this.introFrom = late ? 0.72 : 0;
    this.introT = this.introFrom;
    this.introStart = -1;
    this.introLen = late ? 1.6 : DUR.intro;
  }

  get introDone() {
    return this.introT >= 1;
  }

  private sample(scene: SceneDef, index: number, q: number): Sample {
    const [a, b] = scene.span ?? [0, 1];
    const w = clamp((q - a) / (b - a));
    const eased = w * w * (3 - 2 * w);
    const beat = mixBeat(scene.from, scene.to, w);
    beat.yaw = lerp(scene.from.yaw, scene.to.yaw, eased);
    beat.pitch = lerp(scene.from.pitch, scene.to.pitch, eased);

    let place: Place | null = null;
    const anchor = this.anchors[index];
    if (scene.frame && anchor) {
      const r = anchor.getBoundingClientRect();
      if (r.width > 1) {
        const [u0, v0, u1, v1] = scene.frame;
        place = {
          s: r.width / (u1 - u0),
          x: r.left + ((PIVOT_U - u0) / (u1 - u0)) * r.width,
          y: r.top + ((PIVOT_V - v0) / (v1 - v0)) * r.height,
        };
      }
    }
    return { beat, look: looks[scene.look], place };
  }

  compute(now: number, dt: number, vh: number): StageState {
    const mid = vh * 0.5;
    const band = vh * 0.3;

    let cur: Sample | null = null;
    for (let i = 0; i < SCENES.length; i++) {
      const el = this.sections[i];
      if (!el) continue;
      const r = el.getBoundingClientRect();
      const t: number = cur ? smoothstep(mid + band, mid - band, r.top) : 1;
      if (t <= 0) break; // this scene, and every one after it, is still below the frame
      const s = this.sample(SCENES[i], i, clamp((mid - r.top) / Math.max(r.height, 1)));
      cur = cur
        ? { beat: mixBeat(cur.beat, s.beat, t), look: mixLook(cur.look, s.look, t), place: mixPlace(cur.place, s.place, t) }
        : s;
    }
    const beat = cur ? cur.beat : { ...SCENES[0].from };
    const baseLook = cur ? cur.look : looks.hero;
    if (cur?.place) this.place = cur.place;

    // ---- the opening ----
    // Timed against the wall clock, not frames: a slow device gets the same short opening, with
    // fewer frames in it, rather than a long one.
    if (this.introOn && this.introT < 1) {
      if (this.introStart < 0) this.introStart = now;
      let p = this.introFrom + (now - this.introStart) / 1000 / this.introLen;
      if (stage.skipIntro && p < 0.85) {
        this.introStart = now - (0.85 - this.introFrom) * this.introLen * 1000;
        p = 0.85;
      }
      this.introT = Math.min(1, p);
    }
    const it = this.introOn ? this.introT : 0;
    beat.contour += 0.6 * (1 - smoothstep(0.35, 0.85, it));
    const approach = 0.93 + 0.07 * (1 - Math.pow(1 - it, 3));

    // ---- the visitor ----
    const lim = portrait.limits;
    if (!stage.dragging) {
      stage.yaw += stage.vYaw * dt;
      stage.pitch += stage.vPitch * dt;
      const friction = Math.exp(-4.5 * dt);
      stage.vYaw *= friction;
      stage.vPitch *= friction;
      if (stage.recentering || now - stage.lastInput > 2600) {
        const k = damp(stage.recentering ? 7 : 1.8, dt);
        stage.yaw = lerp(stage.yaw, 0, k);
        stage.pitch = lerp(stage.pitch, 0, k);
        if (Math.abs(stage.yaw) < 0.05 && Math.abs(stage.pitch) < 0.05) {
          stage.yaw = 0;
          stage.pitch = 0;
          stage.recentering = false;
        }
      }
    }
    stage.yaw = clamp(stage.yaw, -lim.yaw * 2, lim.yaw * 2);
    stage.pitch = clamp(stage.pitch, -lim.pitch * 2, lim.pitch * 2);
    setTurned(Math.abs(stage.yaw) > 2.5 || Math.abs(stage.pitch) > 2.5);

    this.ptrX = lerp(this.ptrX, stage.pointerX, damp(3, dt));
    this.ptrY = lerp(this.ptrY, stage.pointerY, damp(3, dt));

    const t = (now - this.t0) / 1000;
    const idleYaw = beat.sway * (5 * Math.sin(t * 0.42) + 1.4 * Math.sin(t * 0.17 + 1.3));
    const idlePitch = beat.sway * 1.5 * Math.sin(t * 0.33 + 0.7);
    const wantYaw = soft(beat.yaw + idleYaw + this.ptrX * 6 + stage.yaw, lim.yaw);
    const wantPitch = soft(beat.pitch + idlePitch + this.ptrY * 3.5 + stage.pitch, lim.pitch);
    this.yaw = lerp(this.yaw, wantYaw, damp(9, dt));
    this.pitch = lerp(this.pitch, wantPitch, damp(9, dt));

    // ---- the light answers the pointer, and the rim wanders where a scene asks it to ----
    const swing = beat.rimSwing * 0.55 * Math.sin(t * 0.31);
    const cs = Math.cos(swing);
    const sn = Math.sin(swing);
    const look: Look = {
      ...baseLook,
      key: [baseLook.key[0] + this.ptrX * 0.2, baseLook.key[1] - this.ptrY * 0.1, baseLook.key[2]],
      rim: [baseLook.rim[0] * cs - baseLook.rim[1] * sn, baseLook.rim[0] * sn + baseLook.rim[1] * cs],
    };

    if (this.graphEl) {
      const shown = Math.round(beat.graph * 50) / 50;
      if (shown !== this.graphShown) {
        this.graphShown = shown;
        this.graphEl.style.setProperty("--graph", String(shown));
      }
    }
    if (beat.graph > 0.002 && this.graphEl) {
      const g = this.graphEl.getBoundingClientRect();
      if (g.width > 1) this.graph = { x: g.left, y: g.top, w: g.width, h: g.height };
    }

    return {
      x: this.place.x,
      y: this.place.y,
      scale: this.place.s * approach,
      yaw: this.yaw * DEG,
      pitch: this.pitch * DEG,
      look,
      beat,
      graph: this.graph,
      time: t,
      intro: it,
      scan: smoothstep(0.1, 0.9, it),
      scanGain: it > 0 ? 1.15 * (1 - smoothstep(0.78, 1, it)) : 0,
    };
  }
}
