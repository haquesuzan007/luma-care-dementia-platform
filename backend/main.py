import os
import base64
import hashlib
import traceback
from pathlib import Path
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from pydantic import BaseModel
from dotenv import load_dotenv
from sarvamai import SarvamAI

load_dotenv()

app = FastAPI(title="LUMA CARE Voice & Care Backend")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

SARVAM_API_KEY = os.getenv("SARVAM_API_KEY", "").strip()
CACHE_DIR = Path("audio_cache")
CACHE_DIR.mkdir(exist_ok=True)

class SpeakRequest(BaseModel):
    text: str
    language_code: str  # "kn-IN", "ta-IN", "bn-IN", "hi-IN", "en-IN"

@app.get("/")
def home():
    return {"status": "LUMA CARE Backend is running!", "docs": "/docs"}

@app.post("/api/speak")
def speak_text(req: SpeakRequest):
    if not SARVAM_API_KEY or "paste_your" in SARVAM_API_KEY:
        raise HTTPException(status_code=500, detail="SARVAM_API_KEY missing in .env file")

    # 1. Check local audio cache first
    cache_key = hashlib.md5(f"{req.language_code}:{req.text}".encode("utf-8")).hexdigest()
    cached_file = CACHE_DIR / f"{cache_key}.wav"

    if cached_file.exists():
        return FileResponse(cached_file, media_type="audio/wav")

    # 2. Call Sarvam AI via official SDK
    try:
        client = SarvamAI(api_subscription_key=SARVAM_API_KEY)
        response = client.text_to_speech.convert(
            text=req.text,
            language_code=req.language_code,
            model="bulbul:v3",
            speaker="priya",
            pace=0.85,
            speech_sample_rate=22050,
        )


        audio_b64 = response.audios[0]
        audio_bytes = base64.b64decode(audio_b64)
        cached_file.write_bytes(audio_bytes)

        return FileResponse(cached_file, media_type="audio/wav")

    except Exception as e:
        traceback.print_exc()  # Prints the exact error in your VS Code terminal
        raise HTTPException(status_code=500, detail=str(e))
@app.get("/api/test-voice")
def test_voice(text: str = "ನಮಸ್ಕಾರ, ಇಂದು ನಾವು ಸಂಗೀತ ಕೇಳೋಣ.", lang: str = "kn-IN"):
    cache_key = hashlib.md5(f"{lang}:{text}".encode("utf-8")).hexdigest()
    cached_file = CACHE_DIR / f"{cache_key}.wav"
    if cached_file.exists():
        return FileResponse(cached_file, media_type="audio/wav")
    return {"error": "Run POST /api/speak first to generate this phrase"}
class CompanionRequest(BaseModel):
    user_message: str
    language_code: str = "en-IN"
    patient_name: str = "Friend"

from datetime import datetime
from fastapi import UploadFile, File, Form

RECORDINGS_DIR = Path("patient_recordings")
RECORDINGS_DIR.mkdir(exist_ok=True)

@app.post("/api/listen")
async def transcribe_voice(
    audio: UploadFile = File(...),
    language_code: str = Form("kn-IN")
):
    if not SARVAM_API_KEY:
        raise HTTPException(status_code=500, detail="SARVAM_API_KEY missing")

    try:
        audio_bytes = await audio.read()

        # Save patient voice clip locally
        timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
        saved_audio_path = RECORDINGS_DIR / f"voice_{timestamp}.webm"
        saved_audio_path.write_bytes(audio_bytes)

        # Strip ";codecs=opus" so Sarvam sees clean "audio/webm"
        clean_mime = (audio.content_type or "audio/webm").split(";")[0].strip()
        if clean_mime not in ["audio/webm", "audio/wav", "audio/mp3", "audio/ogg", "audio/mp4"]:
            clean_mime = "audio/webm"

        client = SarvamAI(api_subscription_key=SARVAM_API_KEY)
        response = client.speech_to_text.transcribe(
            file=("recording.webm", audio_bytes, clean_mime),
            model="saarika:v2.5",
            language_code=language_code,
        )

        transcript = getattr(response, "transcript", "") or ""
        print(f"TRANSCRIBED ({language_code}):", transcript)
        return {"transcript": transcript, "text": transcript, "saved_file": str(saved_audio_path)}

    except Exception as e:
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))


class ChatRequest(BaseModel):
    message: str = ""
    user_message: str = ""
    language_code: str = "en-IN"
    patient_name: str = "Friend"

from fastapi import Request

@app.post("/api/chat")
@app.post("/api/companion")
async def talk_to_luma(request: Request):
    body = await request.json()
    print("DEBUG /api/chat incoming JSON:", body)

    # Extract user message regardless of what key name the frontend used
    user_text = (
        body.get("message")
        or body.get("user_message")
        or body.get("text")
        or body.get("prompt")
        or ""
    ).strip()

    # If frontend sent a chat history array (messages=[...]), grab the last user message
    if not user_text and isinstance(body.get("messages"), list) and body["messages"]:
        user_text = str(body["messages"][-1].get("content", "")).strip()

    lang_code = body.get("language_code") or body.get("language") or "en-IN"
    patient_name = body.get("patient_name") or "Friend"

    lang_names = {
        "en-IN": "simple, warm English",
        "hi-IN": "warm, respectful Hindi (Devanagari script)",
        "kn-IN": "warm, respectful Kannada (Kannada script)",
        "ta-IN": "warm, respectful Tamil (Tamil script)",
        "bn-IN": "warm, respectful Bengali (Bengali script)"
    }
    target_lang = lang_names.get(lang_code, "simple, warm English")

    system_prompt = (
        f"You are Luma, a gentle, loving companion for an older adult named {patient_name} "
        "experiencing memory difficulties. Respond directly and warmly to what they just said. "
        "Always be calm and reassuring, never correct or quiz them, and keep your reply to 2 short sentences max. "
        f"Reply ONLY in {target_lang}."
    )

    try:
        client = SarvamAI(api_subscription_key=SARVAM_API_KEY)
        chat_res = client.chat.completions(
            model="sarvam-105b-conversations",
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_text or "Hello Luma, how are you?"}
            ],
            temperature=0.6,
            max_tokens=120
        )
        reply_text = chat_res.choices[0].message.content.strip()
        print("DEBUG /api/chat Sarvam reply:", reply_text)
        return {"reply": reply_text, "response": reply_text, "language_code": lang_code}

    except Exception as e:
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"Sarvam Chat Error: {str(e)}")
