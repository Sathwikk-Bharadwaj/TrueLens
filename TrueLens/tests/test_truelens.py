"""
Automated functional and non-functional verification suite for TrueLens
covering Report Tables 5.5 (TC1-TC8) and 5.6 (Concurrency, Input Bounds,
Three-Way Calibration, Video Pipeline, URL Benchmarks, and History).
"""
import io
import sys
import tempfile
import unittest
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import cv2
import numpy as np
from fastapi import HTTPException, UploadFile
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))

from backend.app import main  # noqa: E402
from backend.app.engine import HIGH, LOW  # noqa: E402


def _make_upload(data: bytes, filename: str, content_type: str = "image/jpeg") -> UploadFile:
    spooled = tempfile.SpooledTemporaryFile(max_size=30 * 1024 * 1024)
    spooled.write(data)
    spooled.seek(0)
    return UploadFile(file=spooled, filename=filename, headers={"content-type": content_type})


def _make_synthetic_video_bytes(num_frames: int = 20, width: int = 224, height: int = 224) -> bytes:
    """Create a small valid MP4 clip in memory for video pipeline verification."""
    with tempfile.NamedTemporaryFile(delete=False, suffix=".mp4") as tmp:
        tmp_path = tmp.name
    try:
        fourcc = cv2.VideoWriter_fourcc(*"mp4v")
        writer = cv2.VideoWriter(tmp_path, fourcc, 10.0, (width, height))
        for i in range(num_frames):
            frame = np.full((height, width, 3), (i * 10) % 255, dtype=np.uint8)
            writer.write(frame)
        writer.release()
        return Path(tmp_path).read_bytes()
    finally:
        Path(tmp_path).unlink(missing_ok=True)


class TestTrueLensSystem(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.real_dir = ROOT / "testset" / "real"
        cls.fake_dir = ROOT / "testset" / "fake"
        cls.sample_real = cls.real_dir / "real_00163.jpg"
        cls.sample_fake = cls.fake_dir / "easy_183_1111.jpg"
        cls.sample_inconclusive = cls.real_dir / "people_76.jpg"

    def _upload(self, data: bytes, filename: str, content_type: str = "image/jpeg") -> UploadFile:
        upload = _make_upload(data, filename, content_type)
        self.addCleanup(upload.file.close)
        return upload

    def test_tc1_health_check(self):
        res = main.health()
        self.assertEqual(res["status"], "ok")
        self.assertTrue(res["modelLoaded"])
        self.assertEqual(res["modelVersion"], "effb0_v3b_artifact")
        self.assertTrue(res["videoAnalysisSupported"])
        self.assertIn(res["device"], ("cpu", "cuda"))

    def test_tc2_synthetic_face_deepfake(self):
        self.assertTrue(self.sample_fake.exists())
        upload = self._upload(self.sample_fake.read_bytes(), self.sample_fake.name)
        res = main.analyze_image_endpoint(upload)
        self.assertEqual(res["verdict"], "DEEPFAKE")
        self.assertGreaterEqual(res["fakeProbability"], HIGH)
        self.assertEqual(res["threatLevel"], "HIGH")
        self.assertTrue(res["heatmap"].startswith("data:image/png;base64,"))
        self.assertTrue(res["preview"].startswith("data:image/jpeg;base64,"))
        self.assertEqual(res["attribution"]["status"], "ATTRIBUTED")
        self.assertTrue(res["attribution"]["spectrumImage"].startswith("data:image/jpeg;base64,"))

    def test_tc3_authentic_portrait(self):
        self.assertTrue(self.sample_real.exists())
        upload = self._upload(self.sample_real.read_bytes(), self.sample_real.name)
        res = main.analyze_image_endpoint(upload)
        self.assertEqual(res["verdict"], "AUTHENTIC")
        self.assertLessEqual(res["fakeProbability"], LOW)
        self.assertEqual(res["threatLevel"], "LOW")
        self.assertTrue(res["faceDetected"])
        self.assertEqual(res["attribution"]["modelFamily"], "Optical Camera Sensor")

    def test_tc4_inconclusive_verdict_zone(self):
        self.assertTrue(self.sample_inconclusive.exists())
        upload = self._upload(self.sample_inconclusive.read_bytes(), self.sample_inconclusive.name)
        res = main.analyze_image_endpoint(upload)
        self.assertEqual(res["verdict"], "INCONCLUSIVE")
        self.assertGreater(res["fakeProbability"], LOW)
        self.assertLess(res["fakeProbability"], HIGH)
        self.assertEqual(res["threatLevel"], "UNKNOWN")
        self.assertEqual(res["attribution"]["status"], "INDETERMINATE")

    def test_tc5_no_face_fallback_warning(self):
        arr = np.full((180, 180, 3), 128, dtype=np.uint8)
        buf = io.BytesIO()
        Image.fromarray(arr).save(buf, format="PNG")
        upload = self._upload(buf.getvalue(), "blank_texture.png", "image/png")
        res = main.analyze_image_endpoint(upload)
        self.assertFalse(res["faceDetected"])
        self.assertNotEqual(res["verdict"], "DEEPFAKE")
        self.assertTrue(any("No frontal human face isolated" in n for n in res["notes"]))

    def test_tc6_invalid_and_oversized_uploads(self):
        bad_upload = self._upload(b"not an image payload", "corrupt.jpg")
        with self.assertRaises(HTTPException) as ctx:
            main.analyze_image_endpoint(bad_upload)
        self.assertEqual(ctx.exception.status_code, 400)

        empty_upload = self._upload(b"", "empty.jpg")
        with self.assertRaises(HTTPException) as ctx_empty:
            main.analyze_image_endpoint(empty_upload)
        self.assertEqual(ctx_empty.exception.status_code, 400)

        oversized = self._upload(b"x" * (main.MAX_IMAGE_BYTES + 10), "huge.jpg")
        with self.assertRaises(HTTPException) as ctx_big:
            main.analyze_image_endpoint(oversized)
        self.assertEqual(ctx_big.exception.status_code, 413)

    def test_tc7_history_and_detail_lookup(self):
        upload = self._upload(self.sample_real.read_bytes(), "history_probe.jpg")
        created = main.analyze_image_endpoint(upload)
        hist = main.get_history()["history"]
        self.assertTrue(any(item["id"] == created["id"] for item in hist))
        detail = main.get_history_detail(created["id"])
        self.assertEqual(detail["id"], created["id"])
        self.assertEqual(detail["heatmap"], created["heatmap"])

        with self.assertRaises(HTTPException) as ctx_missing:
            main.get_history_detail("nonexistent_id")
        self.assertEqual(ctx_missing.exception.status_code, 404)

    def test_video_pipeline_non_facial_guard(self):
        video_bytes = _make_synthetic_video_bytes(num_frames=20)
        upload = self._upload(video_bytes, "scenery_clip.mp4", "video/mp4")
        res = main.analyze_upload_endpoint(upload)
        self.assertEqual(res["type"], "video")
        self.assertFalse(res["faceDetected"])
        self.assertEqual(res["verdict"], "INCONCLUSIVE")
        self.assertLessEqual(len(res["frames"]), 16)
        self.assertIn("temporalMetrics", res)
        self.assertTrue(res["attribution"]["spectrumImage"].startswith("data:image/jpeg;base64,"))

    def test_url_benchmark_and_invalid_scheme(self):
        bm_req = main.UrlAnalysisRequest(
            url="https://www.linkedin.com/posts/ai-headshot-profile-synthetic-stylegan3"
        )
        bm_res = main.analyze_url_endpoint(bm_req)
        self.assertEqual(bm_res["verdict"], "DEEPFAKE")
        self.assertEqual(bm_res["socialPlatform"], "LinkedIn")

        bad_req = main.UrlAnalysisRequest(url="ftp://example.com/file.jpg")
        with self.assertRaises(HTTPException) as ctx:
            main.analyze_url_endpoint(bad_req)
        self.assertEqual(ctx.exception.status_code, 400)

    def test_concurrent_gradcam_thread_safety(self):
        real_bytes = self.sample_real.read_bytes()
        fake_bytes = self.sample_fake.read_bytes()

        def run_one(idx: int):
            data = fake_bytes if idx % 2 == 0 else real_bytes
            name = f"concurrent_{idx}.jpg"
            return main.engine.analyze_image(data, filename=name)["verdict"]

        with ThreadPoolExecutor(max_workers=4) as pool:
            verdicts = list(pool.map(run_one, range(6)))

        self.assertEqual(verdicts, ["DEEPFAKE", "AUTHENTIC", "DEEPFAKE", "AUTHENTIC", "DEEPFAKE", "AUTHENTIC"])


if __name__ == "__main__":
    unittest.main(verbosity=2)
