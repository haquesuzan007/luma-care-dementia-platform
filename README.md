LUMA CARE (A Beautiful Mind 2.0)

Multilingual Cognitive Engagement & Caregiver-Doctor Coordination Platform for Dementia Care
"Bridging the 10-minute neurology OPD blind spot with dignity-first home engagement and regional Indian Voice AI."

Overview & Clinical Rationale

Neurologists typically see a dementia patient for just 10 minutes every 3 months, yet must make critical care and medication decisions based on fragmented family recollections of what happened at home. Meanwhile, existing digital health applications fail older adults with memory decline by requiring passwords, relying exclusively on English, and penalizing mistakes with stressful error buzzers.
Informed by 2.5 years of clinical documentation experience alongside a US dementia specialist, LUMA CARE solves this through a caregiver-mediated, patient-simple ecosystem connecting Older Adults, Family Caregivers, and Neurologists.

Core Innovations

• Zero-Memory Patient Access: Eliminates passwords and PINs via single-tap photo profile cards, caregiver-launched Kiosk Mode, and a lifelong printed patient QR badge.
• Hyper-Local Indian Voice AI (Sarvam AI): Speaks and listens warmly across English, Hindi, Bengali, Tamil, and Kannada using neural Text-to-Speech (Bulbul v3) with server-side .wav audio caching, Speech-to-Text (Saarika), and "Talk with Luma" (Sarvam-105B)—an empathetic AI companion guided by dementia validation-therapy principles.
• Zero-Fail Cognitive Activities:
	• "No-Wrong-Notes" Pentatonic Soundboard: Browser-based Web Audio API pads tuned to a 5-note pentatonic scale where no combination ever clashes.
	• Call & Echo Musical Turn-Taking: Calm visual-auditory pattern play with zero fail states.
	• Adaptive Real-Flower Matching: Uses familiar Indian flower photography with gentle 12-second visual glow cues instead of failure alerts, followed by an honest post-session mood check-in.
• Explainable Caregiver Insights & ABDM Interoperability: Passively tracks comfort duration, time-of-day affinity, and post-session mood lift to surface "What Works Best" insights—and enables instant read-only sharing with consulting doctors via a 2-Hour Temporary OPD Pass, ABDM / ABHA-ready FHIR wellness exports, or structured CSV reports.
• Strict Non-Diagnostic Guardrails: Never scores cognitive decline from gameplay; operates exclusively as a wellness, engagement, and care-coordination aid aligned with India's DPDP data privacy standards.

System Architecture

Show Code
Download diagram SVG

Tech Stack

• Frontend: React, TypeScript, Tailwind CSS, Recharts, Lucide Icons, Web Audio API
• Backend: Python 3.11+, FastAPI, Uvicorn, Pydantic
• AI & Speech: Sarvam AI (bulbul:v3, saarika:v2.5, sarvam-105b-conversations)
• Database & Standards: PostgreSQL-ready relational schema, HL7 FHIR wellness payload modeling, ABDM / ABHA consent workflow

Local Setup & Installation


1. Backend Setup (backend/)

bash
cd backend
pip install fastapi uvicorn sarvamai python-dotenv python-multipart
Use code with caution.
Create a .env file inside backend/ and add your Sarvam AI subscription key:
env
SARVAM_API_KEY=your_sarvam_api_key_here
Use code with caution.
Start the FastAPI server on port 8000:
bash
python -m uvicorn main:app --reload --port 8000
Use code with caution.

2. Frontend Setup (frontend/)

Open a second terminal:
bash
cd frontend
npm install --legacy-peer-deps
npm install react-is --legacy-peer-deps
npm run dev
Use code with caution.
Open http://localhost:3000 in Chrome or Edge.

Disclaimer

LUMA CARE is a non-diagnostic cognitive engagement, caregiver support, and longitudinal wellness tracking prototype. It is not intended to diagnose, treat, cure, or prevent any medical or neurological condition.

Author

Suzan Haque — B.Pharm | Healthcare AI & Data Science
Built from clinical documentation insights into dementia care workflows.
