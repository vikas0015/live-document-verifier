# VeriGate — pipeline verification report (rebuilt from parthsoni10/SIH)

Tested by running real sample images through the live `/api/documents/verify` endpoint
(RapidOCR engine, CPU, no mocks). Existing pytest suite: 106 passed.

## What works
- OCR + field extraction: name, DOB and passport number read correctly (conf 0.87-0.91).
- API, database audit log, quality scoring, decision engine all run end to end.

## Bug fixed (backend/app/modules/field_resolver.py)
OCR returns fields as {"value":..., "confidence":...}; resolve_structure() did str(v) on the dict,
so the passport number failed its pattern check and EVERY document returned
MANUAL_REVIEW / REQUIRED_FIELD_MISSING_DOCUMENT_NUMBER. Now unwrapped.

## NOT working / not verified
1. AI-generated-image detector: backend/app/models/convnext_base_ai_detector_v1.pth is a Git LFS
   pointer (134 bytes, real file 350 MB). Weights were not available, so the ConvNeXt model was NOT tested.
   Fix: in your original repo run `git lfs install && git lfs pull`, then copy the .pth into
   backend/app/models/. metadata says calibrated=false.
2. Tamper detection misses an obvious edit: tampered_passport_01.jpg (random-noise block pasted over
   the photo) scores tamper=0.39 (same as the genuine file) and is returned GENUINE.
   noise_inconsistency / splicing / copy_move = 0.0, ELA = 0.04. Pixel forensics are being discounted
   by the "scanner/app preprocessing" rule (PIXEL_FORENSICS_LIMITED_SCANNER_APP_PREPROCESSING).
3. The decision says AUTHENTICITY_CONFIRMED_BY_MULTI_FAMILY_CONSENSUS while the AI family is UNAVAILABLE,
   and flags ANCHOR_MISSING_MRZ_ZONE although the MRZ is visible. Do not rely on GENUINE verdicts
   for real screening until these are fixed and the model is calibrated on real data.

## Added during rebuild
- Fail-closed guard: GENUINE -> MANUAL_REVIEW (reason AI_DETECTOR_OFFLINE_GENUINE_WITHHELD) while the AI detector is not loaded.
  With it, all 4 benchmark images return MANUAL_REVIEW instead of letting the edited passport through.
- Verified end to end (real backend, frontend proxy, rendered result page with live JSON). 106 backend tests pass.
- Not verified: visual appearance in a real browser (no browser available in the build sandbox) and the ConvNeXt model.
