# CardioLens — ECG Patient AI Assistant Frontend

A React + Vite frontend for the existing FastAPI ECG Patient AI Assistant backend. This project contains frontend code only; it does not create or modify the backend, database, ECG model, FAISS index, or Gemini agent.

## Requirements
- Node.js 18+ and npm
- Existing FastAPI backend running separately

## Setup
1. Open a terminal in this `frontend` folder.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Check `.env` and set `VITE_API_BASE_URL` to your FastAPI base URL (default `http://127.0.0.1:8000`).
4. Start the frontend:
   ```bash
   npm run dev
   ```
5. Open the local URL printed by Vite (normally `http://localhost:5173`).

Run the backend separately:
```bash
uvicorn api:app --reload
```

## Backend endpoints used
- `GET /health`
- `GET /patients`
- `GET /patients/{patient_id}/history`
- `POST /ecg/upload` (multipart fields: `patient_id`, `hea_file`, `dat_file`, optional `recording_date`)
- `POST /chat`

## Implemented
- Responsive clinical dashboard and persistent navigation
- Backend health indicator
- Patient directory with ID/name search
- Patient history, ECG predictions, probability visualizations, and clinical notes
- Paired `.hea` + `.dat` ECG upload
- Conversational patient assistant with session ID reuse and fresh-chat action
- Centralized Axios client and user-facing HTTP/network errors
- `.env.example` and this setup guide

## Important integration notes
The assignment specifies endpoint paths and some request fields, but it does not include the exact JSON schemas returned by `/patients`, `/patients/{patient_id}/history`, or `/ecg/upload`. The UI therefore reads common response envelopes and common field names without creating synthetic patient data. If your backend uses different response keys, update the mapping helpers in `src/utils/data.js` to match the actual response schema. In particular, verify:
- Whether `/patients` returns a raw array or an object containing `patients` / `data`
- The exact patient demographic keys
- The exact history keys for ECG records and clinical notes
- The exact prediction object structure and probability scale (0–1 or 0–100)
- The exact upload response nesting

The chat request follows the supplied contract: first message sends `patient_id` + `question`; follow-ups send `session_id` + `question`. Session state is held in React context for the current browser session and is not written to localStorage.

## CORS
The FastAPI backend must allow the frontend origin, normally `http://localhost:5173`. Configure CORS in the existing backend if it is not already enabled. This package intentionally does not modify backend files.

## Clinical safety
All classification outputs are labeled as AI model predictions, not confirmed diagnoses. Missing values display as unavailable; the frontend does not fabricate patient records, notes, probabilities, or clinical answers.

## Validation status
The frontend source and Vite project structure are prepared. Live integration testing, upload testing with real `.hea` / `.dat` files, and visual screenshots require the existing backend and representative records, which were not included with the assignment prompt.


## Confirmed response fields from the supplied backend source
- `GET /patients` returns `{ "patients": [...] }`; each patient includes `patient_id`, `name`, `age`, `sex`, and `created_at`.
- `GET /patients/{patient_id}/history` returns `patient`, `ecg_records`, and `clinical_notes`.
- ECG history records include `ecg_id`, `recording_date`, `superclass_predictions`, and `subclass_predictions`.
- Clinical notes include `note_id`, `note_date`, `note_type`, and `note_text`.
- `POST /ecg/upload` returns `patient_id`, `ecg_id`, `recording_date`, `model_input_shape`, `superclass_predictions`, and `subclass_predictions`.
- `POST /chat` uses `patient_id` + `question` for a new conversation and `session_id` + `question` for follow-ups.

The database file was not supplied, so actual patient records and live endpoint responses could not be verified. This frontend does not require a copy of the SQLite database: the browser reads records through the running FastAPI endpoints.
