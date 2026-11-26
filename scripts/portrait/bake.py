#!/usr/bin/env python3
"""One photograph in, the WebGL portrait assets out.

    python scripts/portrait/bake.py                 # public/portrait.jpg
    python scripts/portrait/bake.py --src new.jpg   # any other head-and-shoulders photograph
    python scripts/portrait/bake.py --no-sr         # skip the slow super-resolution pass

Writes
    public/portrait/luma.webp, luma-sm.webp   graded monochrome image (the surface colour)
    public/portrait/maps.jpg, maps-sm.jpg     4 x 2 atlas: depth, matte, normal x, normal y /
                                              rim x, rim y, cavity, hold
    public/portrait/poster-<look>.webp        pre-lit stills for the no-WebGL and reduced-motion fallback
    src/data/portrait.generated.json          the measurements the renderer needs

What comes out is a RELIEF reconstructed from a single photograph: the front of a head with
estimated depth. It is not a scan. It has no sides and no back, and it turns about twenty
degrees before that shows. A full 360-degree head needs a real mesh; see DESIGN.md.

Everything runs locally. Nothing is uploaded; the photograph never leaves this machine.
"""
import argparse
import hashlib
import json
import os
import sys

os.environ.setdefault("TF_CPP_MIN_LOG_LEVEL", "3")

import cv2
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
sys.path.insert(0, HERE)
import look      # noqa: E402
import models    # noqa: E402

SM_TILE = (384, 480)
SM_LUMA = (768, 960)
POSTERS = ("hero", "engineer", "contact")


def log(msg):
    print("[bake] " + str(msg), flush=True)


def bust_crop(pts, width, height):
    """A 4:5 head-and-shoulders crop, 3.2 face-widths wide, with headroom above the hair."""
    x0, x1 = float(pts[:, 0].min()), float(pts[:, 0].max())
    top, chin = float(pts[10, 1]), float(pts[152, 1])
    cw = int(round(3.2 * (x1 - x0) / 16.0)) * 16
    cw = min(cw, width // 16 * 16, int(height / 1.25) // 16 * 16)
    ch = cw * 5 // 4
    cx = int(np.clip(round((x0 + x1) / 2 - cw / 2), 0, width - cw))
    cy = int(np.clip(round(top - 0.76 * (chin - top)), 0, height - ch))
    return cx, cy, cx + cw, cy + ch


def keep(path, make):
    if os.path.exists(path):
        return np.load(path)
    value = make()
    np.save(path, value)
    return value


def calibrate(disp, pts):
    """Fit each relative-depth map to the landmark depths, giving height in pixels."""
    mx = pts[:, 0].reshape(-1, 1).astype(np.float32)
    my = pts[:, 1].reshape(-1, 1).astype(np.float32)
    heights, corr = [], []
    for d in disp:
        s = cv2.remap(d, mx, my, cv2.INTER_LINEAR).ravel()
        A = np.stack([s, np.ones_like(s)], 1)
        coef, *_ = np.linalg.lstsq(A, -pts[:, 2], rcond=None)
        heights.append(d * coef[0] + coef[1])
        corr.append(round(float(np.corrcoef(A @ coef, -pts[:, 2])[0, 1]), 4))
    return np.mean(heights, 0).astype(np.float32), corr


def enc(a):
    return np.clip(a * 255.0 + 0.5, 0, 255).astype(np.uint8)


def atlas(tiles, size=None):
    t = [enc(x) if size is None else cv2.resize(enc(x), size, interpolation=cv2.INTER_AREA) for x in tiles]
    return np.vstack([np.hstack(t[:4]), np.hstack(t[4:])])


def main():
    ap = argparse.ArgumentParser(description="Bake the WebGL portrait assets from one photograph.")
    ap.add_argument("--src", default=os.path.join(ROOT, "public", "portrait.jpg"))
    ap.add_argument("--no-sr", action="store_true", help="skip super-resolution (Lanczos instead)")
    args = ap.parse_args()

    with open(args.src, "rb") as fh:
        raw = fh.read()
    cache = os.path.join(ROOT, ".cache", "portrait")
    work = os.path.join(cache, hashlib.sha1(raw).hexdigest()[:12])
    mdir = os.path.join(cache, "models")
    os.makedirs(work, exist_ok=True)
    models.fetch(mdir, log)

    rgb = cv2.cvtColor(cv2.imdecode(np.frombuffer(raw, np.uint8), cv2.IMREAD_COLOR), cv2.COLOR_BGR2RGB)
    height, width = rgb.shape[:2]
    pts = models.landmarks(rgb, mdir)
    x0, y0, x1, y1 = bust_crop(pts, width, height)
    cw, ch = x1 - x0, y1 - y0
    crop = np.ascontiguousarray(rgb[y0:y1, x0:x1])
    p = pts.copy()
    p[:, 0] -= x0
    p[:, 1] -= y0
    face_px = float(pts[:, 0].max() - pts[:, 0].min())
    log("source %dx%d, face %d px wide, bust crop %dx%d at (%d, %d)" % (width, height, face_px, cw, ch, x0, y0))

    conf = models.regions(rgb, mdir)[y0:y1, x0:x1]
    hair, skin, face, clothes = conf[..., 1], conf[..., 2], conf[..., 3], conf[..., 4]
    disp = keep(os.path.join(work, "disp.npy"), lambda: models.depth(crop))
    alpha = keep(os.path.join(work, "alpha.npy"), lambda: models.matte(crop, mdir))
    # The matte runs a couple of pixels fat, which leaves a bright line of background around the
    # hair. Choke it, then re-soften.
    alpha = cv2.erode(alpha, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5)))
    alpha = look.sm(0.06, 0.94, cv2.GaussianBlur(alpha, (0, 0), 0.8))

    # ---- the image, at twice the crop resolution ----
    big = (cw * 2, ch * 2)
    hi = cv2.resize(crop, big, interpolation=cv2.INTER_LANCZOS4)
    if not args.no_sr:
        sr_path = os.path.join(work, "sr.png")
        if not os.path.exists(sr_path):
            cv2.imwrite(sr_path, cv2.cvtColor(models.superres(crop, log), cv2.COLOR_RGB2BGR))
        sr = cv2.cvtColor(cv2.imread(sr_path), cv2.COLOR_BGR2RGB)
        # A quarter of the plain resample is kept: it damps the JPEG texture the model sharpens.
        hi = (0.75 * sr + 0.25 * hi).round().astype(np.uint8)

    def up(m):
        return cv2.resize(m, big, interpolation=cv2.INTER_LINEAR)

    alpha_hi = up(alpha)
    luma_hi = look.grade(hi, alpha_hi, up(clothes), up(hair))
    # Decontaminate the fringe: soft matte pixels still carry the photographed background.
    sure = cv2.erode((alpha_hi > 0.9).astype(np.uint8), np.ones((5, 5), np.uint8)).astype(bool)
    keep_w = look.sm(0.72, 0.95, alpha_hi)
    luma_hi = luma_hi * keep_w + look.fill_colour(luma_hi, sure, sigma=5.0, rounds=12) * (1 - keep_w)
    luma = cv2.resize(luma_hi, (cw, ch), interpolation=cv2.INTER_AREA)

    # ---- the relief ----
    hpx, corr = calibrate(disp, p)
    z = look.build_geometry(hpx / cw, alpha, clothes, p)
    n = look.normals(z, luma, soft=clothes)
    rimv = look.rim_vectors(alpha)
    ao = look.cavity(z)
    hold = cv2.GaussianBlur(np.clip(1.0 * face + 0.7 * skin + 0.45 * hair, 0, 1), (0, 0), 4)
    zmin, zmax = float(z.min()), float(z.max())
    log("depth fit to landmarks, correlation %s; relief spans %.3f .. %.3f crop-widths" % (corr, zmin, zmax))

    tiles = [(z - zmin) / (zmax - zmin), alpha, n[..., 0] * 0.5 + 0.5, n[..., 1] * 0.5 + 0.5,
             rimv[..., 0] * 0.5 + 0.5, rimv[..., 1] * 0.5 + 0.5, ao, hold]

    out = os.path.join(ROOT, "public", "portrait")
    os.makedirs(out, exist_ok=True)
    Image.fromarray(atlas(tiles), "L").save(os.path.join(out, "maps.jpg"), quality=90, optimize=True)
    Image.fromarray(atlas(tiles, SM_TILE), "L").save(os.path.join(out, "maps-sm.jpg"), quality=90, optimize=True)
    Image.fromarray(enc(luma_hi), "L").save(os.path.join(out, "luma.webp"), quality=86, method=6)
    Image.fromarray(cv2.resize(enc(luma_hi), SM_LUMA, interpolation=cv2.INTER_AREA), "L").save(
        os.path.join(out, "luma-sm.webp"), quality=84, method=6)

    # ---- pre-lit stills, from the same lighting model the shader runs ----
    with open(os.path.join(ROOT, "src", "data", "portrait-looks.json"), encoding="utf-8") as fh:
        looks = json.load(fh)
    v = np.mgrid[0:big[1], 0:big[0]][0].astype(np.float32) / big[1]
    for name in POSTERS:
        lk = looks[name]
        shade, rim = look.shade_terms(n, z, ao, rimv, lk)
        lit = look.apply_look(luma_hi, up(shade), up(rim), lk)
        a = alpha_hi * (1 - look.sm(lk["fade"][0], lk["fade"][1], v))
        rgba = np.dstack([enc(lit)] * 3 + [enc(a)])
        Image.fromarray(rgba, "RGBA").save(os.path.join(out, "poster-%s.webp" % name), quality=88, method=6)
        cv2.imwrite(os.path.join(work, "preview-%s.png" % name), enc(lit * a))

    def uv(i):
        return [round(float(p[i, 0] / cw), 4), round(float(p[i, 1] / ch), 4)]

    rows = np.nonzero((alpha > 0.5).any(axis=1))[0]
    meta = {
        "kind": "relief",
        "source": {"file": os.path.relpath(args.src, ROOT).replace(os.sep, "/"), "size": [width, height],
                   "crop": [x0, y0, x1, y1], "faceWidthPx": int(round(face_px))},
        "aspect": cw / ch,
        "tile": [cw, ch], "tileSm": list(SM_TILE), "luma": list(big), "lumaSm": list(SM_LUMA),
        "zMin": round(zmin, 5), "zMax": round(zmax, 5),
        "landmarks": {"eyeL": uv(468), "eyeR": uv(473), "nose": uv(1), "mouth": uv(13), "chin": uv(152),
                      "forehead": uv(10), "headTop": [uv(10)[0], round(float(rows[0] / ch), 4)]},
        "bake": {"depthFit": corr, "superResolution": not args.no_sr},
    }
    with open(os.path.join(ROOT, "src", "data", "portrait.generated.json"), "w", encoding="utf-8") as fh:
        json.dump(meta, fh, indent=2)
        fh.write("\n")

    back = np.asarray(Image.open(os.path.join(out, "maps.jpg")), np.float32)[:ch, :cw] / 255.0
    log("atlas depth round-trip error: mean %.4f, max %.4f of range" % (
        float(np.abs(back - tiles[0]).mean()), float(np.abs(back - tiles[0]).max())))
    for name in sorted(os.listdir(out)):
        log("%-22s %7.1f KB" % (name, os.path.getsize(os.path.join(out, name)) / 1024.0))


if __name__ == "__main__":
    main()
