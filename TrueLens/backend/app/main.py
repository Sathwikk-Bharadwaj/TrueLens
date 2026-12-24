"""
TrueLens API (Image & Video Media Authenticity Engine).

Run from the PROJECT ROOT (the folder that contains backend/ and weights/):
    uvicorn backend.app.main:app --reload --port 8000
Then open http://localhost:8000/docs
"""
import threading
import uuid
from collections import OrderedDict
from datetime import datetime, timezone

from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from PIL import UnidentifiedImageError

from .engine import MODEL_VERSION, TrueLensEngine
from .social import resolve_social_media

MAX_IMAGE_BYTES = 25 * 1024 * 1024   # 25 MB
MAX_VIDEO_BYTES = 100 * 1024 * 1024  # 100 MB
MAX_STORED_RESULTS = 50

app = FastAPI(title="TrueLens", version="0.2.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

engine = TrueLensEngine()          # loads weights once at startup
history: list[dict] = []           # in-memory; resets on restart
results_store: OrderedDict[str, dict] = OrderedDict()
_history_lock = threading.Lock()


def _record_result(result: dict, display_filename: str = None) -> None:
    """Thread-safely store summary history and bounded full result payload."""
    entry = {
        "id": result["id"],
        "filename": display_filename or result.get("filename", "upload"),
        "type": result.get("type", "image"),
        "verdict": result["verdict"],
        "confidence": result["confidence"],
        "threatLevel": result["threatLevel"],
        "timestamp": result["timestamp"],
    }
    with _history_lock:
        history.insert(0, entry)
        results_store[result["id"]] = result
        results_store.move_to_end(result["id"])
        while len(results_store) > MAX_STORED_RESULTS:
            results_store.popitem(last=False)


@app.get("/api/health")
def health():
    return {
        "status": "ok" if engine.loaded else "model_not_loaded",
        "modelLoaded": engine.loaded,
        "modelVersion": MODEL_VERSION,
        "device": engine.device,
        "videoAnalysisSupported": True,
        "error": engine.error,
    }


def _process_analysis(file: UploadFile, force_type: str = "auto"):
    if not engine.loaded:
        raise HTTPException(503, detail=engine.error or "Model not loaded")

    filename = file.filename or "upload"
    fn_lower = filename.lower()
    ct = (file.content_type or "").lower()

    is_video = (
        force_type == "video"
        or ct.startswith("video/")
        or fn_lower.endswith((".mp4", ".mov", ".avi", ".webm", ".mkv"))
    )

    max_bytes = MAX_VIDEO_BYTES if is_video else MAX_IMAGE_BYTES
    data = file.file.read(max_bytes + 1)
    if not data:
        raise HTTPException(400, detail="Uploaded file is empty.")
    if len(data) > max_bytes:
        limit_mb = max_bytes // (1024 * 1024)
        raise HTTPException(413, detail=f"File too large (max {limit_mb} MB).")

    try:
        if is_video:
            result = engine.analyze_video(data, filename=filename)
        else:
            result = engine.analyze_image(data, filename=filename)
    except UnidentifiedImageError:
        raise HTTPException(400, detail="Could not decode this file as a valid image.")
    except ValueError as ve:
        raise HTTPException(400, detail=str(ve))
    except Exception as e:
        raise HTTPException(500, detail=f"Analysis failed: {e}")

    result["id"] = uuid.uuid4().hex[:12]
    result["timestamp"] = datetime.now(timezone.utc).isoformat()
    _record_result(result)
    return result


@app.post("/api/analyze/image")
def analyze_image_endpoint(file: UploadFile = File(...)):
    return _process_analysis(file, force_type="image")


@app.post("/api/analyze/video")
def analyze_video_endpoint(file: UploadFile = File(...)):
    return _process_analysis(file, force_type="video")


@app.post("/api/analyze/upload")
def analyze_upload_endpoint(file: UploadFile = File(...)):
    return _process_analysis(file, force_type="auto")


class UrlAnalysisRequest(BaseModel):
    url: str


@app.post("/api/analyze/url")
def analyze_url_endpoint(req: UrlAnalysisRequest):
    if not engine.loaded:
        raise HTTPException(503, detail=engine.error or "Model not loaded")

    if not req.url or not req.url.strip():
        raise HTTPException(400, detail="Please provide a valid social media or media stream URL.")

    try:
        result = resolve_social_media(req.url, engine)
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(400, detail=f"Failed to resolve social media content: {e}")

    result["id"] = uuid.uuid4().hex[:12]
    result["timestamp"] = datetime.now(timezone.utc).isoformat()
    display_name = f"[{result.get('socialPlatform', 'Web')}] {result.get('filename', 'stream')}"
    _record_result(result, display_filename=display_name)
    return result


@app.get("/api/history")
def get_history():
    with _history_lock:
        return {"history": list(history)}


@app.get("/api/history/{scan_id}")
def get_history_detail(scan_id: str):
    with _history_lock:
        item = results_store.get(scan_id)
    if item is None:
        raise HTTPException(404, detail="Scan result not found in session memory.")
    return item
