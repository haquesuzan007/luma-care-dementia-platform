import React from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { AppView, LanguageCode, UserRole } from '../types';
import { TRANSLATIONS } from '../data/translations';
import { useVoiceState } from '../utils/voice';

interface TopBarProps {
  activeView: AppView;
  onSelectView: (view: AppView) => void;
  language: LanguageCode;
  userRole: UserRole;
  kioskLocked?: boolean;
  isSpeaking: boolean;
  onToggleVoiceRead: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  activeView,
  onSelectView,
  language,
  userRole,
  kioskLocked = false,
  isSpeaking,
  onToggleVoiceRead,
}) => {
  const t = TRANSLATIONS[language];
  const voiceState = useVoiceState();
  const isTtsLoading = voiceState.status === 'loading';
  const isVoicePlaying = isSpeaking || voiceState.status !== 'idle';

  const allNavItems: { id: AppView; label: string; roles: UserRole[] }[] = [
    { id: 'patient', label: t.navPatient, roles: ['patient', 'caregiver'] },
    { id: 'caregiver', label: t.navCaregiver, roles: ['caregiver'] },
    { id: 'doctor', label: t.navDoctor, roles: ['doctor'] },
    { id: 'architecture', label: t.navArchitecture, roles: ['caregiver', 'doctor'] },
    { id: 'academic', label: t.navAcademic, roles: ['caregiver', 'doctor'] },
  ];

  const visibleNavItems = kioskLocked
    ? []
    : allNavItems.filter((item) => item.roles.includes(userRole));
  const homeView: AppView = kioskLocked
    ? 'patient'
    : userRole === 'doctor'
    ? 'doctor'
    : userRole === 'caregiver'
    ? 'caregiver'
    : 'patient';

  return (
    <header className="sticky top-0 z-30 bg-[#FFFCF7]/95 backdrop-blur border-b border-stone-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-element Brand wordmark */}
        <button
          type="button"
          onClick={() => onSelectView(homeView)}
          className="text-xl font-display font-extrabold tracking-tight text-stone-900 whitespace-nowrap shrink-0 hover:text-teal-800 transition-colors cursor-pointer"
        >
          {t.brandName}
        </button>

        {/* Zone 2: Role-scoped single-line text nav links (hidden during Kiosk lock) */}
        {visibleNavItems.length > 0 && (
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-6 text-sm font-medium"
          >
            {visibleNavItems.map((item) => {
              const isActive = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectView(item.id)}
                  className={`py-1.5 whitespace-nowrap shrink-0 border-b-2 transition-colors cursor-pointer ${
                    isActive
                      ? 'border-teal-700 text-teal-800 font-semibold'
                      : 'border-transparent text-stone-600 hover:text-stone-900 hover:border-amber-400'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>
        )}

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onToggleVoiceRead}
            className={`inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[40px] ${
              isTtsLoading
                ? 'bg-teal-700 text-white animate-pulse ring-2 ring-amber-300/80'
                : isVoicePlaying
                ? 'bg-amber-600 text-white hover:bg-amber-700'
                : 'bg-teal-700 text-white hover:bg-teal-800'
            }`}
          >
            {isTtsLoading ? (
              <Volume2 className="w-4 h-4 shrink-0 animate-pulse" />
            ) : isVoicePlaying ? (
              <VolumeX className="w-4 h-4 shrink-0" />
            ) : (
              <Volume2 className="w-4 h-4 shrink-0" />
            )}
            <span>{isVoicePlaying ? t.voiceStopReading : t.voiceReadPage}</span>
          </button>
        </div>
      </div>

      {/* Mobile navigation row */}
      {visibleNavItems.length > 0 && (
        <nav
          aria-label="Mobile navigation"
          className="md:hidden border-t border-stone-200/60 px-4 py-2 flex items-center gap-4 overflow-x-auto text-sm font-medium"
        >
          {visibleNavItems.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectView(item.id)}
                className={`py-1.5 whitespace-nowrap shrink-0 border-b-2 transition-colors ${
                  isActive
                    ? 'border-teal-700 text-teal-800 font-semibold'
                    : 'border-transparent text-stone-600'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>
      )}
    </header>
  );
};
