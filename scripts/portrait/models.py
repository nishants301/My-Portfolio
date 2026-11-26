"""Model runners for the portrait bake. Everything runs locally, on CPU.

All five models are permissively licensed (Apache-2.0), which is why the small
depth model is used rather than the larger non-commercial checkpoints.
"""
import os
import urllib.request

import cv2
import numpy as np

FILES = {
    "face_landmarker.task": "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task",
    "selfie_multiclass.tflite": "https://storage.googleapis.com/mediapipe-models/image_segmenter/selfie_multiclass_256x256/float32/latest/selfie_multiclass_256x256.tflite",
    "modnet.onnx": "https://huggingface.co/Xenova/modnet/resolve/main/onnx/model.onnx",
}
DEPTH_MODEL = "depth-anything/Depth-Anything-V2-Small-hf"
SR_MODEL = "caidas/swin2SR-classical-sr-x2-64"


def fetch(mdir, log):
    os.makedirs(mdir, exist_ok=True)
    for name, url in FILES.items():
        path = os.path.join(mdir, name)
        if not os.path.exists(path):
            log("downloading " + name)
            urllib.request.urlretrieve(url, path)


def _mp_image(rgb):
    import mediapipe as mp
    return mp.Image(image_format=mp.ImageFormat.SRGB, data=np.ascontiguousarray(rgb))


def _buffer(mdir, name):
    # Loaded as bytes on purpose: MediaPipe mis-parses Windows paths that contain spaces.
    with open(os.path.join(mdir, name), "rb") as fh:
        return fh.read()


def landmarks(rgb, mdir):
    """478 face landmarks as (x px, y px, z px); z is negative toward the camera."""
    from mediapipe.tasks import python as mpp
    from mediapipe.tasks.python import vision
    h, w = rgb.shape[:2]
    opts = vision.FaceLandmarkerOptions(
        base_options=mpp.BaseOptions(model_asset_buffer=_buffer(mdir, "face_landmarker.task")), num_faces=1)
    with vision.FaceLandmarker.create_from_options(opts) as fl:
        res = fl.detect(_mp_image(rgb))
    if not res.face_landmarks:
        raise SystemExit("No face found in the source photograph.")
    return np.array([[p.x * w, p.y * h, p.z * w] for p in res.face_landmarks[0]], np.float32)


def regions(rgb, mdir):
    """Soft region masks, (h, w, 6): background, hair, body skin, face skin, clothes, other."""
    from mediapipe.tasks import python as mpp
    from mediapipe.tasks.python import vision
    opts = vision.ImageSegmenterOptions(
        base_options=mpp.BaseOptions(model_asset_buffer=_buffer(mdir, "selfie_multiclass.tflite")),
        output_category_mask=False, output_confidence_masks=True)
    with vision.ImageSegmenter.create_from_options(opts) as seg:
        res = seg.segment(_mp_image(rgb))
    return np.stack([m.numpy_view() for m in res.confidence_masks], axis=-1).astype(np.float32)


def depth(rgb, widths=(770, 1022)):
    """Relative inverse depth at two scales, each averaged with its mirrored pass."""
    import torch
    from PIL import Image
    from transformers import AutoImageProcessor, AutoModelForDepthEstimation
    proc = AutoImageProcessor.from_pretrained(DEPTH_MODEL)
    model = AutoModelForDepthEstimation.from_pretrained(DEPTH_MODEL).eval()
    h, w = rgb.shape[:2]
    pil = Image.fromarray(rgb)

    def run(im, tw, th):
        inp = proc(images=im, return_tensors="pt", do_resize=True,
                   size={"height": th, "width": tw}, keep_aspect_ratio=False)
        with torch.no_grad():
            d = model(**inp).predicted_depth
        d = torch.nn.functional.interpolate(d.unsqueeze(1), size=(h, w), mode="bicubic", align_corners=False)
        return d[0, 0].numpy().astype(np.float32)

    out = []
    for width in widths:
        tw = int(round(width / 14)) * 14
        th = int(round(tw * h / w / 14)) * 14
        out.append(0.5 * (run(pil, tw, th) + run(pil.transpose(Image.FLIP_LEFT_RIGHT), tw, th)[:, ::-1]))
    return np.stack(out)


def matte(rgb, mdir, ref=768):
    """Portrait alpha matte (MODNet), averaged with its mirrored pass."""
    import onnxruntime as ort
    sess = ort.InferenceSession(os.path.join(mdir, "modnet.onnx"), providers=["CPUExecutionProvider"])
    h, w = rgb.shape[:2]
    scale = ref / min(h, w)
    tw, th = int(round(w * scale / 32)) * 32, int(round(h * scale / 32)) * 32

    def run(im):
        x = cv2.resize(im, (tw, th), interpolation=cv2.INTER_AREA).astype(np.float32)
        x = ((x / 255.0 - 0.5) / 0.5).transpose(2, 0, 1)[None]
        y = sess.run(None, {sess.get_inputs()[0].name: x})[0][0, 0]
        return cv2.resize(y, (w, h), interpolation=cv2.INTER_LINEAR)

    return np.clip(0.5 * (run(rgb) + run(rgb[:, ::-1].copy())[:, ::-1]), 0, 1).astype(np.float32)


def superres(rgb, log, tile=224, pad=16):
    """Conservative 2x super-resolution (Swin2SR, PSNR-trained: it sharpens, it does not invent features)."""
    import torch
    from transformers import Swin2SRForImageSuperResolution
    model = Swin2SRForImageSuperResolution.from_pretrained(SR_MODEL).eval()
    h, w = rgb.shape[:2]
    src = rgb.astype(np.float32) / 255.0
    out = np.zeros((h * 2, w * 2, 3), np.float32)
    acc = np.zeros((h * 2, w * 2, 1), np.float32)
    step = tile - 2 * pad
    ys = list(range(0, max(h - tile, 0) + 1, step))
    xs = list(range(0, max(w - tile, 0) + 1, step))
    if ys[-1] + tile < h: ys.append(h - tile)
    if xs[-1] + tile < w: xs.append(w - tile)
    for n, y in enumerate(ys):
        log("super-resolution row %d/%d" % (n + 1, len(ys)))
        for x in xs:
            t = src[y:y + tile, x:x + tile]
            th, tw = t.shape[:2]
            t = np.pad(t, ((0, (8 - th % 8) % 8), (0, (8 - tw % 8) % 8), (0, 0)), mode="reflect")
            with torch.no_grad():
                r = model(pixel_values=torch.from_numpy(t.transpose(2, 0, 1))[None]).reconstruction[0]
            r = r.clamp(0, 1).numpy().transpose(1, 2, 0)[:th * 2, :tw * 2]
            wy = np.minimum(np.arange(th * 2) + 1, np.arange(th * 2)[::-1] + 1)
            wx = np.minimum(np.arange(tw * 2) + 1, np.arange(tw * 2)[::-1] + 1)
            wgt = np.minimum.outer(np.minimum(wy, pad * 2), np.minimum(wx, pad * 2)).astype(np.float32)[..., None]
            out[y * 2:(y + th) * 2, x * 2:(x + tw) * 2] += r * wgt
            acc[y * 2:(y + th) * 2, x * 2:(x + tw) * 2] += wgt
    return (np.clip(out / np.maximum(acc, 1e-6), 0, 1) * 255).round().astype(np.uint8)
