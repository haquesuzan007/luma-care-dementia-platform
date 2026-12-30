import React, { useState } from 'react';
import { Play, Volume2 } from 'lucide-react';
import {
  ActivityCategoryId,
  LanguageCode,
  ParticipantMood,
  ParticipantProfile,
  RecommendationResult,
} from '../types';
import { ACTIVITY_CATEGORIES } from '../data/activities';
import { TRANSLATIONS } from '../data/translations';
import { speakText, useVoiceState } from '../utils/voice';
import { ActivityCompletionPayload, ActivityPlayer } from './ActivityPlayer';
import { ElderInitialAvatar, PatientWelcomeIllustration } from './CareIllustration';
import { TalkWithLumaCard } from './TalkWithLumaCard';

interface IndividualViewProps {
  profile: ParticipantProfile;
  language: LanguageCode;
  voiceRate: 'calm' | 'normal';
  recommendations: RecommendationResult[];
  onLogSession: (payload: ActivityCompletionPayload) => void;
}

export const IndividualView: React.FC<IndividualViewProps> = ({
  profile,
  language,
  voiceRate,
  recommendations,
  onLogSession,
}) => {
  const t = TRANSLATIONS[language];
  const [activeCategory, setActiveCategory] = useState<ActivityCategoryId | null>(null);
  const [savedConfirmation, setSavedConfirmation] = useState<string | null>(null);
  const voiceState = useVoiceState();
  const isSourceLoading = (id: string) =>
    voiceState.status === 'loading' && voiceState.activeSourceId === id;

  const topRecommendation = recommendations[0];

  if (activeCategory) {
    const rank =
      recommendations.find((r) => r.categoryId === activeCategory)?.rank ?? 1;
    return (
      <ActivityPlayer
        categoryId={activeCategory}
        language={language}
        voiceRate={voiceRate}
        profile={profile}
        recommendedRank={rank}
        onBack={(partialPayload) => {
          if (partialPayload && partialPayload.durationSeconds >= 1) {
            onLogSession(partialPayload);
          }
          setActiveCategory(null);
        }}
        onCompleteSession={(payload) => {
          onLogSession(payload);
          setActiveCategory(null);
          setSavedConfirmation(
            profile.consent.sessionLoggingAllowed
              ? t.sessionSavedLogged(profile.displayName, payload.activityTitle)
              : t.sessionSavedUnlogged(profile.displayName, payload.activityTitle)
          );
        }}
      />
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
      {/* Saved confirmation banner */}
      {savedConfirmation && (
        <div
          role="status"
          className="bg-teal-50 border border-teal-200 rounded-xl px-5 py-4 flex items-center justify-between gap-4 text-teal-950"
        >
          <span className="text-lg font-medium">{savedConfirmation}</span>
          <button
            type="button"
            onClick={() => setSavedConfirmation(null)}
            className="text-base font-semibold text-teal-800 hover:underline cursor-pointer shrink-0"
          >
            {t.okayLabel}
          </button>
        </div>
      )}

      {/* Hero Welcome Split — Warm flat-vector illustration & elder-friendly greeting */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-7 bg-white border border-stone-200/90 rounded-2xl p-6 sm:p-10 flex flex-col justify-between gap-6">
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <ElderInitialAvatar
                name={profile.displayName}
                className="w-14 h-14 border-2 border-amber-200 shrink-0"
              />
              <h1 className="text-3xl sm:text-4xl font-display font-extrabold text-stone-900 leading-tight text-balance">
                {t.greetingPrefix}, {profile.displayName} {profile.preferredHonorific}
              </h1>
            </div>
            <p className="text-lg sm:text-xl text-stone-700 leading-relaxed max-w-2xl">
              {t.gentleSubtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            {topRecommendation && (
              <button
                type="button"
                onClick={() => setActiveCategory(topRecommendation.categoryId)}
                className="inline-flex items-center gap-2.5 px-7 py-4 bg-teal-700 hover:bg-teal-800 text-white text-lg font-semibold rounded-xl transition-colors cursor-pointer min-h-[56px]"
              >
                <Play className="w-5 h-5" />
                <span>{t.startActivity}: {t.categoryNames[topRecommendation.categoryId]}</span>
              </button>
            )}
            <button
              type="button"
              onClick={() =>
                speakText(
                  `${t.greetingPrefix}, ${profile.displayName} ${profile.preferredHonorific}. ${t.gentleSubtitle}`,
                  language,
                  voiceRate,
                  undefined,
                  'patient-greeting'
                )
              }
              className={`inline-flex items-center gap-2 px-6 py-4 bg-[#F4EFE6] hover:bg-amber-100/70 text-stone-900 text-lg font-medium rounded-xl transition-colors cursor-pointer min-h-[56px] ${
                isSourceLoading('patient-greeting') ? 'animate-pulse ring-2 ring-amber-400/70' : ''
              }`}
            >
              <Volume2
                className={`w-5 h-5 text-amber-700 ${
                  isSourceLoading('patient-greeting') ? 'animate-pulse' : ''
                }`}
              />
              <span>{t.listenPrompt}</span>
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 rounded-2xl overflow-hidden border border-stone-200/90 bg-[#F5EFE4] min-h-[260px] flex items-center justify-center">
          <PatientWelcomeIllustration />
        </div>
      </section>

      {/* Simple "Good for you today" card — zero numbers/math clutter for the patient */}
      {topRecommendation && (
        <section className="bg-white border border-amber-200/80 rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <p className="text-sm font-semibold text-amber-700">{t.chosenForTodayTitle}</p>
            <h2 className="text-2xl sm:text-3xl font-display font-bold text-stone-900">
              {t.categoryNames[topRecommendation.categoryId]}
            </h2>
            <p className="text-base sm:text-lg text-stone-700 leading-relaxed">
              {t.whyThisActivity}: {topRecommendation.plainLanguageExplanation}
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() =>
                speakText(
                  `${t.chosenForTodayTitle}: ${t.categoryNames[topRecommendation.categoryId]}. ${topRecommendation.plainLanguageExplanation}`,
                  language,
                  voiceRate,
                  undefined,
                  'patient-today'
                )
              }
              className={`p-4 bg-[#F4EFE6] hover:bg-amber-100/70 text-stone-900 rounded-xl cursor-pointer min-h-[54px] min-w-[54px] flex items-center justify-center ${
                isSourceLoading('patient-today') ? 'animate-pulse ring-2 ring-amber-400/70' : ''
              }`}
              aria-label={t.listenPrompt}
            >
              <Volume2
                className={`w-6 h-6 text-amber-700 ${
                  isSourceLoading('patient-today') ? 'animate-pulse' : ''
                }`}
              />
            </button>
            <button
              type="button"
              onClick={() => setActiveCategory(topRecommendation.categoryId)}
              className="px-7 py-4 bg-teal-700 hover:bg-teal-800 text-white font-semibold rounded-xl text-lg cursor-pointer min-h-[54px] whitespace-nowrap shrink-0"
            >
              {t.startActivity}
            </button>
          </div>
        </section>
      )}

      {/* Talk with Luma Virtual Voice Companion */}
      <TalkWithLumaCard profile={profile} language={language} voiceRate={voiceRate} />

      {/* All Six Simple Activity Spaces */}
      <section className="space-y-5">
        <h2 className="text-2xl font-display font-bold text-stone-900">
          {t.allCategoriesTitle}
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {ACTIVITY_CATEGORIES.map((category) => {
            const rec = recommendations.find((r) => r.categoryId === category.id);
            return (
              <div
                key={category.id}
                className="bg-white border border-stone-200/90 rounded-2xl p-6 flex flex-col justify-between gap-5 hover:border-teal-700 transition-colors"
              >
                <div className="space-y-3">
                  <div className="text-sm font-medium text-stone-500 flex items-center gap-2">
                    <span className="tabular-nums">{t.aboutMinutes(category.defaultDurationMinutes)}</span>
                    {rec?.isPinnedByCaregiver && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-amber-700 font-semibold">{t.pickedByFamily}</span>
                      </>
                    )}
                  </div>

                  <h3 className="text-2xl font-display font-bold text-stone-900">
                    {t.categoryNames[category.id]}
                  </h3>
                  <p className="text-base sm:text-lg text-stone-700 leading-relaxed">
                    {t.categoryDescriptions[category.id]}
                  </p>
                </div>

                <div className="pt-3 flex items-center justify-between gap-3 border-t border-stone-200/70">
                  <button
                    type="button"
                    onClick={() => setActiveCategory(category.id)}
                    className="px-6 py-3 bg-teal-700 hover:bg-teal-800 text-white text-base font-semibold rounded-xl cursor-pointer min-h-[48px]"
                  >
                    {t.startActivity}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      speakText(
                        `${t.categoryNames[category.id]}. ${t.categoryDescriptions[category.id]}`,
                        language,
                        voiceRate,
                        undefined,
                        `patient-cat-${category.id}`
                      )
                    }
                    className={`p-3 text-stone-700 hover:text-amber-700 hover:bg-[#FAF7F2] rounded-xl cursor-pointer min-h-[48px] min-w-[48px] flex items-center justify-center ${
                      isSourceLoading(`patient-cat-${category.id}`)
                        ? 'animate-pulse bg-amber-50 text-amber-700 ring-2 ring-amber-400/70'
                        : ''
                    }`}
                    aria-label={`${t.listenPrompt}: ${t.categoryNames[category.id]}`}
                  >
                    <Volume2
                      className={`w-5 h-5 ${
                        isSourceLoading(`patient-cat-${category.id}`) ? 'animate-pulse' : ''
                      }`}
                    />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
