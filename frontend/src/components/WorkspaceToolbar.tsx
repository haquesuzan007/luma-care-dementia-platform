import React, { useEffect, useState } from 'react';
import { Lock, LogOut, Volume2 } from 'lucide-react';
import {
  AccessibilitySettings,
  AuthUser,
  LanguageCode,
  ParticipantProfile,
} from '../types';
import { SUPPORTED_LANGUAGES, TRANSLATIONS } from '../data/translations';
import {
  getRegionalVoiceStatus,
  RegionalVoiceStatus,
  subscribeVoicesChanged,
} from '../utils/voice';

interface WorkspaceToolbarProps {
  language: LanguageCode;
  onChangeLanguage: (lang: LanguageCode) => void;
  profiles: ParticipantProfile[];
  activeProfileId: string;
  onSelectProfile: (id: string) => void;
  accessibility: AccessibilitySettings;
  onChangeAccessibility: (next: AccessibilitySettings) => void;
  authUser: AuthUser;
  onSignOut: () => void;
  onRequestKioskExit: () => void;
}

export const WorkspaceToolbar: React.FC<WorkspaceToolbarProps> = ({
  language,
  onChangeLanguage,
  profiles,
  activeProfileId,
  onSelectProfile,
  accessibility,
  onChangeAccessibility,
  authUser,
  onSignOut,
  onRequestKioskExit,
}) => {
  const t = TRANSLATIONS[language];
  const isKioskLocked = Boolean(authUser.kioskLocked);
  const isQuickPatientSession =
    authUser.role === 'patient' &&
    (authUser.patientAuthMethod === 'qr_badge' || authUser.patientAuthMethod === 'quick_avatar');

  const [voiceStatus, setVoiceStatus] = useState<RegionalVoiceStatus>(() =>
    getRegionalVoiceStatus(language)
  );

  useEffect(() => {
    setVoiceStatus(getRegionalVoiceStatus(language));
    const unsubscribe = subscribeVoicesChanged(() => {
      setVoiceStatus(getRegionalVoiceStatus(language));
    });
    return unsubscribe;
  }, [language]);

  return (
    <div className="bg-[#F4EFE6]/85 border-b border-stone-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-wrap items-center justify-between gap-4">
        {/* Multilingual segmented selector + friendly voice pack status when missing */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex flex-wrap items-center gap-1.5 bg-white p-1 rounded-lg border border-stone-200">
            {SUPPORTED_LANGUAGES.map((lang) => {
              const active = lang.code === language;
              return (
                <button
                  key={lang.code}
                  type="button"
                  onClick={() => onChangeLanguage(lang.code)}
                  className={`px-3 py-1.5 text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[36px] ${
                    active
                      ? 'bg-teal-700 text-white'
                      : 'text-stone-700 hover:bg-[#FAF7F2]'
                  }`}
                >
                  {lang.nativeName}
                </button>
              );
            })}
          </div>

          {voiceStatus.missingVoicePackLabel && !voiceStatus.neuralModeActive && (
            <span
              role="status"
              title="Browser speech synthesis lacks this regional voice pack; Caregiver Hub includes a Neural TTS stream hook for Sarvam AI, Bhashini, or Google Cloud TTS."
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-xs font-medium text-amber-900"
            >
              <Volume2 className="w-3.5 h-3.5 text-amber-700 shrink-0" />
              <span>{voiceStatus.missingVoicePackLabel}</span>
            </span>
          )}
        </div>

        {/* Assigned Patient Selector, Accessibility Controls, and Kiosk Unlock / Sign Out */}
        <div className="flex flex-wrap items-center gap-3">
          {profiles.length > 0 && authUser.role !== 'patient' && !isKioskLocked && (
            <label className="flex items-center gap-2 text-sm text-stone-700">
              <span className="font-medium whitespace-nowrap">Assigned Patient:</span>
              <select
                value={activeProfileId}
                onChange={(e) => onSelectProfile(e.target.value)}
                className="bg-white border border-stone-300 rounded-lg px-3 py-1.5 text-sm font-medium text-stone-900 min-h-[38px] cursor-pointer"
              >
                {profiles.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.displayName} ({p.preferredLanguage.toUpperCase()})
                  </option>
                ))}
              </select>
            </label>
          )}

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() =>
                onChangeAccessibility({ ...accessibility, largeText: !accessibility.largeText })
              }
              aria-pressed={accessibility.largeText}
              className={`px-3 py-1.5 text-sm font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[38px] ${
                accessibility.largeText
                  ? 'bg-stone-900 text-white border-stone-900'
                  : 'bg-white text-stone-700 border-stone-300 hover:bg-[#FAF7F2]'
              }`}
            >
              {t.largeTextLabel}
            </button>

            <button
              type="button"
              onClick={() =>
                onChangeAccessibility({
                  ...accessibility,
                  highContrast: !accessibility.highContrast,
                })
              }
              aria-pressed={accessibility.highContrast}
              className={`px-3 py-1.5 text-sm font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[38px] ${
                accessibility.highContrast
                  ? 'bg-stone-900 text-white border-stone-900'
                  : 'bg-white text-stone-700 border-stone-300 hover:bg-[#FAF7F2]'
              }`}
            >
              {t.highContrastLabel}
            </button>

            <button
              type="button"
              onClick={() =>
                onChangeAccessibility({
                  ...accessibility,
                  voiceRate: accessibility.voiceRate === 'calm' ? 'normal' : 'calm',
                })
              }
              aria-pressed={accessibility.voiceRate === 'calm'}
              className={`px-3 py-1.5 text-sm font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[38px] ${
                accessibility.voiceRate === 'calm'
                  ? 'bg-amber-50 text-amber-900 border-amber-300'
                  : 'bg-white text-stone-700 border-stone-300 hover:bg-[#FAF7F2]'
              }`}
            >
              {t.calmVoiceLabel}: {accessibility.voiceRate === 'calm' ? 'On' : 'Standard'}
            </button>

            {isKioskLocked ? (
              <button
                type="button"
                onClick={onRequestKioskExit}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium rounded-lg border border-stone-300 bg-white text-stone-700 hover:bg-[#FAF7F2] whitespace-nowrap shrink-0 cursor-pointer min-h-[38px]"
              >
                <Lock className="w-3.5 h-3.5 text-amber-600" />
                <span>Caregiver Unlock</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onSignOut}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium rounded-lg border border-stone-300 bg-white text-stone-700 hover:bg-[#FAF7F2] whitespace-nowrap shrink-0 cursor-pointer min-h-[38px]"
              >
                <LogOut className="w-4 h-4" />
                <span>{isQuickPatientSession ? 'Switch / Exit' : 'Sign Out'}</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
