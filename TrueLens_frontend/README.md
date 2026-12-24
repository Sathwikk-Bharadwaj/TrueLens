# TrueLens — Digital Media Forensics Frontend

Production-quality frontend for **TrueLens: AI-Powered Deepfake Detection and Source Attribution System**.

## Design Identity
- **Jet Black**: `#0A0A0A`
- **Cerulean Blue**: `#007BA7` (light tint `#5CC8FF` for small typography)
- **Neon Rose**: `#FF2D95`
- **Typography**: Manrope for UI/body, Michroma for display titles.

## Architecture & Workflows
1. **Home (`/`)**: Hero with two-line glowing title, decorative duotone profile graphic, "how it works" pipeline, and research disclaimer.
2. **Analyze (`/analyze`)**: Drag-and-drop / file browser for PNG, JPG, WEBP (max 20 MB), analysis stage progression, error handling, and the signature forensic result view.
3. **Forensic Result View**:
   - Verdict badges (`AUTHENTIC`, `INCONCLUSIVE`, `DEEPFAKE`)
   - Threat level assessment (`LOW`, `UNKNOWN`, `MEDIUM`, `HIGH`)
   - Model confidence gauge and fake probability
   - Face detection status warning
   - Grad-CAM activation heatmap comparison toggle
   - Inspection parameters (model version, preprocessing, device, inference latency)
   - Limitations list and report export (JSON export & printable report stylesheet)
4. **Investigation History (`/history`)**:
   - Live audit log fetched from `GET /api/history`
   - Empty state when no server records exist
   - Full result cache in `localStorage` for immediate recall with heatmaps
5. **About & Diagnostics (`/about`)**:
   - Diagnostics connecting directly to `GET /api/health`
   - Academic training set breakdown (FFHQ, CelebA-HQ vs StyleGAN1/2/3, Stable Diffusion, ProjectedGAN)
   - Roadmap for temporal video analysis and source attribution

## Running the Application

### 1. Start the Backend API
From the `TrueLens/` directory:
```bash
cd TrueLens
.\venv\Scripts\activate
uvicorn backend.app.main:app --reload --port 8000
```

### 2. Start the Frontend
From the `TrueLens_frontend/` directory:
```bash
cd TrueLens_frontend
npm install
npm run dev
```
Open [http://localhost:5173](http://localhost:5173).
