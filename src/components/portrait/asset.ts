import generated from "@/data/portrait.generated.json";
import looksJson from "@/data/portrait-looks.json";

/**
 * The portrait asset — the one place that knows how the portrait is made.
 *
 * Today it is a RELIEF: a single photograph, with depth estimated by a
 * monocular model and calibrated against face landmarks (scripts/portrait).
 * It has no sides and no back, which is why `limits` exists: past roughly
 * twenty degrees the missing geometry would show, so the stage never turns
 * it further. Nothing on the site describes it as a scan, because it is not.
 *
 * To replace it with a true head, add a second asset with `kind: "mesh"` and
 * a matching subject in engine.ts. Scenes, anchors, lighting presets and every
 * section read only the fields below, so nothing else has to change.
 */
export type Look = {
  /** Key light direction: x right, y up, z toward the viewer. */
  key: [number, number, number];
  /** Direction the rim light comes from, in the picture plane. */
  rim: [number, number];
  fill: number;
  gain: number;
  mix: number;
  wrap: number;
  rimGain: number;
  shadow: number;
  /** Where the bust fades into the ground, as fractions of its height from the top. */
  fade: [number, number];
};

export type LookName = "hero" | "rotate" | "engineer" | "contact";

export const looks = looksJson as unknown as Record<LookName, Look>;

export const portrait = {
  kind: "relief" as const,
  alt: "Black-and-white portrait of Nishant Shekhar",
  /** Width over height of the bust. */
  aspect: generated.aspect,
  /** Gentle horizontal correction shared by the live relief and fallback stills. */
  widthScale: 1.08,
  zMin: generated.zMin,
  zMax: generated.zMax,
  landmarks: generated.landmarks as Record<string, number[]>,
  /** Degrees. Measured against the relief, not chosen for effect. */
  limits: { yaw: 22, pitch: 9 },
  source: generated.source,
  size: generated.luma as [number, number],
  textures: {
    full: { luma: "/portrait/luma.webp", maps: "/portrait/maps.jpg", tile: generated.tile as [number, number] },
    small: { luma: "/portrait/luma-sm.webp", maps: "/portrait/maps-sm.jpg", tile: generated.tileSm as [number, number] },
  },
  posters: {
    hero: "/portrait/poster-hero.webp",
    engineer: "/portrait/poster-engineer.webp",
    contact: "/portrait/poster-contact.webp",
  },
} as const;

export type PosterName = keyof typeof portrait.posters;
