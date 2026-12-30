import React, { useEffect, useRef, useState } from 'react';
import { Loader2, MessageCircleHeart, Mic, MicOff, Send, Volume2 } from 'lucide-react';
import { LanguageCode, ParticipantProfile } from '../types';
import { TRANSLATIONS } from '../data/translations';
import { requestCompanionReply } from '../utils/api';
import { LANGUAGE_TO_SARVAM_CODE, speakText, useVoiceState } from '../utils/voice';

const FASTAPI_BASE_URL = 'http://127.0.0.1:8000';
const FASTAPI_LISTEN_ENDPOINTS = [
  `${FASTAPI_BASE_URL}/api/listen`,
  `${FASTAPI_BASE_URL}/api/transcribe`,
  `${FASTAPI_BASE_URL}/api/stt`,
];
const FASTAPI_CHAT_ENDPOINT = `${FASTAPI_BASE_URL}/api/chat`;

interface TalkWithLumaCardProps {
  profile: ParticipantProfile;
  language: LanguageCode;
  voiceRate: 'calm' | 'normal';
}

interface ChatTurn {
  id: string;
  speaker: 'patient' | 'luma';
  text: string;
}

function getSupportedRecorderMimeType(): string | undefined {
  if (typeof MediaRecorder === 'undefined' || typeof MediaRecorder.isTypeSupported !== 'function') {
    return undefined;
  }
  const candidates = [
    'audio/webm;codecs=opus',
    'audio/webm',
    'audio/mp4',
    'audio/ogg;codecs=opus',
    'audio/ogg',
  ];
  return candidates.find((type) => MediaRecorder.isTypeSupported(type));
}

export const TalkWithLumaCard: React.FC<TalkWithLumaCardProps> = ({
  profile,
  language,
  voiceRate,
}) => {
  const t = TRANSLATIONS[language];
  const voiceState = useVoiceState();
  const isLumaVoiceLoading =
    voiceState.status === 'loading' && voiceState.activeSourceId === 'luma-companion';

  const [turns, setTurns] = useState<ChatTurn[]>([]);
  const [textInput, setTextInput] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [isThinking, setIsThinking] = useState(false);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const stopActiveStream = () => {
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((track) => {
        try {
          track.stop();
        } catch {
          // Ignore track cleanup errors
        }
      });
      mediaStreamRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      try {
        if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
          mediaRecorderRef.current.onstop = null;
          mediaRecorderRef.current.stop();
        }
      } catch {
        // Ignore recorder cleanup errors
      }
      mediaRecorderRef.current = null;
      stopActiveStream();
    };
  }, []);

  const sendMessageToLuma = async (rawMessage: string) => {
    const clean = rawMessage.trim();
    if (!clean || isThinking) return;

    const userTurn: ChatTurn = {
      id: `user-${Date.now()}`,
      speaker: 'patient',
      text: clean,
    };
    setTurns((prev) => [...prev.slice(-3), userTurn]);
    setTextInput('');
    setIsThinking(true);

    const mappedCode = LANGUAGE_TO_SARVAM_CODE[language] ?? 'en-IN';
    let replyText = '';

    try {
      const chatRes = await fetch(FASTAPI_CHAT_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: clean,
          text: clean,
          language_code: mappedCode,
          language,
          profile_id: profile.id,
          patient_name: profile.displayName,
        }),
      });
      if (chatRes.ok) {
        const chatData = (await chatRes.json()) as {
          reply?: string;
          response?: string;
          message?: string;
          text?: string;
        };
        replyText = (
          chatData.reply ||
          chatData.response ||
          chatData.message ||
          chatData.text ||
          ''
        ).trim();
      }
    } catch {
      // Local FastAPI chat unreachable — fall back seamlessly to built-in companion route
    }

    if (!replyText) {
      try {
        const res = await requestCompanionReply({
          profileId: profile.id,
          message: clean,
          language,
        });
        replyText = res.reply;
      } catch {
        replyText = `${t.greetingPrefix}, ${profile.displayName} ${profile.preferredHonorific}. ${t.gentleSubtitle}`;
      }
    }

    setIsThinking(false);

    const lumaTurn: ChatTurn = {
      id: `luma-${Date.now()}`,
      speaker: 'luma',
      text: replyText,
    };
    setTurns((prev) => [...prev.slice(-3), lumaTurn]);
    speakText(replyText, language, voiceRate, undefined, 'luma-companion');
  };

  const transcribeAndSendAudio = async (audioBlob: Blob) => {
    if (!audioBlob || audioBlob.size === 0) return;

    const mappedCode = LANGUAGE_TO_SARVAM_CODE[language] ?? 'en-IN';
    const mime = audioBlob.type || 'audio/webm';
    const ext = mime.includes('mp4') ? 'mp4' : mime.includes('ogg') ? 'ogg' : 'webm';
    const filename = `luma-voice.${ext}`;

    setIsTranscribing(true);
    let transcript = '';

    try {
      for (const endpoint of FASTAPI_LISTEN_ENDPOINTS) {
        const formData = new FormData();
        formData.append('audio', audioBlob, filename);
        formData.append('file', audioBlob, filename);
        formData.append('language_code', mappedCode);

        try {
          const res = await fetch(endpoint, {
            method: 'POST',
            body: formData,
          });
          if (res.status === 404 || res.status === 405) {
            continue;
          }
          if (res.ok) {
            const data = (await res.json()) as {
              transcript?: string;
              text?: string;
            };
            transcript = (data.transcript || data.text || '').trim();
          }
          break;
        } catch {
          break;
        }
      }
    } finally {
      setIsTranscribing(false);
    }

    if (transcript) {
      await sendMessageToLuma(transcript);
    }
  };

  const handleToggleMic = async () => {
    if (isRecording) {
      setIsRecording(false);
      try {
        if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
          mediaRecorderRef.current.stop();
        } else {
          stopActiveStream();
        }
      } catch {
        stopActiveStream();
      }
      return;
    }

    if (isTranscribing || isThinking) return;

    try {
      if (!navigator.mediaDevices || typeof navigator.mediaDevices.getUserMedia !== 'function') {
        inputRef.current?.focus();
        return;
      }

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;
      audioChunksRef.current = [];

      const mimeType = getSupportedRecorderMimeType();
      const recorder = mimeType
        ? new MediaRecorder(stream, { mimeType })
        : new MediaRecorder(stream);

      recorder.ondataavailable = (event: BlobEvent) => {
        if (event.data && event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      recorder.onstop = () => {
        const chunks = audioChunksRef.current;
        audioChunksRef.current = [];
        mediaRecorderRef.current = null;
        stopActiveStream();

        const blobType = recorder.mimeType || mimeType || 'audio/webm';
        const recordedBlob = new Blob(chunks, { type: blobType });
        void transcribeAndSendAudio(recordedBlob);
      };

      recorder.onerror = () => {
        setIsRecording(false);
        mediaRecorderRef.current = null;
        stopActiveStream();
      };

      mediaRecorderRef.current = recorder;
      setIsRecording(true);
      recorder.start();
    } catch {
      setIsRecording(false);
      mediaRecorderRef.current = null;
      stopActiveStream();
      inputRef.current?.focus();
    }
  };

  const latestLumaTurn = [...turns].reverse().find((item) => item.speaker === 'luma');

  return (
    <section className="bg-white border-2 border-teal-700/25 rounded-2xl p-6 sm:p-8 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div className="flex items-start gap-4 max-w-2xl">
          <div className="w-14 h-14 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center shrink-0">
            <MessageCircleHeart className="w-7 h-7 text-teal-700" />
          </div>
          <div className="space-y-1">
            <h2 className="text-2xl sm:text-3xl font-display font-bold text-stone-900">
              {t.companionUi.title}
            </h2>
            <p className="text-base sm:text-lg text-stone-700 leading-relaxed">
              {t.companionUi.subtitle}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => void handleToggleMic()}
          disabled={isTranscribing}
          className={`inline-flex items-center justify-center gap-2.5 px-6 py-4 rounded-xl text-lg font-semibold transition-all cursor-pointer min-h-[56px] shrink-0 disabled:opacity-75 ${
            isRecording
              ? 'bg-amber-600 text-white animate-pulse ring-4 ring-amber-200'
              : 'bg-teal-700 hover:bg-teal-800 text-white'
          }`}
        >
          {isTranscribing ? (
            <>
              <Loader2 className="w-5 h-5 shrink-0 animate-spin" />
              <span>{t.companionUi.listeningNow}</span>
            </>
          ) : isRecording ? (
            <>
              <MicOff className="w-5 h-5 shrink-0" />
              <span>{t.companionUi.listeningNow}</span>
            </>
          ) : (
            <>
              <Mic className="w-5 h-5 shrink-0" />
              <span>{t.companionUi.tapToTalk}</span>
            </>
          )}
        </button>
      </div>

      {/* Friendly quick-tap conversation starters (text fallback) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {t.companionUi.quickPrompts.map((prompt) => (
          <button
            key={prompt}
            type="button"
            disabled={isThinking}
            onClick={() => void sendMessageToLuma(prompt)}
            className="text-left px-4 py-3.5 rounded-xl border border-stone-200 bg-[#FAF7F2] hover:bg-amber-50/70 hover:border-amber-300 text-stone-900 text-base font-medium transition-colors cursor-pointer min-h-[54px] disabled:opacity-60"
          >
            {prompt}
          </button>
        ))}
      </div>

      {/* Simple text input fallback */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void sendMessageToLuma(textInput);
        }}
        className="flex flex-col sm:flex-row gap-3"
      >
        <input
          ref={inputRef}
          type="text"
          value={textInput}
          onChange={(e) => setTextInput(e.target.value)}
          placeholder={t.companionUi.typePlaceholder}
          className="flex-1 rounded-xl border border-stone-300 bg-white px-4 py-3 text-lg text-stone-900 focus:border-teal-700 min-h-[52px]"
        />
        <button
          type="submit"
          disabled={!textInput.trim() || isThinking}
          className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-[#F4EFE6] hover:bg-amber-100/70 border border-stone-300 text-stone-900 text-lg font-semibold rounded-xl cursor-pointer min-h-[52px] disabled:opacity-50"
        >
          <Send className="w-5 h-5 text-teal-800" />
          <span>{t.companionUi.sendButton}</span>
        </button>
      </form>

      {/* Warm conversation display */}
      {(turns.length > 0 || isThinking) && (
        <div className="space-y-3 border-t border-stone-200/70 pt-5">
          {turns.map((turn) => (
            <div
              key={turn.id}
              className={`rounded-xl px-5 py-4 flex items-start justify-between gap-4 ${
                turn.speaker === 'luma'
                  ? 'bg-teal-50/70 border border-teal-200 text-stone-900'
                  : 'bg-[#FAF7F2] border border-stone-200 text-stone-800'
              }`}
            >
              <div className="space-y-1">
                <p className="text-xs font-semibold uppercase tracking-wide text-teal-800">
                  {turn.speaker === 'luma' ? t.companionUi.lumaLabel : t.companionUi.youLabel}
                </p>
                <p className="text-lg sm:text-xl leading-relaxed">{turn.text}</p>
              </div>
              {turn.speaker === 'luma' && (
                <button
                  type="button"
                  onClick={() =>
                    speakText(turn.text, language, voiceRate, undefined, 'luma-companion')
                  }
                  aria-label={t.listenPrompt}
                  className={`p-3 rounded-xl bg-white border border-teal-200 text-amber-700 hover:bg-amber-50 shrink-0 cursor-pointer min-h-[46px] min-w-[46px] flex items-center justify-center ${
                    isLumaVoiceLoading && latestLumaTurn?.id === turn.id
                      ? 'animate-pulse ring-2 ring-amber-400/70'
                      : ''
                  }`}
                >
                  <Volume2
                    className={`w-5 h-5 ${
                      isLumaVoiceLoading && latestLumaTurn?.id === turn.id ? 'animate-pulse' : ''
                    }`}
                  />
                </button>
              )}
            </div>
          ))}
          {isThinking && (
            <div className="rounded-xl px-5 py-3.5 bg-teal-50/50 border border-teal-200/70 text-base text-teal-900 animate-pulse">
              {t.companionUi.lumaLabel}...
            </div>
          )}
        </div>
      )}
    </section>
  );
};
