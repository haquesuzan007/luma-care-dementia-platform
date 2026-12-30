import { useEffect, useState } from 'react';
import { LanguageCode } from '../types';
import { SUPPORTED_LANGUAGES } from '../data/translations';

export const SARVAM_TTS_ENDPOINT = 'http://127.0.0.1:8000/api/speak';

export const LANGUAGE_TO_SARVAM_CODE: Record<LanguageCode, string> = {
  en: 'en-IN',
  hi: 'hi-IN',
  bn: 'bn-IN',
  ta: 'ta-IN',
  kn: 'kn-IN',
};

export type TtsEngineMode = 'browser' | 'neural';
export type NeuralTtsProvider = 'sarvam_ai' | 'bhashini' | 'google_cloud_tts';
export type TtsPlaybackStatus = 'idle' | 'loading' | 'playing';

export interface TtsStateSnapshot {
  status: TtsPlaybackStatus;
  activeSourceId: string | null;
}

export interface NeuralTtsSettings {
  mode: TtsEngineMode;
  provider: NeuralTtsProvider;
  endpointUrl: string;
}

export interface NeuralTtsRequest {
  text: string;
  formattedText: string;
  language: LanguageCode;
  locale: string;
  provider: NeuralTtsProvider;
  speakingRate: number;
}

export type NeuralTtsAudioResolver = (
  request: NeuralTtsRequest
) => Promise<string | Blob | null>;

export interface RegionalVoiceStatus {
  locale: string;
  languageName: string;
  speechSupported: boolean;
  voicesLoaded: boolean;
  hasRegionalVoice: boolean;
  matchedVoiceName: string | null;
  isNaturalVoice: boolean;
  neuralModeActive: boolean;
  neuralProvider: NeuralTtsProvider;
  missingVoicePackLabel: string | null;
}

const NEURAL_TTS_STORAGE_KEY = 'luma_care_neural_tts_v1';

export const NEURAL_PROVIDER_LABELS: Record<NeuralTtsProvider, string> = {
  sarvam_ai: 'Sarvam AI (Bulbul Indian Neural)',
  bhashini: 'Bhashini ULCA TTS',
  google_cloud_tts: 'Google Cloud Neural2 / Chirp',
};

const DEFAULT_NEURAL_SETTINGS: NeuralTtsSettings = {
  mode: 'neural',
  provider: 'sarvam_ai',
  endpointUrl: SARVAM_TTS_ENDPOINT,
};

let customNeuralResolver: NeuralTtsAudioResolver | null = null;
let activeAudio: HTMLAudioElement | null = null;
let activeObjectUrl: string | null = null;
let activeAbortController: AbortController | null = null;
let playbackEpoch = 0;

let ttsState: TtsStateSnapshot = {
  status: 'idle',
  activeSourceId: null,
};
const ttsListeners = new Set<(snapshot: TtsStateSnapshot) => void>();

function setTtsState(next: TtsStateSnapshot): void {
  ttsState = next;
  ttsListeners.forEach((listener) => listener(ttsState));
}

export function getTtsState(): TtsStateSnapshot {
  return ttsState;
}

export function subscribeTtsState(listener: (snapshot: TtsStateSnapshot) => void): () => void {
  ttsListeners.add(listener);
  return () => {
    ttsListeners.delete(listener);
  };
}

export function useVoiceState(): TtsStateSnapshot {
  const [snapshot, setSnapshot] = useState<TtsStateSnapshot>(() => getTtsState());

  useEffect(() => {
    setSnapshot(getTtsState());
    return subscribeTtsState((next) => setSnapshot(next));
  }, []);

  return snapshot;
}

export function isSpeechSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export function getNeuralTtsSettings(): NeuralTtsSettings {
  if (typeof window === 'undefined') return DEFAULT_NEURAL_SETTINGS;
  try {
    const raw = window.localStorage.getItem(NEURAL_TTS_STORAGE_KEY);
    if (!raw) return DEFAULT_NEURAL_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<NeuralTtsSettings>;
    return {
      mode: parsed.mode === 'browser' ? 'browser' : 'neural',
      provider:
        parsed.provider === 'bhashini' || parsed.provider === 'google_cloud_tts'
          ? parsed.provider
          : 'sarvam_ai',
      endpointUrl:
        typeof parsed.endpointUrl === 'string' && parsed.endpointUrl.trim()
          ? parsed.endpointUrl
          : SARVAM_TTS_ENDPOINT,
    };
  } catch {
    return DEFAULT_NEURAL_SETTINGS;
  }
}

export function saveNeuralTtsSettings(next: NeuralTtsSettings): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(NEURAL_TTS_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage errors
  }
}

export function registerNeuralTtsResolver(resolver: NeuralTtsAudioResolver | null): void {
  customNeuralResolver = resolver;
}

export function getLocaleForLanguage(language: LanguageCode): string {
  return LANGUAGE_TO_SARVAM_CODE[language] ?? 'en-IN';
}

export function formatTextWithNaturalPauses(text: string): string {
  return text
    .replace(/\r?\n+/g, ', ')
    .replace(/\s*·\s*/g, ', ')
    .replace(/।\s*/g, '।, ')
    .replace(/:\s+/g, ', ')
    .replace(/\.\s+/g, '.  ')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

const NATURAL_VOICE_HINTS = ['natural', 'neural', 'online', 'wavenet', 'chirp', 'studio'];
const VENDOR_VOICE_HINTS = ['google', 'microsoft'];
const INDIAN_VOICE_NAME_HINTS: Record<LanguageCode, string[]> = {
  en: ['india', 'indian', 'en-in', 'neerja', 'prabhat', 'rishi', 'veena', 'heera', 'ravi'],
  hi: ['hindi', 'hi-in', 'india', 'swara', 'madhur', 'lekha', 'kalpana', 'hemant'],
  bn: ['bengali', 'bangla', 'bn-in', 'india', 'tanishaa', 'bashkar'],
  ta: ['tamil', 'ta-in', 'india', 'pallavi', 'valluvar'],
  kn: ['kannada', 'kn-in', 'india', 'sapna', 'gagan'],
};

function scoreIndianVoice(voice: SpeechSynthesisVoice, language: LanguageCode): number {
  const targetLocale = getLocaleForLanguage(language).toLowerCase();
  const normalizedLang = voice.lang.replace('_', '-').toLowerCase();
  const lowerName = voice.name.toLowerCase();
  const prefix = language.toLowerCase();

  const matchesExactIndianLocale = normalizedLang === targetLocale;
  const matchesLanguagePrefix =
    normalizedLang === prefix || normalizedLang.startsWith(`${prefix}-`);
  const nameHints = INDIAN_VOICE_NAME_HINTS[language] ?? [];
  const matchesNameHint = nameHints.some((hint) => lowerName.includes(hint));

  if (!matchesExactIndianLocale && !matchesLanguagePrefix && !matchesNameHint) {
    return -1;
  }

  let score = 0;
  if (matchesExactIndianLocale) score += 120;
  else if (matchesLanguagePrefix) score += 45;
  if (matchesNameHint) score += 25;

  if (NATURAL_VOICE_HINTS.some((hint) => lowerName.includes(hint))) {
    score += 50;
  }
  if (lowerName.includes('google')) {
    score += 42;
  } else if (lowerName.includes('microsoft')) {
    score += 36;
  } else if (VENDOR_VOICE_HINTS.some((hint) => lowerName.includes(hint))) {
    score += 30;
  }

  if (!voice.localService) {
    score += 8;
  }

  return score;
}

export function selectIndianVoice(
  voices: SpeechSynthesisVoice[],
  language: LanguageCode
): { voice: SpeechSynthesisVoice | null; isExactRegional: boolean; isNatural: boolean } {
  if (!voices.length) {
    return { voice: null, isExactRegional: false, isNatural: false };
  }

  const targetLocale = getLocaleForLanguage(language).toLowerCase();
  const prefix = language.toLowerCase();

  let bestVoice: SpeechSynthesisVoice | null = null;
  let bestScore = -1;

  for (const voice of voices) {
    const score = scoreIndianVoice(voice, language);
    if (score > bestScore) {
      bestScore = score;
      bestVoice = voice;
    }
  }

  if (!bestVoice) {
    return { voice: null, isExactRegional: false, isNatural: false };
  }

  const normalizedLang = bestVoice.lang.replace('_', '-').toLowerCase();
  const lowerName = bestVoice.name.toLowerCase();
  const isExactRegional =
    normalizedLang === targetLocale ||
    (language !== 'en' && normalizedLang.startsWith(`${prefix}-`)) ||
    (language === 'en' && normalizedLang === 'en-in');
  const isNatural =
    NATURAL_VOICE_HINTS.some((h) => lowerName.includes(h)) ||
    VENDOR_VOICE_HINTS.some((h) => lowerName.includes(h));

  return { voice: bestVoice, isExactRegional, isNatural };
}

export function getRegionalVoiceStatus(language: LanguageCode): RegionalVoiceStatus {
  const langConfig = SUPPORTED_LANGUAGES.find((l) => l.code === language);
  const locale = getLocaleForLanguage(language);
  const languageName = langConfig?.englishName.replace(/\s*\(.*\)/, '') ?? 'Regional';
  const neuralSettings = getNeuralTtsSettings();
  const speechSupported = isSpeechSupported();

  if (!speechSupported) {
    return {
      locale,
      languageName,
      speechSupported: false,
      voicesLoaded: true,
      hasRegionalVoice: false,
      matchedVoiceName: null,
      isNaturalVoice: false,
      neuralModeActive: neuralSettings.mode === 'neural',
      neuralProvider: neuralSettings.provider,
      missingVoicePackLabel: `${languageName} (${locale}) voice pack unavailable · Neural TTS ready`,
    };
  }

  const voices = window.speechSynthesis.getVoices();
  const voicesLoaded = voices.length > 0;
  const selection = selectIndianVoice(voices, language);
  const hasRegionalVoice = Boolean(selection.voice && selection.isExactRegional);

  let missingVoicePackLabel: string | null = null;
  if (voicesLoaded && !hasRegionalVoice) {
    missingVoicePackLabel = `${languageName} (${locale}) browser voice pack not installed · Neural TTS ready`;
  }

  return {
    locale,
    languageName,
    speechSupported: true,
    voicesLoaded,
    hasRegionalVoice,
    matchedVoiceName: selection.voice?.name ?? null,
    isNaturalVoice: selection.isNatural,
    neuralModeActive: neuralSettings.mode === 'neural',
    neuralProvider: neuralSettings.provider,
    missingVoicePackLabel,
  };
}

export function subscribeVoicesChanged(listener: () => void): () => void {
  if (!isSpeechSupported()) return () => {};
  const synth = window.speechSynthesis;
  const handler = () => listener();
  if (typeof synth.addEventListener === 'function') {
    synth.addEventListener('voiceschanged', handler);
    return () => synth.removeEventListener('voiceschanged', handler);
  }
  const prev = synth.onvoiceschanged;
  synth.onvoiceschanged = handler;
  return () => {
    if (synth.onvoiceschanged === handler) {
      synth.onvoiceschanged = prev ?? null;
    }
  };
}

function cleanupActiveAudio(): void {
  if (activeAudio) {
    activeAudio.onended = null;
    activeAudio.onerror = null;
    activeAudio.pause();
    activeAudio.src = '';
    activeAudio = null;
  }
  if (activeObjectUrl) {
    URL.revokeObjectURL(activeObjectUrl);
    activeObjectUrl = null;
  }
}

export function stopSpeaking(): void {
  playbackEpoch += 1;
  if (activeAbortController) {
    activeAbortController.abort();
    activeAbortController = null;
  }
  cleanupActiveAudio();
  if (isSpeechSupported()) {
    window.speechSynthesis.cancel();
  }
  if (ttsState.status !== 'idle' || ttsState.activeSourceId !== null) {
    setTtsState({ status: 'idle', activeSourceId: null });
  }
}

function speakWithBrowserFallback(
  text: string,
  language: LanguageCode,
  rateMode: 'calm' | 'normal',
  epoch: number,
  sourceId: string | null,
  onEnd?: () => void
): void {
  if (epoch !== playbackEpoch) return;

  if (!isSpeechSupported()) {
    setTtsState({ status: 'idle', activeSourceId: null });
    onEnd?.();
    return;
  }

  window.speechSynthesis.cancel();

  const mappedCode = LANGUAGE_TO_SARVAM_CODE[language] ?? 'en-IN';
  const speakingRate = rateMode === 'calm' ? 0.82 : 0.96;
  const formattedText = formatTextWithNaturalPauses(text);

  const utterance = new SpeechSynthesisUtterance(formattedText);
  utterance.lang = mappedCode;
  utterance.rate = speakingRate;
  utterance.pitch = 1.0;

  const voices = window.speechSynthesis.getVoices();
  const { voice } = selectIndianVoice(voices, language);
  if (voice) {
    utterance.voice = voice;
  }

  const finish = () => {
    if (epoch === playbackEpoch) {
      setTtsState({ status: 'idle', activeSourceId: null });
      onEnd?.();
    }
  };

  utterance.onend = finish;
  utterance.onerror = finish;

  setTtsState({ status: 'playing', activeSourceId: sourceId });
  window.speechSynthesis.speak(utterance);
}

export function speakText(
  text: string,
  language: LanguageCode,
  rateMode: 'calm' | 'normal' = 'calm',
  onEnd?: () => void,
  sourceId?: string
): boolean {
  const translatedText = text.trim();
  if (!translatedText) {
    onEnd?.();
    return false;
  }

  // Stop any currently playing audio or pending request first
  stopSpeaking();

  const myEpoch = playbackEpoch;
  const resolvedSourceId = sourceId ?? null;
  const mappedCode = LANGUAGE_TO_SARVAM_CODE[language] ?? 'en-IN';
  const controller = new AbortController();
  activeAbortController = controller;

  setTtsState({ status: 'loading', activeSourceId: resolvedSourceId });

  void (async () => {
    try {
      let blob: Blob | null = null;

      if (customNeuralResolver) {
        const customResult = await customNeuralResolver({
          text: translatedText,
          formattedText: formatTextWithNaturalPauses(translatedText),
          language,
          locale: mappedCode,
          provider: 'sarvam_ai',
          speakingRate: rateMode === 'calm' ? 0.82 : 0.96,
        });
        if (customResult instanceof Blob) {
          blob = customResult;
        }
      }

      if (!blob) {
        const res = await fetch(SARVAM_TTS_ENDPOINT, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            text: translatedText,
            language_code: mappedCode,
          }),
          signal: controller.signal,
        });

        if (!res.ok) {
          throw new Error(`Sarvam TTS returned status ${res.status}`);
        }

        blob = await res.blob();
      }

      if (myEpoch !== playbackEpoch || controller.signal.aborted) {
        return;
      }

      if (!blob || blob.size === 0) {
        throw new Error('Empty WAV audio response from TTS server');
      }

      // Ensure any prior audio or speech synthesis is stopped cleanly before playing
      cleanupActiveAudio();
      if (isSpeechSupported()) {
        window.speechSynthesis.cancel();
      }

      const url = URL.createObjectURL(blob);
      activeObjectUrl = url;
      const audio = new Audio(url);
      activeAudio = audio;
      activeAbortController = null;

      const handleDone = () => {
        if (myEpoch === playbackEpoch) {
          cleanupActiveAudio();
          setTtsState({ status: 'idle', activeSourceId: null });
          onEnd?.();
        }
      };

      audio.onended = handleDone;
      audio.onerror = handleDone;

      setTtsState({ status: 'playing', activeSourceId: resolvedSourceId });
      await audio.play();
    } catch {
      if (myEpoch !== playbackEpoch || controller.signal.aborted) {
        return;
      }
      activeAbortController = null;
      cleanupActiveAudio();
      // Fall back to window.speechSynthesis only when 127.0.0.1:8000 is unreachable or playback fails
      speakWithBrowserFallback(
        translatedText,
        language,
        rateMode,
        myEpoch,
        resolvedSourceId,
        onEnd
      );
    }
  })();

  return true;
}

export const speak = speakText;
export const readAloud = speakText;

// Gentle Web Audio API chime synthesizer for Music & Rhythm activity (no external audio files required)
let audioCtx: AudioContext | null = null;

export function playGentleTone(frequencyHz: number, durationSec = 0.7): void {
  if (typeof window === 'undefined') return;
  const AudioContextCtor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioContextCtor) return;

  if (!audioCtx) {
    audioCtx = new AudioContextCtor();
  }
  if (audioCtx.state === 'suspended') {
    void audioCtx.resume();
  }

  const now = audioCtx.currentTime;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();

  osc.type = 'sine';
  osc.frequency.setValueAtTime(frequencyHz, now);

  gain.gain.setValueAtTime(0.001, now);
  gain.gain.exponentialRampToValueAtTime(0.16, now + 0.06);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

  osc.connect(gain);
  gain.connect(audioCtx.destination);

  osc.start(now);
  osc.stop(now + durationSec + 0.02);
}

export type PentatonicInstrumentId = 'drum' | 'chime' | 'harp' | 'rain_stick' | 'singing_bowl';

function getOrCreateAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioContextCtor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioContextCtor) return null;
  if (!audioCtx) {
    audioCtx = new AudioContextCtor();
  }
  if (audioCtx.state === 'suspended') {
    void audioCtx.resume();
  }
  return audioCtx;
}

export function playPentatonicInstrument(
  instrument: PentatonicInstrumentId,
  frequencyHz: number
): void {
  const ctx = getOrCreateAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;

  if (instrument === 'drum') {
    // Warm tabla / gentle hand drum resonance
    const osc = ctx.createOscillator();
    const body = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(frequencyHz * 0.55, now);
    osc.frequency.exponentialRampToValueAtTime(frequencyHz * 0.48, now + 0.45);
    body.type = 'triangle';
    body.frequency.setValueAtTime(frequencyHz, now);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.24, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.75);
    osc.connect(gain);
    body.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    body.start(now);
    osc.stop(now + 0.8);
    body.stop(now + 0.8);
    return;
  }

  if (instrument === 'chime') {
    // Warm bell chime with soft harmonic overtone
    const partials = [1, 2.0, 3.0];
    partials.forEach((mult, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(frequencyHz * mult, now);
      const peak = idx === 0 ? 0.16 : 0.05 / idx;
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(peak, now + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.25);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 1.3);
    });
    return;
  }

  if (instrument === 'harp') {
    // Soft plucked harp string with lowpass filter warmth
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(frequencyHz, now);
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(frequencyHz * 4.5, now);
    filter.frequency.exponentialRampToValueAtTime(frequencyHz * 1.4, now + 1.1);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.2, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.2);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 1.25);
    return;
  }

  if (instrument === 'rain_stick') {
    // Filtered soft rain trickle + gentle pentatonic shimmer
    const bufferSize = Math.floor(ctx.sampleRate * 0.9);
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * 0.5;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = noiseBuffer;
    const bandpass = ctx.createBiquadFilter();
    bandpass.type = 'bandpass';
    bandpass.frequency.setValueAtTime(1600, now);
    bandpass.Q.setValueAtTime(1.4, now);
    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.001, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.08, now + 0.15);
    noiseGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.95);
    noise.connect(bandpass);
    bandpass.connect(noiseGain);
    noiseGain.connect(ctx.destination);
    noise.start(now);
    noise.stop(now + 0.96);

    playGentleTone(frequencyHz, 0.85);
    return;
  }

  // Singing bowl: rich sustained harmonic drone chime
  [1, 1.5, 2.02].forEach((mult, idx) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(frequencyHz * mult, now);
    const peak = idx === 0 ? 0.15 : 0.045;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(peak, now + 0.09);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.85);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 1.9);
  });
}

let ambientHumNodes: { oscs: OscillatorNode[]; gain: GainNode } | null = null;

export function startAmbientHum(): void {
  const ctx = getOrCreateAudioContext();
  if (!ctx || ambientHumNodes) return;

  const masterGain = ctx.createGain();
  masterGain.gain.setValueAtTime(0.0001, ctx.currentTime);
  masterGain.gain.linearRampToValueAtTime(0.032, ctx.currentTime + 0.8);
  masterGain.connect(ctx.destination);

  const oscs = [130.81, 196.0, 261.63].map((freq, idx) => {
    const osc = ctx.createOscillator();
    osc.type = idx === 1 ? 'triangle' : 'sine';
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    const subGain = ctx.createGain();
    subGain.gain.setValueAtTime(idx === 0 ? 0.55 : 0.25, ctx.currentTime);
    osc.connect(subGain);
    subGain.connect(masterGain);
    osc.start();
    return osc;
  });

  ambientHumNodes = { oscs, gain: masterGain };
}

export function stopAmbientHum(): void {
  if (!ambientHumNodes) return;
  const ctx = audioCtx;
  const { oscs, gain } = ambientHumNodes;
  ambientHumNodes = null;
  try {
    if (ctx) {
      gain.gain.cancelScheduledValues(ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.0001, ctx.currentTime + 0.25);
    }
    window.setTimeout(() => {
      oscs.forEach((o) => {
        try {
          o.stop();
          o.disconnect();
        } catch {
          // Ignore already stopped
        }
      });
      try {
        gain.disconnect();
      } catch {
        // Ignore
      }
    }, 280);
  } catch {
    oscs.forEach((o) => {
      try {
        o.stop();
      } catch {
        // Ignore
      }
    });
  }
}
