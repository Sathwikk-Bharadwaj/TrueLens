# TrueLens: AI-Powered Deepfake Detection and Source Attribution

## Scope
- Detection: real vs fake (images + videos, face-based)
- Attribution: Real / Face-swap / Reenactment / GAN-or-Diffusion
- Explainability: Grad-CAM heatmap + per-frame timeline
- Web app: upload, verdict, confidence, heatmap, history, PDF report

## Structure
- backend/  FastAPI server + inference engine
- ml/       datasets, model code, training + evaluation
- weights/  trained .pth files (not in git)
- docs/     report, diagrams
- old/      previous version, kept for reference

## Setup
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
python setup_check.py
