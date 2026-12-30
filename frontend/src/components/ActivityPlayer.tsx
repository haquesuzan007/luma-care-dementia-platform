import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Music,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  ActivityCategoryId,
  CurrentMoodOption,
  LanguageCode,
  ParticipantMood,
  ParticipantProfile,
  TimeOfDayBucket,
} from '../types';
import { TRANSLATIONS } from '../data/translations';
import {
  REMINISCENCE_SCENES,
  SEQUENCE_SETS,
  WORD_PROMPTS,
} from '../data/activities';
import {
  PentatonicInstrumentId,
  playGentleTone,
  playPentatonicInstrument,
  speakText,
  startAmbientHum,
  stopAmbientHum,
  stopSpeaking,
  useVoiceState,
} from '../utils/voice';
import {
  CourtyardSceneIllustration,
  GardenSceneIllustration,
} from './CareIllustration';
import marigoldPhoto from '../assets/images/flower_marigold_photo_1797523465571.jpg';
import lotusPhoto from '../assets/images/flower_lotus_photo_1797523465024.jpg';
import hibiscusPhoto from '../assets/images/flower_hibiscus_photo_1797523463779.jpg';
import jasminePhoto from '../assets/images/flower_jasmine_photo_1797523466756.jpg';
import rosePhoto from '../assets/images/flower_rose_photo_1797523464449.jpg';
import sunflowerPhoto from '../assets/images/flower_sunflower_photo_1797523465858.jpg';

export interface ActivityCompletionPayload {
  categoryId: ActivityCategoryId;
  activityTitle: string;
  durationSeconds: number;
  mood: ParticipantMood;
  reflectionNote: string;
  recommendedRank: number;
  positiveTaps: number;
  timeOfDay: TimeOfDayBucket;
  moodAfter: ParticipantMood;
  isPartial?: boolean;
}

interface ActivityPlayerProps {
  categoryId: ActivityCategoryId;
  language: LanguageCode;
  voiceRate: 'calm' | 'normal';
  profile: ParticipantProfile;
  recommendedRank: number;
  onBack: (partialPayload?: ActivityCompletionPayload) => void;
  onCompleteSession: (payload: ActivityCompletionPayload) => void;
}

type FlowerId = 'marigold' | 'lotus' | 'hibiscus' | 'jasmine' | 'rose' | 'sunflower';

const MATCHING_ITEMS: {
  id: FlowerId;
  photo: string;
  accentBg: string;
}[] = [
  { id: 'marigold', photo: marigoldPhoto, accentBg: 'bg-amber-50 border-amber-200' },
  { id: 'lotus', photo: lotusPhoto, accentBg: 'bg-rose-50 border-rose-200' },
  { id: 'hibiscus', photo: hibiscusPhoto, accentBg: 'bg-orange-50 border-orange-200' },
  { id: 'jasmine', photo: jasminePhoto, accentBg: 'bg-stone-50 border-stone-200' },
  { id: 'rose', photo: rosePhoto, accentBg: 'bg-pink-50 border-pink-200' },
  { id: 'sunflower', photo: sunflowerPhoto, accentBg: 'bg-yellow-50 border-yellow-200' },
];

const PENTATONIC_PADS: {
  id: PentatonicInstrumentId;
  freq: number;
  noteLabel: string;
  baseClass: string;
  glowClass: string;
}[] = [
  {
    id: 'drum',
    freq: 261.63,
    noteLabel: 'C4 · 261.6 Hz',
    baseClass: 'bg-amber-50 border-amber-300 text-amber-950 hover:bg-amber-100/80',
    glowClass: 'bg-amber-500 text-white border-amber-600 shadow-[0_0_28px_rgba(217,119,6,0.45)] scale-[1.03]',
  },
  {
    id: 'chime',
    freq: 293.66,
    noteLabel: 'D4 · 293.7 Hz',
    baseClass: 'bg-yellow-50 border-yellow-300 text-yellow-950 hover:bg-yellow-100/80',
    glowClass: 'bg-yellow-500 text-stone-950 border-yellow-600 shadow-[0_0_28px_rgba(234,179,8,0.45)] scale-[1.03]',
  },
  {
    id: 'harp',
    freq: 329.63,
    noteLabel: 'E4 · 329.6 Hz',
    baseClass: 'bg-teal-50 border-teal-300 text-teal-950 hover:bg-teal-100/80',
    glowClass: 'bg-teal-700 text-white border-teal-800 shadow-[0_0_28px_rgba(15,118,110,0.45)] scale-[1.03]',
  },
  {
    id: 'rain_stick',
    freq: 392.0,
    noteLabel: 'G4 · 392.0 Hz',
    baseClass: 'bg-emerald-50 border-emerald-300 text-emerald-950 hover:bg-emerald-100/80',
    glowClass: 'bg-emerald-600 text-white border-emerald-700 shadow-[0_0_28px_rgba(5,150,105,0.45)] scale-[1.03]',
  },
  {
    id: 'singing_bowl',
    freq: 440.0,
    noteLabel: 'A4 · 440.0 Hz',
    baseClass: 'bg-orange-50 border-orange-300 text-orange-950 hover:bg-orange-100/80',
    glowClass: 'bg-orange-500 text-white border-orange-600 shadow-[0_0_28px_rgba(234,88,12,0.45)] scale-[1.03]',
  },
];

const CALL_ECHO_SEQUENCES: PentatonicInstrumentId[][] = [
  ['drum', 'chime'],
  ['harp', 'singing_bowl', 'chime'],
  ['rain_stick', 'harp'],
  ['chime', 'rain_stick', 'singing_bowl'],
];

const MOOD_CHECKIN_OPTIONS: { id: CurrentMoodOption; style: string }[] = [
  { id: 'happy', style: 'border-amber-300 bg-amber-50/70' },
  { id: 'calm', style: 'border-teal-300 bg-teal-50/70' },
  { id: 'tired', style: 'border-stone-300 bg-[#FAF7F2]' },
  { id: 'low_sad', style: 'border-slate-300 bg-slate-50' },
  { id: 'not_good', style: 'border-rose-200 bg-rose-50/60' },
];

function getTimeOfDayBucket(date = new Date()): TimeOfDayBucket {
  const hr = date.getHours();
  if (hr < 12) return 'morning';
  if (hr < 17) return 'afternoon';
  if (hr < 21) return 'evening';
  return 'night';
}

export const ActivityPlayer: React.FC<ActivityPlayerProps> = ({
  categoryId,
  language,
  voiceRate,
  profile,
  recommendedRank,
  onBack,
  onCompleteSession,
}) => {
  const t = TRANSLATIONS[language];
  const [startTime] = useState<number>(() => Date.now());
  const [phase, setPhase] = useState<'active' | 'reflect'>('active');
  const voiceState = useVoiceState();
  const isSourceLoading = (id: string) =>
    voiceState.status === 'loading' && voiceState.activeSourceId === id;

  // Passive Gentle Metrics (silently recorded, pauses/mismatches ignored)
  const [positiveTaps, setPositiveTaps] = useState(0);
  const bumpPositiveTap = () => setPositiveTaps((n) => n + 1);

  // Word Association State
  const [wordIndex, setWordIndex] = useState(0);
  const [selectedWordOption, setSelectedWordOption] = useState<number | null>(null);

  // Reminiscence State
  const [sceneIndex, setSceneIndex] = useState(0);
  const [selectedCue, setSelectedCue] = useState<string | null>(null);
  const [storyNote, setStoryNote] = useState('');

  // Music & Sounds State (Mode 1: Shared Soundboard, Mode 2: Call & Echo)
  const [musicMode, setMusicMode] = useState<'soundboard' | 'call_echo'>('soundboard');
  const [ambientHumOn, setAmbientHumOn] = useState(false);
  const [activePadId, setActivePadId] = useState<PentatonicInstrumentId | null>(null);
  const [ripplePadId, setRipplePadId] = useState<PentatonicInstrumentId | null>(null);
  const [soundboardTaps, setSoundboardTaps] = useState(0);

  // Call & Echo turn-taking state
  const [echoRoundIdx, setEchoRoundIdx] = useState(0);
  const [echoPhase, setEchoPhase] = useState<'listen' | 'your_turn' | 'celebrate'>('listen');
  const [echoStepCount, setEchoStepCount] = useState(0);
  const echoTimeoutsRef = useRef<number[]>([]);

  // Visual Matching State (All 6 flowers with crisp real photos)
  const [cards] = useState(() => {
    const firstSet = MATCHING_ITEMS.map((item, idx) => ({
      uid: `${item.id}-a-${idx}`,
      ...item,
    }));
    const secondSet = MATCHING_ITEMS.map((item, idx) => ({
      uid: `${item.id}-b-${idx}`,
      ...item,
    }));
    // Interleaved order so matching pairs are gently separated across the grid
    return [
      firstSet[0],
      secondSet[2],
      firstSet[3],
      secondSet[5],
      secondSet[0],
      firstSet[1],
      secondSet[4],
      firstSet[2],
      secondSet[3],
      firstSet[4],
      secondSet[1],
      firstSet[5],
    ];
  });
  const [selectedCardUids, setSelectedCardUids] = useState<string[]>([]);
  const [matchedIds, setMatchedIds] = useState<FlowerId[]>([]);
  const [lastFlowerTapAt, setLastFlowerTapAt] = useState<number>(() => Date.now());
  const [hintCardUids, setHintCardUids] = useState<string[]>([]);

  // Sequencing State
  const sequenceSet = SEQUENCE_SETS[0];
  const [orderedStepIds, setOrderedStepIds] = useState<string[]>([]);

  // Breathing State
  const [breathRunning, setBreathRunning] = useState(true);
  const [breathStep, setBreathStep] = useState<'in' | 'hold' | 'out'>('in');

  // True Post-Activity Mood Check-In State
  const [mood, setMood] = useState<ParticipantMood>('calm');
  const [reflectionNote, setReflectionNote] = useState('');

  // Breathing circle rhythm
  useEffect(() => {
    if (categoryId !== 'mindful_breathing' || !breathRunning || phase !== 'active') return;
    let stepIdx = 0;
    const phases: ('in' | 'hold' | 'out')[] = ['in', 'hold', 'out'];
    const timer = window.setInterval(() => {
      stepIdx = (stepIdx + 1) % 3;
      setBreathStep(phases[stepIdx]);
    }, 3500);
    return () => window.clearInterval(timer);
  }, [categoryId, breathRunning, phase]);

  // Ambient hum management & cleanup
  useEffect(() => {
    if (categoryId === 'music_rhythm' && phase === 'active' && ambientHumOn) {
      startAmbientHum();
    } else {
      stopAmbientHum();
    }
    return () => stopAmbientHum();
  }, [categoryId, phase, ambientHumOn]);

  // Cleanup speaking and Call & Echo timeouts on unmount
  useEffect(() => {
    return () => {
      stopSpeaking();
      stopAmbientHum();
      echoTimeoutsRef.current.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  // Call & Echo sequence playback
  const startCallEchoRound = (roundIndex: number) => {
    echoTimeoutsRef.current.forEach((id) => window.clearTimeout(id));
    echoTimeoutsRef.current = [];

    const seq = CALL_ECHO_SEQUENCES[roundIndex % CALL_ECHO_SEQUENCES.length];
    setEchoPhase('listen');
    setEchoStepCount(0);

    seq.forEach((padId, idx) => {
      const pad = PENTATONIC_PADS.find((p) => p.id === padId);
      const t1 = window.setTimeout(() => {
        if (pad) {
          playPentatonicInstrument(pad.id, pad.freq);
        }
        setActivePadId(padId);
        setRipplePadId(padId);
        const t2 = window.setTimeout(() => {
          setActivePadId(null);
          setRipplePadId(null);
        }, 650);
        echoTimeoutsRef.current.push(t2);

        if (idx === seq.length - 1) {
          const tDone = window.setTimeout(() => {
            setEchoPhase('your_turn');
          }, 850);
          echoTimeoutsRef.current.push(tDone);
        }
      }, 450 + idx * 950);
      echoTimeoutsRef.current.push(t1);
    });
  };

  useEffect(() => {
    if (categoryId === 'music_rhythm' && musicMode === 'call_echo' && phase === 'active') {
      startCallEchoRound(echoRoundIdx);
    } else {
      echoTimeoutsRef.current.forEach((id) => window.clearTimeout(id));
      echoTimeoutsRef.current = [];
    }
  }, [categoryId, musicMode, echoRoundIdx, phase]);

  // Adaptive Gentle Transition: 12-second pause gentle glow + soft chime on Match the Flowers
  useEffect(() => {
    if (
      categoryId !== 'visual_matching' ||
      phase !== 'active' ||
      matchedIds.length >= MATCHING_ITEMS.length
    ) {
      setHintCardUids([]);
      return;
    }

    const timer = window.setTimeout(() => {
      let targetUids: string[] = [];
      if (selectedCardUids.length === 1) {
        const picked = cards.find((c) => c.uid === selectedCardUids[0]);
        if (picked) {
          const twin = cards.find((c) => c.id === picked.id && c.uid !== picked.uid);
          if (twin) targetUids = [picked.uid, twin.uid];
        }
      }
      if (targetUids.length === 0) {
        const nextFlower = MATCHING_ITEMS.find((item) => !matchedIds.includes(item.id));
        if (nextFlower) {
          targetUids = cards.filter((c) => c.id === nextFlower.id).map((c) => c.uid);
        }
      }
      if (targetUids.length > 0) {
        setHintCardUids(targetUids);
        playGentleTone(392.0, 0.75);
      }
    }, 12000);

    return () => window.clearTimeout(timer);
  }, [categoryId, phase, matchedIds, selectedCardUids, lastFlowerTapAt, cards]);

  const handlePadTap = (pad: (typeof PENTATONIC_PADS)[number]) => {
    playPentatonicInstrument(pad.id, pad.freq);
    setActivePadId(pad.id);
    setRipplePadId(pad.id);
    setSoundboardTaps((c) => c + 1);
    bumpPositiveTap();

    window.setTimeout(() => {
      setActivePadId((curr) => (curr === pad.id ? null : curr));
      setRipplePadId((curr) => (curr === pad.id ? null : curr));
    }, 520);

    if (musicMode === 'call_echo' && echoPhase === 'your_turn') {
      const targetLength =
        CALL_ECHO_SEQUENCES[echoRoundIdx % CALL_ECHO_SEQUENCES.length].length;
      const nextCount = echoStepCount + 1;
      setEchoStepCount(nextCount);
      if (nextCount >= targetLength) {
        window.setTimeout(() => {
          setEchoPhase('celebrate');
        }, 420);
      }
    }
  };

  const handleCardPick = (uid: string, itemId: FlowerId) => {
    if (matchedIds.includes(itemId) || selectedCardUids.includes(uid)) return;
    setLastFlowerTapAt(Date.now());
    setHintCardUids([]);

    const next = [...selectedCardUids, uid];
    setSelectedCardUids(next);
    if (next.length === 2) {
      const first = cards.find((c) => c.uid === next[0]);
      const second = cards.find((c) => c.uid === next[1]);
      if (first && second && first.id === second.id) {
        setMatchedIds((prev) => [...prev, first.id]);
        setSelectedCardUids([]);
        bumpPositiveTap();
        playGentleTone(440.0, 0.55);
      } else {
        // Zero error / zero buzzer: calmly unselect after pause without counting mismatch
        window.setTimeout(() => setSelectedCardUids([]), 750);
      }
    } else {
      bumpPositiveTap();
    }
  };

  const handleFinishToReflect = () => {
    stopAmbientHum();
    if (storyNote.trim() && !reflectionNote.trim()) {
      setReflectionNote(storyNote.trim());
    }
    setPhase('reflect');
  };

  const handleSaveSession = () => {
    stopAmbientHum();
    stopSpeaking();
    const durationSeconds = Math.max(5, Math.round((Date.now() - startTime) / 1000));
    onCompleteSession({
      categoryId,
      activityTitle: t.categoryNames[categoryId],
      durationSeconds,
      mood,
      reflectionNote: reflectionNote.trim(),
      recommendedRank,
      positiveTaps,
      timeOfDay: getTimeOfDayBucket(),
      moodAfter: mood,
      isPartial: false,
    });
  };

  const handleBackClick = () => {
    stopAmbientHum();
    stopSpeaking();
    const durationSeconds = Math.max(1, Math.round((Date.now() - startTime) / 1000));
    const partialPayload: ActivityCompletionPayload = {
      categoryId,
      activityTitle: t.categoryNames[categoryId],
      durationSeconds,
      mood,
      reflectionNote: (reflectionNote || storyNote).trim(),
      recommendedRank,
      positiveTaps,
      timeOfDay: getTimeOfDayBucket(),
      moodAfter: mood,
      isPartial: true,
    };
    onBack(partialPayload);
  };

  const currentPrompt = WORD_PROMPTS[wordIndex % WORD_PROMPTS.length];
  const currentScene = REMINISCENCE_SCENES[sceneIndex % REMINISCENCE_SCENES.length];

  const breathLabel =
    breathStep === 'in'
      ? t.playerUi.breatheIn
      : breathStep === 'hold'
      ? t.playerUi.holdSoftly
      : t.playerUi.breatheOut;

  const activeCallSeqLength =
    CALL_ECHO_SEQUENCES[echoRoundIdx % CALL_ECHO_SEQUENCES.length].length;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <button
          type="button"
          onClick={handleBackClick}
          className="inline-flex items-center gap-2 px-5 py-3 bg-white border border-stone-300 rounded-xl text-lg font-medium text-stone-900 hover:bg-[#F4EFE6] cursor-pointer min-h-[52px]"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>{t.backToHome}</span>
        </button>

        <button
          type="button"
          onClick={() =>
            speakText(
              `${t.categoryNames[categoryId]}. ${t.categoryDescriptions[categoryId]}`,
              language,
              voiceRate,
              undefined,
              'player-header'
            )
          }
          className={`inline-flex items-center gap-2 px-5 py-3 bg-amber-50 border border-amber-200 rounded-xl text-lg font-medium text-amber-900 hover:bg-amber-100/80 cursor-pointer min-h-[52px] ${
            isSourceLoading('player-header') ? 'animate-pulse ring-2 ring-amber-400/70' : ''
          }`}
        >
          <Volume2
            className={`w-5 h-5 text-amber-700 ${
              isSourceLoading('player-header') ? 'animate-pulse' : ''
            }`}
          />
          <span>{t.listenPrompt}</span>
        </button>
      </div>

      <div className="bg-white border border-stone-200/90 rounded-2xl p-6 sm:p-10">
        <h2 className="text-2xl sm:text-3xl font-display font-bold text-stone-900 mb-2 text-balance">
          {t.categoryNames[categoryId]}
        </h2>
        <p className="text-lg text-stone-700 mb-8 leading-relaxed">
          {t.categoryDescriptions[categoryId]}
        </p>

        {phase === 'reflect' ? (
          <div className="space-y-6 border-t border-stone-200 pt-8">
            <h3 className="text-2xl font-display font-semibold text-stone-900">
              {t.howDidThisFeel}
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {MOOD_CHECKIN_OPTIONS.map((opt) => {
                const selected = mood === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setMood(opt.id)}
                    aria-pressed={selected}
                    className={`p-5 rounded-xl border text-left text-xl font-medium transition-colors cursor-pointer min-h-[64px] flex items-center justify-between gap-2 ${
                      selected
                        ? 'bg-teal-700 text-white border-teal-700'
                        : `${opt.style} text-stone-900 hover:bg-amber-50/70`
                    }`}
                  >
                    <span>{t.moodLabels[opt.id]}</span>
                    {selected && <CheckCircle2 className="w-5 h-5 shrink-0" />}
                  </button>
                );
              })}
            </div>

            {profile.consent.caregiverNotesAllowed && (
              <div>
                <label className="block text-base font-medium text-stone-800 mb-2">
                  {t.playerUi.optionalNoteLabel}
                </label>
                <textarea
                  rows={2}
                  value={reflectionNote}
                  onChange={(e) => setReflectionNote(e.target.value)}
                  placeholder={t.playerUi.optionalNotePlaceholder}
                  className="w-full rounded-xl border border-stone-300 bg-white px-4 py-3 text-lg text-stone-900 focus:border-teal-700"
                />
              </div>
            )}

            <div className="flex justify-end">
              <button
                type="button"
                onClick={handleSaveSession}
                className="px-8 py-4 bg-teal-700 hover:bg-teal-800 text-white text-lg font-semibold rounded-xl cursor-pointer min-h-[56px]"
              >
                {t.saveReflection}
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-8">
            {/* 1. WORD ASSOCIATION */}
            {categoryId === 'word_association' && (
              <div className="space-y-6">
                <div className="bg-[#FAF7F2] border border-stone-200 rounded-xl p-6">
                  <div className="flex items-start justify-between gap-4">
                    <p className="text-xl sm:text-2xl font-display font-semibold text-stone-900">
                      {currentPrompt.lead[language]}
                    </p>
                    <button
                      type="button"
                      onClick={() =>
                        speakText(
                          currentPrompt.lead[language],
                          language,
                          voiceRate,
                          undefined,
                          'player-word-lead'
                        )
                      }
                      className={`p-3 bg-white border border-stone-200 rounded-lg text-amber-700 hover:bg-amber-50 shrink-0 cursor-pointer ${
                        isSourceLoading('player-word-lead')
                          ? 'animate-pulse ring-2 ring-amber-400/70'
                          : ''
                      }`}
                      aria-label={t.listenPrompt}
                    >
                      <Volume2
                        className={`w-6 h-6 ${
                          isSourceLoading('player-word-lead') ? 'animate-pulse' : ''
                        }`}
                      />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3">
                  {currentPrompt.options[language].map((opt, idx) => {
                    const isPicked = selectedWordOption === idx;
                    const isComfortMatch = idx === currentPrompt.comfortingMatchIndex;
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => {
                          setSelectedWordOption(idx);
                          bumpPositiveTap();
                          speakText(opt, language, voiceRate);
                        }}
                        className={`p-5 rounded-xl border text-left text-xl font-medium transition-colors cursor-pointer min-h-[62px] flex items-center justify-between ${
                          isPicked && isComfortMatch
                            ? 'bg-teal-700 text-white border-teal-700'
                            : isPicked
                            ? 'bg-amber-50 text-stone-900 border-amber-400'
                            : 'bg-white text-stone-900 border-stone-200 hover:bg-[#FAF7F2]'
                        }`}
                      >
                        <span>{opt}</span>
                        {isPicked && isComfortMatch && <CheckCircle2 className="w-6 h-6 shrink-0" />}
                      </button>
                    );
                  })}
                </div>

                {selectedWordOption !== null && (
                  <div className="bg-teal-50 border border-teal-200 rounded-xl p-5 text-lg text-teal-950">
                    {selectedWordOption === currentPrompt.comfortingMatchIndex
                      ? currentPrompt.warmNote[language]
                      : t.playerUi.goodTrySaying(
                          currentPrompt.options[language][currentPrompt.comfortingMatchIndex]
                        )}
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setWordIndex((i) => i + 1);
                      setSelectedWordOption(null);
                    }}
                    className="px-6 py-3.5 bg-[#F4EFE6] hover:bg-amber-100/70 text-stone-900 rounded-xl font-medium text-lg cursor-pointer min-h-[52px]"
                  >
                    {t.playerUi.tryAnotherOne}
                  </button>
                  <button
                    type="button"
                    onClick={handleFinishToReflect}
                    className="px-7 py-3.5 bg-teal-700 hover:bg-teal-800 text-white rounded-xl font-semibold text-lg cursor-pointer min-h-[52px]"
                  >
                    {t.finishAndReflect}
                  </button>
                </div>
              </div>
            )}

            {/* 2. REMINISCENCE & STORIES */}
            {categoryId === 'reminiscence' && (
              <div className="space-y-6">
                <div className="rounded-xl overflow-hidden border border-stone-200 bg-[#F4EFE6] aspect-[16/9] max-h-[360px] w-full flex items-center justify-center">
                  {currentScene.sceneIllustration === 'courtyard' ? (
                    <CourtyardSceneIllustration />
                  ) : (
                    <GardenSceneIllustration />
                  )}
                </div>

                <div className="space-y-3">
                  <h3 className="text-2xl font-display font-semibold text-stone-900">
                    {currentScene.title[language]}
                  </h3>
                  <div className="flex items-start justify-between gap-4">
                    <p className="text-xl text-stone-800">{currentScene.question[language]}</p>
                    <button
                      type="button"
                      onClick={() =>
                        speakText(
                          `${currentScene.title[language]}. ${currentScene.question[language]}`,
                          language,
                          voiceRate,
                          undefined,
                          'player-reminiscence-question'
                        )
                      }
                      className={`p-3 bg-[#F4EFE6] rounded-lg text-amber-700 hover:bg-amber-100/70 shrink-0 cursor-pointer ${
                        isSourceLoading('player-reminiscence-question')
                          ? 'animate-pulse ring-2 ring-amber-400/70'
                          : ''
                      }`}
                      aria-label={t.listenPrompt}
                    >
                      <Volume2
                        className={`w-6 h-6 ${
                          isSourceLoading('player-reminiscence-question') ? 'animate-pulse' : ''
                        }`}
                      />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {currentScene.gentleCues[language].map((cue) => (
                    <button
                      key={cue}
                      type="button"
                      onClick={() => {
                        setSelectedCue(cue);
                        bumpPositiveTap();
                        speakText(cue, language, voiceRate);
                      }}
                      className={`p-4 rounded-xl border text-left text-lg font-medium cursor-pointer transition-colors min-h-[60px] ${
                        selectedCue === cue
                          ? 'bg-teal-700 text-white border-teal-700'
                          : 'bg-[#FAF7F2] text-stone-900 border-stone-200 hover:bg-amber-50/70'
                      }`}
                    >
                      {cue}
                    </button>
                  ))}
                </div>

                {profile.consent.caregiverNotesAllowed && (
                  <div>
                    <label className="block text-base font-medium text-stone-800 mb-2">
                      {t.playerUi.writeMemoryLabel}
                    </label>
                    <input
                      type="text"
                      value={storyNote}
                      onChange={(e) => setStoryNote(e.target.value)}
                      placeholder={t.playerUi.writeMemoryPlaceholder}
                      className="w-full rounded-xl border border-stone-300 bg-white px-4 py-3 text-lg text-stone-900"
                    />
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setSceneIndex((i) => i + 1);
                      setSelectedCue(null);
                    }}
                    className="px-6 py-3.5 bg-[#F4EFE6] hover:bg-amber-100/70 text-stone-900 rounded-xl font-medium text-lg cursor-pointer min-h-[52px]"
                  >
                    {t.playerUi.seeNextScene}
                  </button>
                  <button
                    type="button"
                    onClick={handleFinishToReflect}
                    className="px-7 py-3.5 bg-teal-700 hover:bg-teal-800 text-white rounded-xl font-semibold text-lg cursor-pointer min-h-[52px]"
                  >
                    {t.finishAndReflect}
                  </button>
                </div>
              </div>
            )}

            {/* 3. MUSIC & SOUNDS (MODE 1: NO-WRONG-NOTES SOUNDBOARD & MODE 2: CALL & ECHO) */}
            {categoryId === 'music_rhythm' && (
              <div className="space-y-6">
                {/* Mode Toggle & Soft Hum Control */}
                <div className="flex flex-wrap items-center justify-between gap-3 bg-[#FAF7F2] border border-stone-200 rounded-xl p-3">
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setMusicMode('soundboard')}
                      className={`px-4 py-2.5 rounded-lg text-base font-semibold cursor-pointer min-h-[44px] transition-colors ${
                        musicMode === 'soundboard'
                          ? 'bg-teal-700 text-white'
                          : 'bg-white text-stone-800 border border-stone-200 hover:bg-amber-50'
                      }`}
                    >
                      {t.playerUi.musicSoundboardTab}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setMusicMode('call_echo');
                      }}
                      className={`px-4 py-2.5 rounded-lg text-base font-semibold cursor-pointer min-h-[44px] transition-colors ${
                        musicMode === 'call_echo'
                          ? 'bg-teal-700 text-white'
                          : 'bg-white text-stone-800 border border-stone-200 hover:bg-amber-50'
                      }`}
                    >
                      {t.playerUi.musicCallEchoTab}
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => setAmbientHumOn((on) => !on)}
                    aria-pressed={ambientHumOn}
                    className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold border cursor-pointer min-h-[44px] transition-colors ${
                      ambientHumOn
                        ? 'bg-amber-600 text-white border-amber-700'
                        : 'bg-white text-stone-800 border-stone-300 hover:bg-amber-50'
                    }`}
                  >
                    {ambientHumOn ? (
                      <Volume2 className="w-4 h-4 shrink-0" />
                    ) : (
                      <VolumeX className="w-4 h-4 shrink-0" />
                    )}
                    <span>
                      {ambientHumOn ? t.playerUi.musicAmbientHumOn : t.playerUi.musicAmbientHumOff}
                    </span>
                  </button>
                </div>

                {/* Call & Echo Turn Status Banner */}
                {musicMode === 'call_echo' && (
                  <div
                    role="status"
                    className={`rounded-xl border px-5 py-4 flex flex-wrap items-center justify-between gap-3 ${
                      echoPhase === 'listen'
                        ? 'bg-amber-50 border-amber-200 text-amber-950'
                        : echoPhase === 'celebrate'
                        ? 'bg-teal-50 border-teal-200 text-teal-950'
                        : 'bg-[#FAF7F2] border-teal-300 text-stone-900'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 text-lg font-medium">
                      <Sparkles className="w-5 h-5 text-amber-600 shrink-0" />
                      <span>
                        {echoPhase === 'listen'
                          ? t.playerUi.musicCallListen
                          : echoPhase === 'celebrate'
                          ? t.playerUi.musicCallWellDone
                          : `${t.playerUi.musicCallYourTurn} (${echoStepCount}/${activeCallSeqLength})`}
                      </span>
                    </div>

                    {echoPhase === 'celebrate' && (
                      <button
                        type="button"
                        onClick={() => setEchoRoundIdx((i) => i + 1)}
                        className="px-4 py-2 bg-teal-700 hover:bg-teal-800 text-white text-base font-semibold rounded-lg cursor-pointer"
                      >
                        {t.playerUi.musicCallPlayNext}
                      </button>
                    )}
                  </div>
                )}

                {/* 5 Oversized Glowing Pentatonic Pads */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                  {PENTATONIC_PADS.map((pad) => {
                    const isGlowing = activePadId === pad.id;
                    const hasRipple = ripplePadId === pad.id;
                    const isDisabled = musicMode === 'call_echo' && echoPhase === 'listen';
                    return (
                      <button
                        key={pad.id}
                        type="button"
                        disabled={isDisabled}
                        onClick={() => handlePadTap(pad)}
                        className={`relative overflow-hidden rounded-2xl border-2 p-6 min-h-[154px] flex flex-col items-center justify-center gap-3 text-center transition-all duration-300 cursor-pointer disabled:cursor-default ${
                          isGlowing ? pad.glowClass : pad.baseClass
                        }`}
                      >
                        {hasRipple && (
                          <span
                            aria-hidden="true"
                            className="absolute inset-2 rounded-xl border-2 border-white/80 animate-ping pointer-events-none"
                          />
                        )}
                        <div
                          className={`w-12 h-12 rounded-full flex items-center justify-center transition-transform ${
                            isGlowing ? 'bg-white/25 scale-110' : 'bg-white/80'
                          }`}
                        >
                          <Music className="w-6 h-6 shrink-0" />
                        </div>
                        <span className="text-xl font-display font-bold leading-snug">
                          {t.playerUi.musicPads[pad.id]}
                        </span>
                        <span className="text-xs font-mono opacity-80">{pad.noteLabel}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-stone-200/70">
                  <span className="text-base font-medium text-stone-700 tabular-nums">
                    {t.playerUi.tapsLabel}: {soundboardTaps}
                  </span>
                  <button
                    type="button"
                    onClick={handleFinishToReflect}
                    className="px-7 py-3.5 bg-teal-700 hover:bg-teal-800 text-white rounded-xl font-semibold text-lg cursor-pointer min-h-[52px]"
                  >
                    {t.finishAndReflect}
                  </button>
                </div>
              </div>
            )}

            {/* 4. MATCH THE FLOWERS (6 REAL BOTANICAL PHOTOS + 12S ADAPTIVE GENTLE HINT) */}
            {categoryId === 'visual_matching' && (
              <div className="space-y-6">
                <p className="text-lg text-stone-700">{t.playerUi.flowerMatchPrompt}</p>

                {hintCardUids.length > 0 && matchedIds.length < MATCHING_ITEMS.length && (
                  <div
                    role="status"
                    className="bg-amber-50 border border-amber-300 rounded-xl px-4 py-3 text-base text-amber-950 font-medium flex items-center gap-2.5"
                  >
                    <Sparkles className="w-5 h-5 text-amber-600 shrink-0 animate-pulse" />
                    <span>{t.playerUi.flowerGentleHint}</span>
                  </div>
                )}

                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                  {cards.map((card) => {
                    const isMatched = matchedIds.includes(card.id);
                    const isSelected = selectedCardUids.includes(card.uid);
                    const isHinted = hintCardUids.includes(card.uid) && !isMatched;
                    return (
                      <button
                        key={card.uid}
                        type="button"
                        onClick={() => handleCardPick(card.uid, card.id)}
                        className={`p-3 rounded-2xl border-2 text-center transition-all cursor-pointer flex flex-col items-center justify-between gap-2.5 ${
                          isMatched
                            ? 'bg-teal-700 text-white border-teal-700 shadow-sm'
                            : isHinted
                            ? 'bg-amber-50 border-amber-400 text-stone-950 ring-4 ring-amber-300/80 shadow-[0_0_24px_rgba(217,119,6,0.45)] animate-pulse'
                            : isSelected
                            ? 'bg-amber-50 border-amber-500 text-stone-900 ring-2 ring-amber-300'
                            : `${card.accentBg} text-stone-900 hover:border-teal-600`
                        }`}
                      >
                        <div className="w-full aspect-square rounded-xl overflow-hidden bg-white">
                          <img
                            src={card.photo}
                            alt={t.playerUi.flowerNames[card.id]}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <span className="text-lg font-display font-semibold pb-0.5">
                          {t.playerUi.flowerNames[card.id]}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {matchedIds.length === MATCHING_ITEMS.length && (
                  <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-lg text-amber-900 font-medium flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-amber-600 shrink-0" />
                    <span>{t.playerUi.flowerMatchedDone}</span>
                  </div>
                )}

                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={handleFinishToReflect}
                    className="px-7 py-3.5 bg-teal-700 hover:bg-teal-800 text-white rounded-xl font-semibold text-lg cursor-pointer min-h-[52px]"
                  >
                    {t.finishAndReflect}
                  </button>
                </div>
              </div>
            )}

            {/* 5. DAILY STEPS */}
            {categoryId === 'daily_sequencing' && (
              <div className="space-y-6">
                <h3 className="text-2xl font-display font-semibold text-stone-900">
                  {sequenceSet.title[language]}
                </h3>
                <p className="text-lg text-stone-700">{t.playerUi.sequencePrompt}</p>

                <div className="grid grid-cols-1 gap-3">
                  {sequenceSet.steps.map((step) => {
                    const orderIdx = orderedStepIds.indexOf(step.id);
                    const isSelected = orderIdx !== -1;
                    return (
                      <button
                        key={step.id}
                        type="button"
                        onClick={() => {
                          if (!isSelected) {
                            setOrderedStepIds((prev) => [...prev, step.id]);
                            bumpPositiveTap();
                            speakText(step.text[language], language, voiceRate);
                          }
                        }}
                        className={`p-5 rounded-xl border text-left text-xl font-medium flex items-center justify-between gap-4 cursor-pointer min-h-[64px] ${
                          isSelected
                            ? 'bg-teal-50 border-teal-600 text-teal-950'
                            : 'bg-white border-stone-200 text-stone-900 hover:bg-[#FAF7F2]'
                        }`}
                      >
                        <span>{step.text[language]}</span>
                        {isSelected && (
                          <span className="tabular-nums font-bold text-amber-700 shrink-0">
                            {orderIdx + 1}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4">
                  <button
                    type="button"
                    onClick={() => setOrderedStepIds([])}
                    className="px-6 py-3.5 bg-[#F4EFE6] hover:bg-amber-100/70 text-stone-900 rounded-xl font-medium text-lg cursor-pointer min-h-[52px]"
                  >
                    {t.playerUi.startOver}
                  </button>
                  <button
                    type="button"
                    onClick={handleFinishToReflect}
                    className="px-7 py-3.5 bg-teal-700 hover:bg-teal-800 text-white rounded-xl font-semibold text-lg cursor-pointer min-h-[52px]"
                  >
                    {t.finishAndReflect}
                  </button>
                </div>
              </div>
            )}

            {/* 6. CALM BREATHING */}
            {categoryId === 'mindful_breathing' && (
              <div className="space-y-8 text-center py-4">
                <div className="flex flex-col items-center justify-center">
                  <div
                    className={`w-52 h-52 rounded-full border-4 border-teal-600 bg-teal-50 flex items-center justify-center transition-transform duration-1000 ${
                      breathStep === 'in'
                        ? 'scale-110'
                        : breathStep === 'hold'
                        ? 'scale-105'
                        : 'scale-95'
                    }`}
                  >
                    <span className="text-2xl font-display font-semibold text-teal-900 px-4 text-center">
                      {breathLabel}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-center gap-4">
                  <button
                    type="button"
                    onClick={() => {
                      setBreathRunning((r) => !r);
                      bumpPositiveTap();
                    }}
                    className="px-6 py-3.5 bg-[#F4EFE6] hover:bg-amber-100/70 text-stone-900 rounded-xl font-medium text-lg cursor-pointer min-h-[52px]"
                  >
                    {breathRunning ? t.playerUi.pauseLabel : t.playerUi.continueLabel}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      bumpPositiveTap();
                      speakText(
                        t.playerUi.breatheVoiceCue,
                        language,
                        'calm',
                        undefined,
                        'player-breathe-cue'
                      );
                    }}
                    className={`px-6 py-3.5 bg-amber-50 border border-amber-200 text-amber-900 rounded-xl font-medium text-lg cursor-pointer min-h-[52px] ${
                      isSourceLoading('player-breathe-cue')
                        ? 'animate-pulse ring-2 ring-amber-400/70'
                        : ''
                    }`}
                  >
                    {t.listenPrompt}
                  </button>
                  <button
                    type="button"
                    onClick={handleFinishToReflect}
                    className="px-7 py-3.5 bg-teal-700 hover:bg-teal-800 text-white rounded-xl font-semibold text-lg cursor-pointer min-h-[52px]"
                  >
                    {t.finishAndReflect}
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
