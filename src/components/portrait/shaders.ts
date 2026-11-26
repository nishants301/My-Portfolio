/**
 * GLSL for the portrait relief.
 *
 * The lighting arithmetic here is the same as `shade_terms` / `apply_look` in
 * scripts/portrait/look.py. That is deliberate: the baked stills used as the
 * fallback and the live frame are produced by one model, so swapping one for
 * the other does not change the picture.
 */

/** Atlas lookups and noise, shared by every shader. */
export const COMMON = /* glsl */ `
uniform sampler2D uLuma;
uniform sampler2D uMaps;
uniform vec2 uHalf;   // half a texel, in tile units
uniform vec2 uZ;      // lowest and highest point of the relief, in plane units
uniform float uAspect;

// The atlas is 4 x 2 tiles; row 1.0 is the top row of the image.
vec2 tile(vec2 uv, float col, float row) {
  vec2 c = clamp(uv, uHalf, 1.0 - uHalf);
  return vec2((col + c.x) * 0.25, (row + c.y) * 0.5);
}
float mDepth(vec2 uv) { return texture2D(uMaps, tile(uv, 0.0, 1.0)).r; }
float mMatte(vec2 uv) { return texture2D(uMaps, tile(uv, 1.0, 1.0)).r; }
vec3 mNormal(vec2 uv) {
  vec2 n = vec2(texture2D(uMaps, tile(uv, 2.0, 1.0)).r, texture2D(uMaps, tile(uv, 3.0, 1.0)).r) * 2.0 - 1.0;
  return vec3(n, sqrt(max(1.0 - dot(n, n), 0.0)));
}
vec2 mRim(vec2 uv) {
  return vec2(texture2D(uMaps, tile(uv, 0.0, 0.0)).r, texture2D(uMaps, tile(uv, 1.0, 0.0)).r) * 2.0 - 1.0;
}
float mCavity(vec2 uv) { return texture2D(uMaps, tile(uv, 2.0, 0.0)).r; }
float mHold(vec2 uv) { return texture2D(uMaps, tile(uv, 3.0, 0.0)).r; }
float height(vec2 uv) { return mix(uZ.x, uZ.y, mDepth(uv)); }

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123); }
float vnoise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
             mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
}
`;

/** The light. One key, one silhouette rim, a little fill. */
export const LIGHT = /* glsl */ `
uniform vec3 uKey;
uniform vec2 uRimDir;
uniform float uFill, uGain, uMix, uWrap, uRimGain, uShadow;
uniform mat3 uRot;    // the head's rotation: the light stays put while the head turns
uniform vec2 uFade;   // where the bust dissolves into the ground, measured down from the top

float shoulder(float x) {
  const float knee = 0.72;
  return x <= knee ? x : knee + (1.0 - knee) * tanh((x - knee) / (1.0 - knee));
}
float bustFade(vec2 uv) { return 1.0 - smoothstep(uFade.x, uFade.y, 1.0 - uv.y); }
`;

export const SURFACE_VERT = /* glsl */ `
varying vec2 vUv;
varying float vZ;
void main() {
  vUv = uv;
  vZ = height(uv);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position.xy, vZ, 1.0);
}
`;

export const SURFACE_FRAG = /* glsl */ `
varying vec2 vUv;
varying float vZ;
uniform float uSurface, uContour, uDissolve, uExposure, uVisible, uIntro, uScan, uScanGain;

void main() {
  float matte = mMatte(vUv);
  if (matte < 0.004) discard;

  float luma = texture2D(uLuma, vUv).r;
  vec3 n = mNormal(vUv);
  vec3 key = normalize(uKey * uRot);                 // the light, seen from the turned head
  float dif = clamp((dot(n, key) + uWrap) / (1.0 + uWrap), 0.0, 1.0);

  // Cast shadow: march toward the light across the relief. Steps are dithered, so the
  // result is grain rather than bands.
  float sh = 1.0;
#if SHADOW_STEPS > 0
  float lxy = length(key.xy) + 1e-5;
  vec2 dir = key.xy / lxy * vec2(1.0, uAspect);
  float slope = key.z / lxy;
  float jit = hash(gl_FragCoord.xy);
  for (int i = 1; i <= SHADOW_STEPS; i++) {
    float t = 0.16 * pow((float(i) - 0.5 * jit) / float(SHADOW_STEPS), 1.6);
    float zs = height(vUv + dir * t);
    sh = min(sh, 1.0 - smoothstep(0.004, 0.024 + 0.35 * t, zs - (vZ + slope * t)));
  }
#endif
  sh = 1.0 - uShadow * (1.0 - sh);

  float shade = uFill * mCavity(vUv) + (1.0 - uFill) * dif * sh;
  float lit = luma * ((1.0 - uMix) + uMix * shade * uGain);
  float rim = pow(max(dot(mRim(vUv), normalize(uRimDir)), 0.0), 1.5);
  lit += rim * uRimGain * (0.30 + 0.70 * luma);

  // A narrow band of light that travels down the face during the opening.
  float band = exp(-pow((vUv.y + (vUv.x - 0.5) * 0.35 - mix(1.3, -0.3, uScan)) / 0.07, 2.0));
  lit += band * uScanGain * (0.18 + luma);

  // A relief has nothing to show where its surface turns edge-on. Steep surface falls into
  // shadow first, and only the truly edge-on part disappears — so the side of the nose stays
  // a side of a nose, and a cliff never smears.
  float nz = (uRot * n).z;
  float facing = smoothstep(0.02, 0.16, nz);
  lit *= 0.5 + 0.5 * smoothstep(0.04, 0.42, nz);

  // Deconstruct: the surface evaporates from the shoulders upward, behind a fine ragged front.
  // The face is the last thing to go.
  float gate = vUv.y * 0.55 + vnoise(vUv * vec2(60.0, 75.0)) * 0.2 + vnoise(vUv * vec2(170.0, 212.0)) * 0.1
             + mHold(vUv) * 0.25;
  float d = uDissolve * 1.35 - 0.12;
  float keep = smoothstep(d - 0.03, d + 0.03, gate);
  float front = (1.0 - abs(keep - 0.5) * 2.0) * step(0.001, uDissolve);

  // Iso-height contours: the relief drawn as a survey.
  float f = vZ * 36.0;
  float w = max(fwidth(f), 1e-4);
  float line = (1.0 - smoothstep(0.0, 1.4, abs(fract(f - 0.5) - 0.5) / w)) * smoothstep(0.9, 0.25, w);

  float solid = uSurface * keep * smoothstep(0.30, 0.92, uIntro);
  float glow = (line * uContour * 0.5 + front * 0.3) * (0.45 + 0.55 * luma);
  float a = matte * bustFade(vUv) * facing * uVisible;

  vec3 col = vec3(shoulder(lit) * uExposure * solid + glow);
  col += (hash(gl_FragCoord.xy + 17.0) - 0.5) / 255.0;   // dither the darks
  gl_FragColor = vec4(max(col, 0.0) * a, max(solid, clamp(glow, 0.0, 1.0)) * a);
}
`;

export const POINTS_VERT = /* glsl */ `
attribute vec4 aSeed;
varying float vAlpha;
uniform float uPoints, uDissolve, uGraph, uVisible, uTime, uIntro, uPx, uGraphAspect;
uniform vec3 uPivot;
uniform vec3 uGraphCenter;
uniform vec2 uGraphSize;
uniform mat3 uGraphRot;
uniform vec2 uNodes[7];
uniform vec2 uEdges[9];

void main() {
  float matte = mMatte(uv);
  float luma = texture2D(uLuma, uv).r;
  vec3 n = mNormal(uv);
  float z = height(uv);
  vec3 p = vec3(position.xy, z + 0.003);

  // Same light as the surface, without the cast shadow: the surface carries those.
  vec3 key = normalize(uKey * uRot);
  float dif = clamp((dot(n, key) + uWrap) / (1.0 + uWrap), 0.0, 1.0);
  float lit = luma * ((1.0 - uMix) + uMix * (uFill * mCavity(uv) + (1.0 - uFill) * dif) * uGain);
  lit += pow(max(dot(mRim(uv), normalize(uRimDir)), 0.0), 1.5) * uRimGain * (0.30 + 0.70 * luma);

  // Deconstruct: the relief separates into depth strata, and each stratum breathes.
  float hold = mHold(uv);
  float zn = clamp((z - uZ.x) / (uZ.y - uZ.x), 0.0, 1.0);
  float layer = floor(zn * 7.0 + aSeed.x * 0.9) / 7.0;
  p.z += (layer - 0.6) * 0.5 * uDissolve;
  p += vec3(sin(p.y * 5.0 + uTime * 0.5 + aSeed.y * 6.2832),
            sin(p.x * 4.3 + uTime * 0.42 + aSeed.z * 6.2832),
            sin((p.x + p.y) * 4.0 + uTime * 0.6)) * 0.012 * uDissolve * (1.3 - hold);

  // Opening: every point gathers out of the dark on its own delay.
  float gather = smoothstep(aSeed.w * 0.45, aSeed.w * 0.45 + 0.55, uIntro);
  vec3 away = normalize(vec3(p.xy - uPivot.xy, 0.4) + 1e-4);
  p += away * (1.0 - gather) * (1.0 - gather) * (0.16 + 0.5 * aSeed.x);

  vec4 world = modelMatrix * vec4(p, 1.0);

  // Reconstruct: the same points re-target into the pipeline graph. Two fifths become the
  // stages, the rest stream along the connections between them.
  float go = smoothstep(aSeed.z * 0.55, aSeed.z * 0.55 + 0.45, uGraph);
  vec2 q;
  float depth = 0.0;
  float glint;
  if (aSeed.x < 0.4) {
    int ni = int(floor(aSeed.y * 6.999));
    float onRing = step(0.68, aSeed.w);
    float rad = mix(sqrt(aSeed.w / 0.68) * 0.72, 1.0, onRing);
    float ang = aSeed.z * 6.2832 + uTime * 0.12;
    q = uNodes[ni] + vec2(cos(ang), sin(ang) * uGraphAspect) * rad * 0.024;
    depth = (aSeed.x - 0.2) * 0.25;
    glint = mix(0.16, 0.85, onRing);
  } else {
    int ei = int(floor(aSeed.y * 8.999));
    vec2 a = uNodes[int(uEdges[ei].x)];
    vec2 b = uNodes[int(uEdges[ei].y)];
    float t = fract(aSeed.z + uTime * (0.035 + 0.03 * aSeed.w));
    float it = 1.0 - t;
    float dx = (b.x - a.x) * 0.5;
    q = it * it * it * a + 3.0 * it * it * t * (a + vec2(dx, 0.0)) + 3.0 * it * t * t * (b - vec2(dx, 0.0)) + t * t * t * b;
    q.y += (aSeed.w - 0.5) * 0.006;
    glint = 0.10 + 0.22 * pow(sin(t * 3.14159), 2.0) + 0.55 * step(0.93, fract(t * 2.0 + aSeed.w));
  }
  vec3 target = uGraphCenter + uGraphRot * vec3((q.x - 0.5) * uGraphSize.x, (0.5 - q.y) * uGraphSize.y, depth * uGraphSize.x);
  world.xyz = mix(world.xyz, target, go);

  gl_Position = projectionMatrix * viewMatrix * world;

  // Dissolved, even the dark regions have to stay traceable, so the floor rises.
  float base = mix(lit, max(lit, 0.09 + 0.22 * hold), uDissolve);
  // Only a third of the points make the journey; the rest go out on the way.
  float chosen = step(fract(aSeed.x * 7.13 + aSeed.y * 3.71), 0.34);
  float present = mix(matte * bustFade(uv), chosen, go);
  vAlpha = clamp(mix(base, glint, go), 0.0, 1.0) * present * gather * uPoints * uVisible;
  gl_PointSize = uPx * (0.7 + 0.9 * aSeed.y) * mix(1.0, 0.82, go);
  if (vAlpha < 0.004) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
}
`;

export const POINTS_FRAG = /* glsl */ `
varying float vAlpha;
void main() {
  vec2 c = gl_PointCoord - 0.5;
  float a = smoothstep(0.25, 0.03, dot(c, c)) * vAlpha;
  gl_FragColor = vec4(vec3(a), a);
}
`;

/** A few motes in the air. They are there so the dark has depth, and for no other reason. */
export const DUST_VERT = /* glsl */ `
attribute vec4 aSeed;
varying float vAlpha;
uniform float uTime, uVisible, uPx;
uniform vec2 uView;   // half the visible width and height at the stage plane, in world units
void main() {
  vec3 p = vec3((aSeed.x * 2.0 - 1.0) * uView.x * 1.1, (aSeed.y * 2.0 - 1.0) * uView.y * 1.1, (aSeed.z - 0.5) * 3.0);
  p.x += sin(uTime * 0.05 + aSeed.w * 40.0) * 0.12;
  p.y += mod(uTime * (0.006 + 0.012 * aSeed.w), 2.2 * uView.y) - 1.1 * uView.y;
  p.y = mod(p.y + uView.y * 1.1, uView.y * 2.2) - uView.y * 1.1;
  gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
  vAlpha = (0.10 + 0.22 * aSeed.w) * (0.6 + 0.4 * sin(uTime * 0.7 + aSeed.z * 30.0)) * uVisible;
  gl_PointSize = uPx * (0.8 + 1.6 * aSeed.z);
}
`;
