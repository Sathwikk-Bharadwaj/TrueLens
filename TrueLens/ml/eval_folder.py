"""
Run a folder of test images through the TrueLens engine and report accuracy.

Folder layout (you create it, any number of images, jpg/png/webp):
    testset/
      real/   <- photos you KNOW are real
      fake/   <- images you KNOW are AI-generated

Run from the PROJECT ROOT, venv active. To pick the weights file:
    $env:TRUELENS_WEIGHTS="weights\\truelens_effb0_v3b.pth"; python ml/eval_folder.py testset

It evaluates three ways:
  1. face crop ON          (what the API does today)
  2. face crop OFF         (whole image)
  3. face crop + MATCH-TRAINING: crop, shrink to 200x200, re-save as JPEG q=75
     (the training images were 200x200 JPEGs, so this tests whether the real-photo
      errors come from a preprocessing mismatch instead of the model itself)
and prints a threshold sweep for each, so you can see the real/fake trade-off.
"""
import io
import sys
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))

from backend.app.engine import TrueLensEngine  # noqa: E402

EXTS = {".jpg", ".jpeg", ".png", ".webp"}
THRESHOLDS = (0.5, 0.7, 0.9, 0.95, 0.99)


def collect(folder: Path):
    return sorted(p for p in folder.iterdir() if p.suffix.lower() in EXTS)


def degrade(face_rgb, size=200, quality=75):
    """Make a crop look like the training images: 200x200, JPEG-compressed."""
    im = Image.fromarray(face_rgb).convert("RGB").resize((size, size), Image.LANCZOS)
    buf = io.BytesIO()
    im.save(buf, "JPEG", quality=quality)
    buf.seek(0)
    return np.array(Image.open(buf).convert("RGB"))


def run(engine, items, label):
    rows = []
    for path, truth in items:
        res = engine.analyze_image(path.read_bytes(), path.name)
        rows.append((path.name, truth, res["fakeProbability"], res["verdict"], res["faceDetected"]))
    print(f"\n=== {label} ===")
    print(f"{'file':<32}{'truth':<7}{'P(fake)':>8}  {'verdict':<13}face")
    for name, truth, p, verdict, face in rows:
        print(f"{name[:30]:<32}{truth:<7}{p:>8.3f}  {verdict:<13}{face}")

    reals = [r[2] for r in rows if r[1] == "real"]
    fakes = [r[2] for r in rows if r[1] == "fake"]
    print(f"\nthreshold sweep ({label})")
    print(f"{'thr':>6}  {'reals kept':>12}  {'fakes caught':>13}  {'total':>8}")
    for t in THRESHOLDS:
        rk = sum(p < t for p in reals)
        fc = sum(p >= t for p in fakes)
        total = (rk + fc) / max(len(reals) + len(fakes), 1)
        print(f"{t:>6.2f}  {rk:>5}/{len(reals):<6}  {fc:>6}/{len(fakes):<6}  {total:>8.1%}")
    return rows


def main():
    if len(sys.argv) != 2:
        sys.exit("usage: python ml/eval_folder.py <testset_folder>")
    base = Path(sys.argv[1])
    items = []
    for truth in ("real", "fake"):
        d = base / truth
        if d.is_dir():
            items += [(p, truth) for p in collect(d)]
    if not items:
        sys.exit(f"No images found. Expected {base}/real and {base}/fake")

    engine = TrueLensEngine()
    if not engine.loaded:
        sys.exit(engine.error)
    print("Using weights:", engine.weights_path)
    print("Preprocessing:", engine.prep, "(common160 = v4 style, default = v2/v3b style)")
    print(f"Images: {sum(t == 'real' for _, t in items)} real, {sum(t == 'fake' for _, t in items)} fake")

    original = engine._crop_face

    run(engine, items, "face crop ON (as the API does)")

    engine._crop_face = lambda rgb: (rgb, False)
    run(engine, items, "face crop OFF (whole image)")

    def crop_and_match(rgb):
        face, found = original(rgb)
        return degrade(face), found
    engine._crop_face = crop_and_match
    run(engine, items, "face crop + MATCH-TRAINING (200px JPEG q75)")

    engine._crop_face = original


if __name__ == "__main__":
    main()