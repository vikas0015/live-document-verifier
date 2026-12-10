# VeriGate — AI-assisted identity document forensics

Rebuilt from `parthsoni10/SIH` (Sentinel V3.3). FastAPI + PyTorch/OpenCV/RapidOCR backend, new React + Vite frontend
(warm-black / ember design system, no Tailwind).

## Run
```bash
# backend (Python 3.10+)
cd backend
python -m venv .venv && source .venv/bin/activate      # Windows: .venv\Scripts\activate
pip install -r requirements.txt rapidocr-onnxruntime pyzbar
uvicorn app.main:app --reload --port 8000

# frontend
cd frontend && npm install && npm run dev               # http://localhost:3000 (proxies /api to :8000)
```

## AI model weights (required for the AI-generation detector)
`backend/app/models/convnext_base_ai_detector_v1.pth` must be the real ~350 MB file. In your original repo run
`git lfs install && git lfs pull`, then copy it here. Until then the detector reports **offline** and VeriGate
will never issue a GENUINE verdict (fail-closed guard in `routers/documents.py`).

## What's new
- New UI: scan workspace (drag & drop, back side, live camera, sample files), animated scan overlay, verdict report with
  risk gauge / signal bars / reason codes / model transparency, print-to-PDF report, filterable audit trail.
- Fix: OCR field values are unwrapped in `field_resolver.py` (every document used to be sent to manual review).
- Guard: GENUINE is withheld while the AI detector is offline.
See `FINDINGS.md` for verification results and known gaps.
