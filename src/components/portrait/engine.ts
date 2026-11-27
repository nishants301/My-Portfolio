import {
  BufferAttribute, BufferGeometry, LinearFilter, LinearMipmapLinearFilter, Matrix3, Matrix4, Mesh,
  NoColorSpace, PerspectiveCamera, PlaneGeometry, Points, RedFormat, Scene, ShaderMaterial, Texture,
  Vector2, Vector3, WebGLRenderer,
} from "three";
import { EDGES, NODES } from "@/data/systems";
import { portrait } from "./asset";
import type { StageState } from "./director";
import {
  COMMON, DUST_VERT, LIGHT, POINTS_FRAG, POINTS_VERT, SURFACE_FRAG, SURFACE_VERT,
} from "./shaders";

/**
 * The renderer. This module is the only one that imports three.js, and it is
 * only ever loaded with a dynamic import — so the library is not in the page
 * bundle, and a visitor who will not get a stage never downloads it.
 *
 * It draws exactly what it is told (a StageState) and decides nothing.
 */
export type Tier = {
  /** Phone-class device: smaller textures, fewer points, shorter shadow march. */
  small: boolean;
  /** Point grid, columns by rows. */
  points: [number, number];
  /** Surface mesh segments. */
  surface: [number, number];
  shadowSteps: number;
  /** Device pixel ratio actually rendered. Capped: a soft, grainy image gains nothing from 3x. */
  dpr: number;
};

export type Engine = {
  render: (state: StageState, width: number, height: number) => void;
  resize: (width: number, height: number) => void;
  dispose: () => void;
};

const FOV = 22; // a long lens: perspective is felt, the face is not distorted
const DIST = 10;
const WORLD_H = 2 * DIST * Math.tan((FOV * Math.PI) / 360); // world units, top to bottom, at the stage plane

function loadTexture(url: string, mipmaps: boolean): Promise<Texture> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.decoding = "async";
    img.onload = () => {
      const t = new Texture(img);
      // Every map is single-channel data. One byte per texel instead of four.
      t.format = RedFormat;
      t.colorSpace = NoColorSpace;
      t.generateMipmaps = mipmaps;
      t.minFilter = mipmaps ? LinearMipmapLinearFilter : LinearFilter;
      t.magFilter = LinearFilter;
      t.needsUpdate = true;
      resolve(t);
    };
    img.onerror = () => reject(new Error(`portrait texture failed to load: ${url}`));
    img.src = url;
  });
}

/** Small seeded generator, so the point cloud is identical on every visit. */
function mulberry(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** One point per cell of a grid over the bust, jittered inside its cell so no lattice shows. */
function pointGrid(cols: number, rows: number, planeH: number) {
  const n = cols * rows;
  const pos = new Float32Array(n * 3);
  const uv = new Float32Array(n * 2);
  const seed = new Float32Array(n * 4);
  const rand = mulberry(301);
  let k = 0;
  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < cols; i++, k++) {
      const u = (i + 0.12 + 0.76 * rand()) / cols;
      const v = (j + 0.12 + 0.76 * rand()) / rows;
      pos[k * 3] = u - 0.5;
      pos[k * 3 + 1] = (v - 0.5) * planeH;
      uv[k * 2] = u;
      uv[k * 2 + 1] = v;
      seed[k * 4] = rand();
      seed[k * 4 + 1] = rand();
      seed[k * 4 + 2] = rand();
      seed[k * 4 + 3] = rand();
    }
  }
  const g = new BufferGeometry();
  g.setAttribute("position", new BufferAttribute(pos, 3));
  g.setAttribute("uv", new BufferAttribute(uv, 2));
  g.setAttribute("aSeed", new BufferAttribute(seed, 4));
  return g;
}

function dustCloud(count: number) {
  const seed = new Float32Array(count * 4);
  const rand = mulberry(77);
  for (let i = 0; i < seed.length; i++) seed[i] = rand();
  const g = new BufferGeometry();
  g.setAttribute("position", new BufferAttribute(new Float32Array(count * 3), 3));
  g.setAttribute("aSeed", new BufferAttribute(seed, 4));
  return g;
}

export async function createEngine(canvas: HTMLCanvasElement, tier: Tier): Promise<Engine> {
  const set = tier.small ? portrait.textures.small : portrait.textures.full;
  const [luma, maps] = await Promise.all([loadTexture(set.luma, true), loadTexture(set.maps, false)]);

  const renderer = new WebGLRenderer({
    canvas, alpha: true, antialias: tier.dpr <= 1, premultipliedAlpha: true, powerPreference: "high-performance",
  });
  renderer.setPixelRatio(tier.dpr);
  renderer.setClearColor(0x000000, 0);

  const camera = new PerspectiveCamera(FOV, 1, 0.1, 60);
  camera.position.z = DIST;
  const scene = new Scene();

  const planeH = 1 / portrait.aspect;
  // The head turns about the nose line; z = 0 is already the rotation axis (see the bake).
  const pivot = new Vector3(portrait.landmarks.nose[0] - 0.5, (0.5 - portrait.landmarks.nose[1]) * planeH, 0);
  const nodeIndex = (id: string) => NODES.findIndex((n) => n.id === id);

  const u = {
    uLuma: { value: luma },
    uMaps: { value: maps },
    uHalf: { value: new Vector2(0.5 / set.tile[0], 0.5 / set.tile[1]) },
    // Keep the relief subtle so the face does not read as warped at rest.
    uZ: { value: new Vector2(portrait.zMin * 0.82, portrait.zMax * 0.82) },
    uAspect: { value: portrait.aspect },
    uKey: { value: new Vector3(0, 0, 1) },
    uRimDir: { value: new Vector2(1, 0) },
    uFill: { value: 0 }, uGain: { value: 1 }, uMix: { value: 0 }, uWrap: { value: 0.3 },
    uRimGain: { value: 0 }, uShadow: { value: 0 },
    uRot: { value: new Matrix3() },
    uFade: { value: new Vector2(0.7, 1) },
    uSurface: { value: 1 }, uPoints: { value: 0 }, uContour: { value: 0 }, uDissolve: { value: 0 },
    uGraph: { value: 0 }, uExposure: { value: 1 }, uVisible: { value: 1 },
    uTime: { value: 0 }, uIntro: { value: 0 }, uScan: { value: 0 }, uScanGain: { value: 0 },
    uPx: { value: 2 },
    uPivot: { value: pivot },
    uGraphCenter: { value: new Vector3() },
    uGraphSize: { value: new Vector2(1, 1) },
    uGraphAspect: { value: 1 },
    uGraphRot: { value: new Matrix3() },
    uNodes: { value: NODES.map((n) => new Vector2(n.x, n.y)) },
    uEdges: { value: EDGES.map(([a, b]) => new Vector2(nodeIndex(a), nodeIndex(b))) },
    uView: { value: new Vector2(1, 1) },
  };

  const surface = new Mesh(
    new PlaneGeometry(1, planeH, tier.surface[0], tier.surface[1]),
    new ShaderMaterial({
      uniforms: u,
      vertexShader: COMMON + SURFACE_VERT,
      fragmentShader: COMMON + LIGHT + SURFACE_FRAG,
      defines: { SHADOW_STEPS: tier.shadowSteps },
      transparent: true, premultipliedAlpha: true, depthTest: true, depthWrite: true,
    })
  );
  const points = new Points(
    pointGrid(tier.points[0], tier.points[1], planeH),
    new ShaderMaterial({
      uniforms: u,
      vertexShader: COMMON + LIGHT + POINTS_VERT,
      fragmentShader: POINTS_FRAG,
      transparent: true, premultipliedAlpha: true, depthTest: false, depthWrite: false,
    })
  );
  const dustPx = { value: 2 };
  const dust = new Points(
    dustCloud(tier.small ? 90 : 220),
    new ShaderMaterial({
      uniforms: { uTime: u.uTime, uVisible: u.uVisible, uView: u.uView, uPx: dustPx },
      vertexShader: DUST_VERT,
      fragmentShader: POINTS_FRAG,
      transparent: true, premultipliedAlpha: true, depthTest: false, depthWrite: false,
    })
  );
  for (const o of [surface, points, dust]) o.frustumCulled = false; // everything is displaced in the shader
  surface.matrixAutoUpdate = false;
  points.matrixAutoUpdate = false;
  surface.renderOrder = 0;
  points.renderOrder = 1;
  dust.renderOrder = 2;
  scene.add(surface, points, dust);

  const model = new Matrix4();
  const rot = new Matrix4();
  const tmp = new Matrix4();

  return {
    resize(width, height) {
      renderer.setSize(width, height, false);
      camera.aspect = width / Math.max(height, 1);
      camera.updateProjectionMatrix();
    },

    render(s, width, height) {
      const wpp = WORLD_H / height; // world units per CSS pixel at the stage plane
      const k = s.scale * wpp;

      rot.makeRotationY(s.yaw).multiply(tmp.makeRotationX(s.pitch));
      model
        .makeTranslation((s.x - width / 2) * wpp, (height / 2 - s.y) * wpp, 0)
        .multiply(tmp.makeScale(k * portrait.widthScale, k, k))
        .multiply(rot)
        .multiply(tmp.makeTranslation(-pivot.x, -pivot.y, 0));
      surface.matrix.copy(model);
      points.matrix.copy(model);
      surface.matrixWorldNeedsUpdate = true;
      points.matrixWorldNeedsUpdate = true;
      u.uRot.value.setFromMatrix4(rot);

      const { look, beat, graph } = s;
      u.uKey.value.set(look.key[0], look.key[1], look.key[2]);
      u.uRimDir.value.set(look.rim[0], look.rim[1]);
      u.uFill.value = look.fill;
      u.uGain.value = look.gain;
      u.uMix.value = look.mix;
      u.uWrap.value = look.wrap;
      u.uRimGain.value = look.rimGain;
      u.uShadow.value = look.shadow;
      u.uFade.value.set(look.fade[0], look.fade[1]);

      u.uSurface.value = beat.surface;
      u.uPoints.value = beat.points;
      u.uContour.value = beat.contour;
      u.uDissolve.value = beat.dissolve;
      u.uGraph.value = beat.graph;
      u.uExposure.value = beat.exposure;
      u.uVisible.value = beat.visible;
      u.uTime.value = s.time;
      u.uIntro.value = s.intro;
      u.uScan.value = s.scan;
      u.uScanGain.value = s.scanGain;

      // A point is a little smaller than the cell it stands for, in device pixels.
      u.uPx.value = Math.max(1.3, ((s.scale * tier.dpr) / tier.points[0]) * 0.92);
      dustPx.value = 1.4 * tier.dpr;

      u.uGraphCenter.value.set((graph.x + graph.w / 2 - width / 2) * wpp, (height / 2 - graph.y - graph.h / 2) * wpp, 0);
      u.uGraphSize.value.set(graph.w * wpp, graph.h * wpp);
      u.uGraphAspect.value = graph.w / Math.max(graph.h, 1);
      u.uGraphRot.value.setFromMatrix4(rot.makeRotationY(s.yaw * 0.6).multiply(tmp.makeRotationX(s.pitch * 0.6)));
      u.uView.value.set((width * wpp) / 2, (height * wpp) / 2);

      surface.visible = beat.contour > 0.002 || (beat.surface > 0.002 && beat.dissolve < 0.999);
      renderer.render(scene, camera);
    },

    dispose() {
      for (const o of [surface, points, dust]) {
        o.geometry.dispose();
        (o.material as ShaderMaterial).dispose();
      }
      luma.dispose();
      maps.dispose();
      renderer.dispose();
    },
  };
}
