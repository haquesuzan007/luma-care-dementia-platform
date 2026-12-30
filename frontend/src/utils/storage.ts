import {
  AccessibilitySettings,
  EngagementSession,
  ParticipantProfile,
} from '../types';
import { TRANSLATIONS } from '../data/translations';

const PROFILES_KEY = 'luma_care_profiles_v2';
const ACTIVE_PROFILE_KEY = 'luma_care_active_profile_v2';
const SESSIONS_KEY = 'luma_care_sessions_v2';
const ACCESSIBILITY_KEY = 'luma_care_a11y_v2';

// Illustrative starter profiles for immediate MVP demonstration (non-clinical)
export const STARTER_PROFILES: ParticipantProfile[] = [
  {
    id: 'prof-asha',
    displayName: 'Asha Devi',
    preferredHonorific: 'ji',
    preferredLanguage: 'en',
    interests: ['Classical Music', 'Gardening & Nature', 'Family Stories', 'Poetry & Proverbs'],
    comfortPace: 'gentle',
    caregiverName: 'Meera Sharma',
    caregiverRelationship: 'Daughter & Primary Caregiver',
    pinnedCategory: null,
    consent: {
      sessionLoggingAllowed: true,
      caregiverNotesAllowed: true,
      doctorSummaryAllowed: true,
      voiceAssistanceEnabled: true,
      consentUpdatedAt: '2026-12-01T09:00:00.000Z',
      consentRecordedBy: 'Meera Sharma (with Asha Devi)',
    },
    hospitalContext: {
      hospitalName: 'City Memory & Geriatric Care Clinic',
      doctorName: 'Dr. Ananya Sen',
      department: 'Geriatric Support & Family Counseling',
      homeTransitionGuidance:
        'Introduce 1 short calm activity (Music or Photos) after morning tea. Avoid rushing or testing recall.',
    },
    createdAt: '2026-11-15T08:30:00.000Z',
  },
  {
    id: 'prof-raghavan',
    displayName: 'Raghavan Nair',
    preferredHonorific: 'Sir',
    preferredLanguage: 'ta',
    interests: ['Morning Routines', 'Home Cooking', 'Quiet Meditation', 'Classical Music'],
    comfortPace: 'moderate',
    caregiverName: 'Karthik Nair',
    caregiverRelationship: 'Son',
    pinnedCategory: null,
    consent: {
      sessionLoggingAllowed: true,
      caregiverNotesAllowed: true,
      doctorSummaryAllowed: true,
      voiceAssistanceEnabled: true,
      consentUpdatedAt: '2026-12-02T10:15:00.000Z',
      consentRecordedBy: 'Karthik Nair (with Raghavan Nair)',
    },
    hospitalContext: {
      hospitalName: 'Southern Senior Care Hospital',
      doctorName: 'Dr. Vijay Menon',
      department: 'Outpatient Geriatric Medicine',
      homeTransitionGuidance:
        'Tamil slow voice narration works best. Morning tea steps and calm breathing bring noticeable relaxation.',
    },
    createdAt: '2026-11-20T10:00:00.000Z',
  },
];

export const STARTER_SESSIONS: EngagementSession[] = [
  {
    id: 'sess-101',
    profileId: 'prof-asha',
    categoryId: 'music_rhythm',
    activityTitle: 'Music & Sounds',
    languageUsed: 'hi',
    startedAt: '2026-12-04T09:30:00.000Z',
    durationSeconds: 340,
    participantMood: 'joyful',
    reflectionNote: 'Hummed along with the soft evening notes.',
    caregiverComfort: 'enjoyed',
    caregiverObservation: 'Smiled warmly and stayed relaxed while tapping notes.',
    recommendedRank: 1,
  },
  {
    id: 'sess-102',
    profileId: 'prof-asha',
    categoryId: 'reminiscence',
    activityTitle: 'Photos & Stories',
    languageUsed: 'en',
    startedAt: '2026-12-05T10:15:00.000Z',
    durationSeconds: 420,
    participantMood: 'peaceful',
    reflectionNote: 'Remembered growing jasmine plants on the veranda.',
    caregiverComfort: 'enjoyed',
    caregiverObservation: 'Shared stories about grandmother’s brass teacup.',
    recommendedRank: 2,
  },
  {
    id: 'sess-103',
    profileId: 'prof-raghavan',
    categoryId: 'daily_sequencing',
    activityTitle: 'Daily Steps',
    languageUsed: 'ta',
    startedAt: '2026-12-05T08:45:00.000Z',
    durationSeconds: 310,
    participantMood: 'peaceful',
    caregiverComfort: 'enjoyed',
    caregiverObservation: 'Preferred Tamil slow voice narration.',
    recommendedRank: 1,
  },
];

function normalizeProfile(raw: ParticipantProfile): ParticipantProfile {
  return {
    ...raw,
    consent: {
      sessionLoggingAllowed: raw.consent?.sessionLoggingAllowed ?? true,
      caregiverNotesAllowed: raw.consent?.caregiverNotesAllowed ?? true,
      doctorSummaryAllowed: raw.consent?.doctorSummaryAllowed ?? true,
      voiceAssistanceEnabled: raw.consent?.voiceAssistanceEnabled ?? true,
      consentUpdatedAt: raw.consent?.consentUpdatedAt ?? new Date().toISOString(),
      consentRecordedBy: raw.consent?.consentRecordedBy ?? raw.caregiverName,
    },
    hospitalContext: raw.hospitalContext ?? {
      hospitalName: 'Community Geriatric Clinic',
      doctorName: 'Attending Clinician',
      department: 'Senior Care & Family Support',
      homeTransitionGuidance: 'Use calm voice guidance and short, enjoyable daily activities.',
    },
  };
}

export function loadProfiles(): ParticipantProfile[] {
  try {
    const raw = localStorage.getItem(PROFILES_KEY);
    if (!raw) return STARTER_PROFILES;
    const parsed = JSON.parse(raw) as ParticipantProfile[];
    return Array.isArray(parsed) && parsed.length > 0
      ? parsed.map(normalizeProfile)
      : STARTER_PROFILES;
  } catch {
    return STARTER_PROFILES;
  }
}

export function saveProfiles(profiles: ParticipantProfile[]): void {
  try {
    localStorage.setItem(PROFILES_KEY, JSON.stringify(profiles));
  } catch {
    // Ignore quota errors cleanly
  }
}

export function loadActiveProfileId(profiles: ParticipantProfile[]): string {
  try {
    const raw = localStorage.getItem(ACTIVE_PROFILE_KEY);
    if (raw && profiles.some((p) => p.id === raw)) return raw;
    return profiles[0]?.id ?? 'prof-asha';
  } catch {
    return profiles[0]?.id ?? 'prof-asha';
  }
}

export function saveActiveProfileId(id: string): void {
  try {
    localStorage.setItem(ACTIVE_PROFILE_KEY, id);
  } catch {
    // Ignore
  }
}

export function loadSessions(): EngagementSession[] {
  try {
    const raw = localStorage.getItem(SESSIONS_KEY);
    if (!raw) return STARTER_SESSIONS;
    const parsed = JSON.parse(raw) as EngagementSession[];
    return Array.isArray(parsed) ? parsed : STARTER_SESSIONS;
  } catch {
    return STARTER_SESSIONS;
  }
}

export function saveSessions(sessions: EngagementSession[]): void {
  try {
    localStorage.setItem(SESSIONS_KEY, JSON.stringify(sessions));
  } catch {
    // Ignore
  }
}

export function upsertLocalSession(session: EngagementSession): void {
  const existing = loadSessions();
  const filtered = existing.filter((s) => s.id !== session.id);
  saveSessions([session, ...filtered]);
}

export function loadAccessibilitySettings(): AccessibilitySettings {
  try {
    const raw = localStorage.getItem(ACCESSIBILITY_KEY);
    if (!raw) {
      return { largeText: false, highContrast: false, voiceRate: 'calm' };
    }
    return JSON.parse(raw) as AccessibilitySettings;
  } catch {
    return { largeText: false, highContrast: false, voiceRate: 'calm' };
  }
}

export function saveAccessibilitySettings(settings: AccessibilitySettings): void {
  try {
    localStorage.setItem(ACCESSIBILITY_KEY, JSON.stringify(settings));
  } catch {
    // Ignore
  }
}

export function resetAllLocalData(): void {
  try {
    localStorage.removeItem(PROFILES_KEY);
    localStorage.removeItem(ACTIVE_PROFILE_KEY);
    localStorage.removeItem(SESSIONS_KEY);
    localStorage.removeItem(ACCESSIBILITY_KEY);
  } catch {
    // Ignore
  }
}

function escapeCsvCell(value: string | number | undefined | null): string {
  const str = String(value ?? '');
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function exportSessionsToCsv(
  sessions: EngagementSession[],
  profile: ParticipantProfile
): void {
  const headers = [
    'Session ID',
    'Patient Name',
    'Date & Time (ISO)',
    'Activity Category',
    'Activity Title',
    'Language',
    'Duration (Seconds)',
    'Patient Mood',
    'Caregiver Comfort Rating',
    'Caregiver Observation',
    'Recommendation Rank',
  ];

  const rows = sessions.map((s) => [
    s.id,
    profile.displayName,
    s.startedAt,
    TRANSLATIONS.en.categoryNames[s.categoryId],
    s.activityTitle,
    s.languageUsed.toUpperCase(),
    s.durationSeconds,
    s.participantMood,
    s.caregiverComfort ?? 'Not yet logged',
    s.caregiverObservation ?? s.reflectionNote ?? '',
    s.recommendedRank ?? '',
  ]);

  const csvContent =
    [headers, ...rows].map((row) => row.map(escapeCsvCell).join(',')).join('\n') + '\n';

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute(
    'download',
    `luma_care_engagement_${profile.displayName.toLowerCase().replace(/\s+/g, '_')}.csv`
  );
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
