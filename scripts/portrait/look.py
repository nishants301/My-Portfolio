"""Geometry clean-up, monochrome grade and relighting for the portrait bake.

`shade_terms` is the reference implementation of the lighting model. The
fragment shader in src/components/portrait/shaders.ts implements the same
arithmetic, so the baked static posters and the live WebGL frame agree.
"""
import cv2
import numpy as np


def sm(a, b, x):
    t = np.clip((x - a) / (b - a + 1e-9), 0, 1)
    return t * t * (3 - 2 * t)


def fill_outside(z, mask, falloff=0.2, blur=5.0):
    """Give everything outside the subject the nearest subject depth, receding gently,
    so the silhouette has no cliff for the mesh to stretch across."""
    dist, labels = cv2.distanceTransformWithLabels((~mask).astype(np.uint8), cv2.DIST_L2, 5,
                                                   labelType=cv2.DIST_LABEL_PIXEL)
    ys, xs = np.nonzero(mask)
    lut = np.zeros(labels.max() + 1, np.float32)
    lut[labels[ys, xs]] = z[ys, xs]
    out = np.where(mask, z, lut[labels] - falloff * dist / z.shape[1])
    edge = sm(0.0, 6.0, dist)
    out = out * (1 - edge) + cv2.GaussianBlur(out, (0, 0), blur) * edge
    far = sm(10.0, 26.0, dist)                                  # beyond any soft matte tail: just be smooth
    return (out * (1 - far) + cv2.GaussianBlur(out, (0, 0), 22.0) * far).astype(np.float32)


def fill_colour(img, mask, sigma=6.0, rounds=6):
    """Extend foreground values outward (normalised blur), so soft matte edges and
    texture filtering never pick up the photographed background."""
    val = img * mask
    wgt = mask.astype(np.float32)
    out = img.copy()
    known = mask.copy()
    for _ in range(rounds):
        bv, bw = cv2.GaussianBlur(val, (0, 0), sigma), cv2.GaussianBlur(wgt, (0, 0), sigma)
        est = bv / np.maximum(bw, 1e-4)
        new = (~known) & (bw > 0.02)
        out[new] = est[new]
        known |= new
        val, wgt = out * known, known.astype(np.float32)
    out[~known] = 0.0
    return out


def build_geometry(z_raw, alpha, clothes, pts, scale=1.12, back=0.6):
    """z_raw is the calibrated height in crop-width units. Returns the relief, z = 0 on the rotation axis."""
    h, w = z_raw.shape
    subj = alpha > 0.5
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    chin_y = float(pts[152, 1])
    edge_z = 0.5 * (z_raw[int(pts[234, 1]), int(pts[234, 0])] + z_raw[int(pts[454, 1]), int(pts[454, 0])])
    z = z_raw.copy()
    # Torso: remove the forward lean and the twist, keep folds and collar, seat the shoulders under the ears.
    torso = (clothes > 0.5) & subj & (yy > chin_y + 0.04 * h)
    if int(torso.sum()) > 500:
        A = np.stack([xx[torso] / w, yy[torso] / w, np.ones(int(torso.sum()), np.float32)], 1)
        coef, *_ = np.linalg.lstsq(A, z[torso], rcond=None)
        plane = coef[0] * xx / w + coef[1] * yy / w + coef[2]
        target = edge_z - 0.012 - 0.10 * sm(chin_y + 0.05 * h, h, yy) ** 1.2
        blend = sm(chin_y + 0.015 * h, chin_y + 0.11 * h, yy) * cv2.GaussianBlur(np.clip(clothes, 0, 1), (0, 0), 6)
        blend = np.clip(blend, 0, 1)
        z = z * (1 - blend) + (z - plane + target) * blend
    # Bas-relief: everything behind the face-edge plane is compressed, so the unseen sides of
    # the head are never asked to carry geometry the photograph did not record.
    z = np.where(z < edge_z, edge_z + (z - edge_z) * back, z)
    z = cv2.GaussianBlur(fill_outside(z, subj), (0, 0), 1.2)
    return ((z - (edge_z - 0.03)) * scale).astype(np.float32)


def normals(z, luma, soft=None, sigma=2.2, detail=0.45):
    """Broad form from the relief plus fine bump from the image itself. y is up.
    `soft` (0..1) marks regions whose relief is smoothed harder before shading."""
    w = z.shape[1]
    zs = cv2.GaussianBlur(z, (0, 0), sigma)
    if soft is not None:
        m = cv2.GaussianBlur(np.clip(soft, 0, 1), (0, 0), 5)
        zs = zs * (1 - m) + cv2.GaussianBlur(z, (0, 0), 6.0) * m
    n = np.dstack([-(np.roll(zs, -1, 1) - np.roll(zs, 1, 1)) * w * 0.5,
                   (np.roll(zs, -1, 0) - np.roll(zs, 1, 0)) * w * 0.5,
                   np.ones_like(zs)])
    n /= np.linalg.norm(n, axis=2, keepdims=True)
    hp = luma - cv2.GaussianBlur(luma, (0, 0), 1.6)
    n[..., 0] -= (np.roll(hp, -1, 1) - np.roll(hp, 1, 1)) * 0.5 * detail
    n[..., 1] += (np.roll(hp, -1, 0) - np.roll(hp, 1, 0)) * 0.5 * detail
    return (n / np.linalg.norm(n, axis=2, keepdims=True)).astype(np.float32)


def rim_vectors(alpha, sigma=7.0):
    """Outward silhouette normal scaled by proximity to the silhouette, (h, w, 2), y up.
    dot(rim_vector, light_direction) is then a rim that only the outline facing the light catches."""
    e = cv2.GaussianBlur(np.clip(alpha, 0, 1), (0, 0), sigma)
    ex, ey = np.roll(e, -1, 1) - np.roll(e, 1, 1), np.roll(e, -1, 0) - np.roll(e, 1, 0)
    mag = np.sqrt(ex * ex + ey * ey) + 1e-6
    prox = 1 - sm(0.52, 0.93, e)
    return np.dstack([-ex / mag * prox, ey / mag * prox]).astype(np.float32)


def cavity(z, sigma=9.0, k=9.0):
    """Cheap ambient occlusion: how far a point sits below its neighbourhood."""
    return np.clip(1.0 - k * np.maximum(cv2.GaussianBlur(z, (0, 0), sigma) - z, 0), 0.35, 1.0).astype(np.float32)


def grade(rgb, alpha, clothes, hair):
    """Monochrome grade in display space. Returns float luma 0..1, not premultiplied."""
    f = rgb.astype(np.float32) / 255.0
    mono = 0.30 * f[..., 0] + 0.56 * f[..., 1] + 0.14 * f[..., 2]
    mono = cv2.bilateralFilter(mono, 7, 0.045, 3.0)             # lifts JPEG mottle off the skin, keeps edges
    a = np.clip(alpha, 0, 1)
    s = 18.0 * rgb.shape[1] / 640.0
    base = cv2.GaussianBlur(mono * a, (0, 0), s) / np.maximum(cv2.GaussianBlur(a, (0, 0), s), 1e-3)
    mono = np.clip(mono + 0.18 * (mono - base), 0, 1)                       # clarity, masked against haloing
    mono = np.clip(mono + 0.12 * (mono - cv2.GaussianBlur(mono, (0, 0), s / 18.0)), 0, 1)
    # Burn the shirt: it is the brightest thing in the frame and must not outrank the face.
    mono *= 1 - 0.62 * cv2.GaussianBlur(np.clip(clothes, 0, 1), (0, 0), s / 6.0)
    mono *= 1 - 0.10 * cv2.GaussianBlur(np.clip(hair, 0, 1), (0, 0), s / 6.0)
    xs = np.array([0.0, 0.06, 0.20, 0.45, 0.72, 1.0], np.float32)
    ys = np.array([0.0, 0.030, 0.150, 0.44, 0.78, 0.970], np.float32)
    return np.interp(mono, xs, ys).astype(np.float32)


def shadow_march(z, key, steps=20, reach=0.16, bias=0.004, soft=0.02):
    h, w = z.shape
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    lxy = float(np.hypot(key[0], key[1])) + 1e-6
    sh = np.ones_like(z)
    for k in range(1, steps + 1):
        t = reach * (k / steps) ** 1.6
        zs = cv2.remap(z, xx + key[0] / lxy * t * w, yy - key[1] / lxy * t * w, cv2.INTER_LINEAR,
                       borderMode=cv2.BORDER_REPLICATE)
        sh = np.minimum(sh, 1 - sm(bias, bias + soft + 0.35 * t, zs - (z + key[2] / lxy * t)))
    return cv2.GaussianBlur(sh, (0, 0), 1.6)


def shade_terms(n, z, ao, rimv, look):
    """Returns (shade, rim): lit = luma * ((1 - mix) + mix * shade * gain) + rim * rimGain * (0.30 + 0.70 * luma)."""
    key = np.asarray(look["key"], np.float32)
    key /= np.linalg.norm(key)
    r2 = np.asarray(look["rim"], np.float32)
    r2 /= np.linalg.norm(r2)
    wrap, fill = look["wrap"], look["fill"]
    dif = np.clip((n @ key + wrap) / (1 + wrap), 0, 1)
    sh = 1 - look["shadow"] * (1 - shadow_march(z, key))
    shade = fill * ao + (1 - fill) * dif * sh
    rim = np.clip(rimv @ r2, 0, 1) ** 1.5
    return shade.astype(np.float32), rim.astype(np.float32)


def shoulder(x, knee=0.72):
    """Film-like highlight roll-off: linear to the knee, then eases into white instead of clipping."""
    return np.where(x <= knee, x, knee + (1 - knee) * np.tanh((x - knee) / (1 - knee)))


def apply_look(luma, shade, rim, look):
    lit = luma * ((1 - look["mix"]) + look["mix"] * shade * look["gain"])
    return shoulder(lit + rim * look["rimGain"] * (0.30 + 0.70 * luma)).astype(np.float32)
