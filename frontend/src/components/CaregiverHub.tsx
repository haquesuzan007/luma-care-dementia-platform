import React, { useState } from 'react';
import {
  Copy,
  Check,
  Download,
  Fingerprint,
  Lock,
  MonitorSmartphone,
  Plus,
  Printer,
  QrCode,
  ShieldCheck,
  Share2,
  Trash2,
  Volume2,
} from 'lucide-react';
import {
  AbdmConsentLinkRecord,
  ActivityCategoryId,
  CareLinkRecord,
  CareLinkStatus,
  CaregiverComfortRating,
  EngagementSession,
  InterestTag,
  LanguageCode,
  ParticipantProfile,
  PatientQrBadgeRecord,
  RecommendationResult,
  ShareCodeRecord,
  TemporaryDoctorPassRecord,
} from '../types';
import { ALL_INTEREST_TAGS, ACTIVITY_CATEGORIES } from '../data/activities';
import { SUPPORTED_LANGUAGES, TRANSLATIONS } from '../data/translations';
import { exportSessionsToCsv } from '../utils/storage';
import { downloadPermanentBadgePng } from '../utils/badgeDownload';
import {
  getNeuralTtsSettings,
  getRegionalVoiceStatus,
  NEURAL_PROVIDER_LABELS,
  NeuralTtsProvider,
  NeuralTtsSettings,
  saveNeuralTtsSettings,
  speakText,
  subscribeVoicesChanged,
  useVoiceState,
} from '../utils/voice';
import { ElderInitialAvatar } from './CareIllustration';
import { EngagementVisualizations } from './EngagementVisualizations';
import { QrCodeCanvas } from './QrCodeCanvas';
import { ShareWithDoctorModal } from './ShareWithDoctorModal';
import { WhatWorksBestCard } from './WhatWorksBestCard';

interface CaregiverHubProps {
  profile: ParticipantProfile;
  sessions: EngagementSession[];
  recommendations: RecommendationResult[];
  careLinks: CareLinkRecord[];
  shareCodes: ShareCodeRecord[];
  qrBadges: PatientQrBadgeRecord[];
  tempDoctorPasses: TemporaryDoctorPassRecord[];
  abdmConsents: AbdmConsentLinkRecord[];
  hasBiometricPasskey: boolean;
  onUpdateProfile: (updated: ParticipantProfile) => void;
  onCreateProfile: (payload: { displayName: string; preferredLanguage: LanguageCode }) => void;
  onUpdateSessionFeedback: (
    sessionId: string,
    comfort: CaregiverComfortRating,
    observation: string,
    preComfortScore?: number,
    postComfortScore?: number
  ) => void;
  onGenerateShareCode: (profileId: string) => Promise<void>;
  onCreateTempDoctorPass: (profileId: string) => Promise<void>;
  onRevokeTempDoctorPass: (passId: string) => Promise<void>;
  onCreateAbdmConsent: (payload: {
    profileId: string;
    abhaNumber?: string;
    abhaAddress?: string;
    scopes: string[];
  }) => Promise<void>;
  onUpdateCareLinkStatus: (
    linkId: string,
    status: Extract<CareLinkStatus, 'approved' | 'declined' | 'revoked'>
  ) => Promise<void>;
  onStartKioskMode: (profileId: string) => Promise<void>;
  onEnableKeepSignedIn: (profileId: string) => Promise<void>;
  onRevokeKeepSignedIn: (profileId: string) => Promise<void>;
  onGenerateQrBadge: (profileId: string) => Promise<void>;
  onRevokeQrBadge: (profileId: string) => Promise<void>;
  onRegisterBiometric: (credentialId: string) => Promise<void>;
}

const COMFORT_LABELS: Record<CaregiverComfortRating, string> = {
  enjoyed: 'Enjoyed warmly',
  neutral: 'Calm / Neutral',
  needed_support: 'Needed gentle support',
  too_tiring: 'Felt too tiring',
};

export const CaregiverHub: React.FC<CaregiverHubProps> = ({
  profile,
  sessions,
  recommendations,
  careLinks,
  shareCodes,
  qrBadges,
  tempDoctorPasses,
  abdmConsents,
  hasBiometricPasskey,
  onUpdateProfile,
  onCreateProfile,
  onUpdateSessionFeedback,
  onGenerateShareCode,
  onCreateTempDoctorPass,
  onRevokeTempDoctorPass,
  onCreateAbdmConsent,
  onUpdateCareLinkStatus,
  onStartKioskMode,
  onEnableKeepSignedIn,
  onRevokeKeepSignedIn,
  onGenerateQrBadge,
  onRevokeQrBadge,
  onRegisterBiometric,
}) => {
  const tEn = TRANSLATIONS.en;
  const profileSessions = sessions
    .filter((s) => s.profileId === profile.id)
    .sort((a, b) => new Date(b.startedAt).getTime() - new Date(a.startedAt).getTime());

  const [categoryFilter, setCategoryFilter] = useState<'all' | ActivityCategoryId>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [editingSessionId, setEditingSessionId] = useState<string | null>(
    profileSessions[0]?.id ?? null
  );
  const [feedbackRating, setFeedbackRating] = useState<CaregiverComfortRating>('enjoyed');
  const [preComfortScore, setPreComfortScore] = useState<number>(3);
  const [postComfortScore, setPostComfortScore] = useState<number>(5);
  const [feedbackNote, setFeedbackNote] = useState('');
  const [feedbackSavedMsg, setFeedbackSavedMsg] = useState<string | null>(null);

  // Share with New Doctor Modal & ABHA ID Inputs
  const [showShareDoctorModal, setShowShareDoctorModal] = useState(false);
  const [abhaNumberInput, setAbhaNumberInput] = useState(profile.abhaNumber ?? '');
  const [abhaAddressInput, setAbhaAddressInput] = useState(profile.abhaAddress ?? '');
  const [abhaSavedMsg, setAbhaSavedMsg] = useState<string | null>(null);

  React.useEffect(() => {
    setAbhaNumberInput(profile.abhaNumber ?? '');
    setAbhaAddressInput(profile.abhaAddress ?? '');
    setAbhaSavedMsg(null);
  }, [profile.id, profile.abhaNumber, profile.abhaAddress]);

  // Add New Profile Drawer State
  const [showNewProfileForm, setShowNewProfileForm] = useState(false);
  const [newName, setNewName] = useState('');
  const [newCaregiver, setNewCaregiver] = useState('');
  const [newLang, setNewLang] = useState<LanguageCode>('en');

  const filteredSessions = profileSessions.filter((s) => {
    const matchesCat = categoryFilter === 'all' || s.categoryId === categoryFilter;
    const q = searchQuery.trim().toLowerCase();
    const matchesQuery =
      !q ||
      s.activityTitle.toLowerCase().includes(q) ||
      (s.caregiverObservation ?? '').toLowerCase().includes(q) ||
      (s.reflectionNote ?? '').toLowerCase().includes(q);
    return matchesCat && matchesQuery;
  });

  // Non-diagnostic engagement summary metrics
  const totalSessions = profileSessions.length;
  const totalMinutes = Math.round(
    profileSessions.reduce((acc, s) => acc + s.durationSeconds, 0) / 60
  );
  const enjoyedCount = profileSessions.filter(
    (s) =>
      s.caregiverComfort === 'enjoyed' ||
      s.participantMood === 'happy' ||
      s.participantMood === 'calm' ||
      s.participantMood === 'joyful' ||
      s.participantMood === 'peaceful'
  ).length;
  const topCategory = recommendations[0]?.categoryId;

  const toggleInterest = (tag: InterestTag) => {
    const exists = profile.interests.includes(tag);
    const next = exists
      ? profile.interests.filter((i) => i !== tag)
      : [...profile.interests, tag];
    onUpdateProfile({ ...profile, interests: next });
  };

  const handleSelectSessionForFeedback = (session: EngagementSession) => {
    setEditingSessionId(session.id);
    setFeedbackRating(session.caregiverComfort ?? 'enjoyed');
    setPreComfortScore(session.preComfortScore ?? 3);
    setPostComfortScore(session.postComfortScore ?? 4);
    setFeedbackNote(session.caregiverObservation ?? session.reflectionNote ?? '');
    setFeedbackSavedMsg(null);
  };

  const handleSaveFeedback = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingSessionId || !profile.consent.caregiverNotesAllowed) return;
    onUpdateSessionFeedback(
      editingSessionId,
      feedbackRating,
      feedbackNote.trim(),
      preComfortScore,
      postComfortScore
    );
    setFeedbackSavedMsg('Caregiver observation and pre/post comfort levels saved.');
  };

  const handleSaveAbha = () => {
    onUpdateProfile({
      ...profile,
      abhaNumber: abhaNumberInput.trim() || undefined,
      abhaAddress: abhaAddressInput.trim().toLowerCase() || undefined,
    });
    setAbhaSavedMsg('ABHA ID saved to patient profile.');
  };

  const [copiedCode, setCopiedCode] = useState(false);
  const [entryNotice, setEntryNotice] = useState<string | null>(null);
  const [entryError, setEntryError] = useState<string | null>(null);
  const [ttsSettings, setTtsSettings] = useState<NeuralTtsSettings>(() => getNeuralTtsSettings());
  const voiceState = useVoiceState();
  const isTestingVoiceLoading =
    voiceState.status === 'loading' && voiceState.activeSourceId === 'caregiver-test-voice';
  const [voiceStatus, setVoiceStatus] = useState(() =>
    getRegionalVoiceStatus(profile.preferredLanguage)
  );

  React.useEffect(() => {
    setVoiceStatus(getRegionalVoiceStatus(profile.preferredLanguage));
    return subscribeVoicesChanged(() => {
      setVoiceStatus(getRegionalVoiceStatus(profile.preferredLanguage));
    });
  }, [profile.preferredLanguage, ttsSettings.mode, ttsSettings.provider]);

  const updateTtsSettings = (next: NeuralTtsSettings) => {
    setTtsSettings(next);
    saveNeuralTtsSettings(next);
  };

  const activeShareCode = shareCodes.find((sc) => sc.profileId === profile.id && sc.active);
  const activeQrBadge = qrBadges.find((b) => b.profileId === profile.id && b.active);
  const activeTempPass = tempDoctorPasses.find((tp) => tp.profileId === profile.id && tp.active);
  const activeAbdmConsent = abdmConsents.find(
    (ac) => ac.profileId === profile.id && ac.status === 'active'
  );
  const doctorLinksForPatient = careLinks.filter((l) => l.profileId === profile.id);

  const handleAddProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    onCreateProfile({
      displayName: newName.trim(),
      preferredLanguage: newLang,
    });
    setNewName('');
    setNewCaregiver('');
    setShowNewProfileForm(false);
  };

  const handleCopyShareCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(true);
      window.setTimeout(() => setCopiedCode(false), 2000);
    } catch {
      // Ignore clipboard failure
    }
  };

  const handleEnrollBiometric = async () => {
    setEntryError(null);
    setEntryNotice(null);
    if (!window.PublicKeyCredential || !navigator.credentials) {
      setEntryError('Device biometric passkeys are not available in this browser. Caregiver password unlock remains active.');
      return;
    }

    try {
      const challenge = new Uint8Array(32);
      const userId = new Uint8Array(16);
      window.crypto.getRandomValues(challenge);
      window.crypto.getRandomValues(userId);

      const credential = (await navigator.credentials.create({
        publicKey: {
          challenge,
          rp: { name: 'LUMA CARE' },
          user: {
            id: userId,
            name: profile.caregiverName || 'caregiver',
            displayName: profile.caregiverName || 'LUMA CARE Caregiver',
          },
          pubKeyCredParams: [
            { type: 'public-key', alg: -7 },
            { type: 'public-key', alg: -257 },
          ],
          authenticatorSelection: {
            authenticatorAttachment: 'platform',
            residentKey: 'preferred',
            userVerification: 'required',
          },
          timeout: 45000,
        },
      })) as PublicKeyCredential | null;

      if (!credential?.id) {
        setEntryError('Biometric enrollment was cancelled.');
        return;
      }

      await onRegisterBiometric(credential.id);
      setEntryNotice('Device biometric unlock registered for exiting Kiosk Mode.');
    } catch {
      setEntryError('Biometric enrollment is blocked in this embedded window; password unlock works in all browsers.');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header & Top Action */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-stone-200 pb-6">
        <div className="space-y-1.5">
          <p className="text-sm font-medium text-teal-800">
            Caregiver Support &amp; Engagement Records · Non-Diagnostic
          </p>
          <div className="flex items-center gap-3">
            <ElderInitialAvatar name={profile.displayName} className="w-11 h-11 shrink-0" />
            <h1 className="text-2xl sm:text-3xl font-display font-bold text-stone-900">
              Caregiver Hub for {profile.displayName}
            </h1>
          </div>
          <p className="text-sm text-stone-600 max-w-2xl">
            Manage personal interests, set up passwordless Patient entry, review explainable activity suggestions, and export engagement logs. LUMA CARE never scores or infers cognitive decline.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setShowShareDoctorModal(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-teal-700 hover:bg-teal-800 text-white text-sm font-semibold rounded-lg cursor-pointer min-h-[42px] whitespace-nowrap shrink-0"
          >
            <Share2 className="w-4 h-4" />
            <span>Share with New Doctor</span>
          </button>
          <button
            type="button"
            onClick={() => void onStartKioskMode(profile.id)}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-amber-600 hover:bg-amber-700 text-white text-sm font-semibold rounded-lg cursor-pointer min-h-[42px] whitespace-nowrap shrink-0"
          >
            <Lock className="w-4 h-4" />
            <span>Start Patient Mode</span>
          </button>
          <button
            type="button"
            onClick={() => setShowNewProfileForm((v) => !v)}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-white border border-stone-300 hover:bg-[#FAF7F2] text-stone-900 text-sm font-medium rounded-lg cursor-pointer min-h-[42px] whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>New Profile</span>
          </button>
          <button
            type="button"
            onClick={() => exportSessionsToCsv(profileSessions, profile)}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-white border border-stone-300 hover:bg-[#FAF7F2] text-stone-900 text-sm font-medium rounded-lg cursor-pointer min-h-[42px] whitespace-nowrap shrink-0"
          >
            <Download className="w-4 h-4" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Create New Profile Form */}
      {showNewProfileForm && (
        <form
          onSubmit={handleAddProfile}
          className="bg-white border border-stone-200 rounded-xl p-6 grid grid-cols-1 sm:grid-cols-4 gap-4 items-end"
        >
          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1">
              Participant Name
            </label>
            <input
              type="text"
              required
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="e.g., Meenakshi Iyer"
              className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1">
              Caregiver Name
            </label>
            <input
              type="text"
              value={newCaregiver}
              onChange={(e) => setNewCaregiver(e.target.value)}
              placeholder="e.g., Arjun Iyer"
              className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1">
              Preferred Language
            </label>
            <select
              value={newLang}
              onChange={(e) => setNewLang(e.target.value as LanguageCode)}
              className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm bg-white"
            >
              {SUPPORTED_LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.englishName} ({l.nativeName})
                </option>
              ))}
            </select>
          </div>
          <div className="flex gap-2">
            <button
              type="submit"
              className="px-4 py-2 bg-teal-700 text-white text-sm font-medium rounded-lg hover:bg-teal-800 cursor-pointer"
            >
              Create
            </button>
            <button
              type="button"
              onClick={() => setShowNewProfileForm(false)}
              className="px-4 py-2 bg-[#F4EFE6] text-stone-700 text-sm font-medium rounded-lg hover:bg-slate-200 cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Non-Diagnostic Engagement Summary Strip (4 columns, tabular numerals) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-stone-200 rounded-xl p-5">
          <p className="text-xs font-medium text-stone-500">Logged Sessions</p>
          <p className="text-2xl font-display font-bold text-stone-900 tabular-nums mt-1">
            {totalSessions}
          </p>
          <p className="text-xs text-stone-500 mt-1">Consent-enabled records</p>
        </div>

        <div className="bg-white border border-stone-200 rounded-xl p-5">
          <p className="text-xs font-medium text-stone-500">Total Engagement Time</p>
          <p className="text-2xl font-display font-bold text-stone-900 tabular-nums mt-1">
            {totalMinutes} min
          </p>
          <p className="text-xs text-stone-500 mt-1">Unhurried participation</p>
        </div>

        <div className="bg-white border border-stone-200 rounded-xl p-5">
          <p className="text-xs font-medium text-stone-500">Calm / Joyful Sessions</p>
          <p className="text-2xl font-display font-bold text-teal-800 tabular-nums mt-1">
            {enjoyedCount} / {totalSessions}
          </p>
          <p className="text-xs text-stone-500 mt-1">Based on mood &amp; comfort</p>
        </div>

        <div className="bg-white border border-stone-200 rounded-xl p-5">
          <p className="text-xs font-medium text-stone-500">Current Top Suggestion</p>
          <p className="text-base font-display font-semibold text-stone-900 mt-1.5 truncate">
            {topCategory ? tEn.categoryNames[topCategory] : '—'}
          </p>
          <p className="text-xs text-stone-500 mt-1">Explainable rule-based rank #1</p>
        </div>
      </div>

      {/* Profile Personalisation & Consent Controls */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Personalised Profile & Interests */}
        <section className="lg:col-span-7 bg-white border border-stone-200 rounded-xl p-6 space-y-5">
          <div className="flex items-center justify-between gap-4 border-b border-stone-200/70 pb-3">
            <h2 className="text-lg font-display font-semibold text-stone-900">
              Profile Preferences &amp; Interests
            </h2>
            <span className="text-xs text-stone-500">
              Caregiver: {profile.caregiverName}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                Comfort Pace
              </label>
              <select
                value={profile.comfortPace}
                onChange={(e) =>
                  onUpdateProfile({
                    ...profile,
                    comfortPace: e.target.value as 'gentle' | 'moderate',
                  })
                }
                className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm bg-white"
              >
                <option value="gentle">Gentle &amp; Unhurried</option>
                <option value="moderate">Moderate Engagement</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                Pin Daily Focus Category (Optional)
              </label>
              <select
                value={profile.pinnedCategory ?? ''}
                onChange={(e) =>
                  onUpdateProfile({
                    ...profile,
                    pinnedCategory: (e.target.value || null) as ActivityCategoryId | null,
                  })
                }
                className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm bg-white"
              >
                <option value="">Automatic Rule-Based Order</option>
                {ACTIVITY_CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {tEn.categoryNames[c.id]}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <p className="text-xs font-semibold text-stone-700 mb-2">
              Personal Interests (Directly guides activity recommendations)
            </p>
            <div className="flex flex-wrap gap-2">
              {ALL_INTEREST_TAGS.map((tag) => {
                const selected = profile.interests.includes(tag);
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => toggleInterest(tag)}
                    aria-pressed={selected}
                    className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                      selected
                        ? 'bg-teal-700 text-white border-teal-700'
                        : 'bg-[#FAF7F2] text-stone-700 border-stone-200 hover:bg-[#F4EFE6]'
                    }`}
                  >
                    {tag}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pt-2 border-t border-stone-200/70 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-semibold text-stone-700">
                ABHA / ABDM Health ID (Optional)
              </p>
              {abhaSavedMsg && (
                <span className="text-xs font-medium text-teal-800">{abhaSavedMsg}</span>
              )}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end">
              <div className="sm:col-span-5">
                <label className="block text-xs text-stone-500 mb-1">
                  14-Digit ABHA Number
                </label>
                <input
                  type="text"
                  value={abhaNumberInput}
                  onChange={(e) => setAbhaNumberInput(e.target.value)}
                  placeholder="91-4283-7710-2045"
                  className="w-full rounded-lg border border-stone-300 px-3 py-1.5 text-sm font-mono bg-white"
                />
              </div>
              <div className="sm:col-span-5">
                <label className="block text-xs text-stone-500 mb-1">
                  ABHA Address (name@abdm)
                </label>
                <input
                  type="text"
                  value={abhaAddressInput}
                  onChange={(e) => setAbhaAddressInput(e.target.value)}
                  placeholder="ashadevi@abdm"
                  className="w-full rounded-lg border border-stone-300 px-3 py-1.5 text-sm bg-white"
                />
              </div>
              <div className="sm:col-span-2">
                <button
                  type="button"
                  onClick={handleSaveAbha}
                  className="w-full px-3 py-1.5 bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold rounded-lg cursor-pointer min-h-[34px]"
                >
                  Save
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Consent & Ethical Safeguards */}
        <section className="lg:col-span-5 bg-white border border-stone-200 rounded-xl p-6 flex flex-col justify-between gap-5">
          <div className="space-y-4">
            <div className="flex items-center gap-2 border-b border-stone-200/70 pb-3">
              <ShieldCheck className="w-5 h-5 text-teal-700 shrink-0" />
              <h2 className="text-lg font-display font-semibold text-stone-900">
                Consent &amp; Privacy Controls
              </h2>
            </div>

            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={profile.consent.sessionLoggingAllowed}
                onChange={(e) =>
                  onUpdateProfile({
                    ...profile,
                    consent: {
                      ...profile.consent,
                      sessionLoggingAllowed: e.target.checked,
                      consentUpdatedAt: new Date().toISOString(),
                    },
                  })
                }
                className="mt-1 h-4 w-4 accent-teal-700"
              />
              <span className="text-sm text-stone-700">
                <strong className="text-stone-900">Allow Engagement Session Logging</strong>
                <br />
                Saves completed activity categories, duration, and mood locally in browser storage.
              </span>
            </label>

            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={profile.consent.caregiverNotesAllowed}
                onChange={(e) =>
                  onUpdateProfile({
                    ...profile,
                    consent: {
                      ...profile.consent,
                      caregiverNotesAllowed: e.target.checked,
                      consentUpdatedAt: new Date().toISOString(),
                    },
                  })
                }
                className="mt-1 h-4 w-4 accent-teal-700"
              />
              <span className="text-sm text-stone-700">
                <strong className="text-stone-900">Allow Caregiver Observations</strong>
                <br />
                Permits recording comfort feedback and shared memories for personalisation.
              </span>
            </label>

            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={profile.consent.doctorSummaryAllowed}
                onChange={(e) =>
                  onUpdateProfile({
                    ...profile,
                    consent: {
                      ...profile.consent,
                      doctorSummaryAllowed: e.target.checked,
                      consentUpdatedAt: new Date().toISOString(),
                    },
                  })
                }
                className="mt-1 h-4 w-4 accent-teal-700"
              />
              <span className="text-sm text-stone-700">
                <strong className="text-stone-900">Share Comfort Summary with Hospital Doctor</strong>
                <br />
                Allows attending clinicians to view non-diagnostic mood and activity comfort notes.
              </span>
            </label>

            <p className="text-xs text-stone-500">
              Consent confirmed by: {profile.consent.consentRecordedBy}
            </p>
          </div>

          <div className="pt-3 border-t border-stone-200/70 flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs text-stone-600">
              Kiosk Unlock: Caregiver password {hasBiometricPasskey ? '+ Device Passkey enrolled' : 'active'}
            </span>
            <button
              type="button"
              onClick={() => void handleEnrollBiometric()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#F4EFE6] hover:bg-slate-200 text-slate-800 text-xs font-medium rounded-lg cursor-pointer"
            >
              <Fingerprint className="w-3.5 h-3.5 text-teal-700" />
              <span>{hasBiometricPasskey ? 'Update Device Biometric' : 'Add Biometric Unlock'}</span>
            </button>
          </div>
        </section>
      </div>

      {/* Multilingual Voice Engine & Neural TTS Readiness */}
      <section className="bg-white border border-stone-200 rounded-xl p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-200/70 pb-3">
          <div className="flex items-center gap-2">
            <Volume2 className="w-5 h-5 text-amber-700 shrink-0" />
            <div>
              <h2 className="text-lg font-display font-semibold text-stone-900">
                Multilingual Voice Engine &amp; Neural TTS Hook
              </h2>
              <p className="text-xs text-stone-600">
                Smart regional Indian voice selector (0.82x calm elder pacing with punctuation pauses) and Neural TTS audio stream hook.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              const bundle = TRANSLATIONS[profile.preferredLanguage];
              speakText(
                `${bundle.greetingPrefix}, ${profile.displayName} ${profile.preferredHonorific}. ${bundle.gentleSubtitle}`,
                profile.preferredLanguage,
                'calm',
                undefined,
                'caregiver-test-voice'
              );
            }}
            className={`inline-flex items-center gap-2 px-4 py-2 bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-900 text-xs font-semibold rounded-lg cursor-pointer ${
              isTestingVoiceLoading ? 'animate-pulse ring-2 ring-amber-400/70' : ''
            }`}
          >
            <Volume2
              className={`w-4 h-4 text-amber-700 ${
                isTestingVoiceLoading ? 'animate-pulse' : ''
              }`}
            />
            <span>Test Voice Greeting ({voiceStatus.locale})</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1.5">
              Voice Engine Mode
            </label>
            <select
              value={ttsSettings.mode}
              onChange={(e) =>
                updateTtsSettings({
                  ...ttsSettings,
                  mode: e.target.value === 'neural' ? 'neural' : 'browser',
                })
              }
              className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm bg-white"
            >
              <option value="browser">Browser Regional Voices (Web Speech 0.82x)</option>
              <option value="neural">Neural TTS Stream Ready (Fallback to Browser)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1.5">
              Neural TTS Provider Hook
            </label>
            <select
              value={ttsSettings.provider}
              onChange={(e) =>
                updateTtsSettings({
                  ...ttsSettings,
                  provider: e.target.value as NeuralTtsProvider,
                })
              }
              className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm bg-white"
            >
              {(Object.keys(NEURAL_PROVIDER_LABELS) as NeuralTtsProvider[]).map((key) => (
                <option key={key} value={key}>
                  {NEURAL_PROVIDER_LABELS[key]}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1.5">
              Neural Audio Stream Endpoint (Optional)
            </label>
            <input
              type="url"
              value={ttsSettings.endpointUrl}
              onChange={(e) =>
                updateTtsSettings({
                  ...ttsSettings,
                  endpointUrl: e.target.value,
                })
              }
              placeholder="/api/tts/neural (falls back cleanly if unset)"
              className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm bg-white"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          {voiceStatus.hasRegionalVoice ? (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-50 border border-teal-200 text-teal-900 font-medium">
              Matched voice for {voiceStatus.locale}: {voiceStatus.matchedVoiceName}
              {voiceStatus.isNaturalVoice ? ' (Natural/Vendor)' : ''}
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-900 font-medium">
              {voiceStatus.missingVoicePackLabel ??
                `Checking browser voice packs for ${voiceStatus.locale}...`}
            </span>
          )}
          <span className="text-stone-500">
            Active Neural hook: {NEURAL_PROVIDER_LABELS[ttsSettings.provider]} ({ttsSettings.mode === 'neural' ? 'Enabled' : 'Standby'})
          </span>
        </div>
      </section>

      {/* Zero-Memory Patient Authentication Setup */}
      <section className="bg-white border border-stone-200 rounded-xl p-6 space-y-5">
        <div className="border-b border-stone-200/70 pb-3">
          <h2 className="text-lg font-display font-semibold text-stone-900">
            Zero-Memory Patient Entry (No Passwords or PINs Required)
          </h2>
          <p className="text-xs text-stone-600 mt-0.5">
            Set up effortless entry for {profile.displayName} so they never need to remember a PIN or password.
          </p>
        </div>

        {(entryNotice || entryError) && (
          <div
            className={`rounded-lg border px-4 py-2.5 text-xs font-medium ${
              entryError
                ? 'bg-red-50 border-red-200 text-red-700'
                : 'bg-teal-50 border-teal-200 text-teal-800'
            }`}
          >
            {entryError || entryNotice}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* Method 1: Persistent Device Token */}
          <div className="bg-[#FAF7F2] border border-stone-200 rounded-xl p-5 flex flex-col justify-between gap-4">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-stone-900 font-semibold text-sm">
                <MonitorSmartphone className="w-4 h-4 text-teal-700 shrink-0" />
                <span>1. Keep Signed In (Dedicated Tablet)</span>
              </div>
              <p className="text-xs text-stone-600 leading-relaxed">
                Set up this device once so {profile.displayName} opens directly into their calm Patient screen for 30 days via a revocable server-signed device cookie.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => void onEnableKeepSignedIn(profile.id)}
                className="px-3.5 py-2 bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold rounded-lg cursor-pointer"
              >
                Keep This Device Signed In
              </button>
              <button
                type="button"
                onClick={async () => {
                  await onRevokeKeepSignedIn(profile.id);
                  setEntryNotice('All previously saved patient device sessions were revoked.');
                }}
                className="px-3 py-2 bg-white border border-stone-300 hover:bg-[#F4EFE6] text-stone-700 text-xs font-medium rounded-lg cursor-pointer"
              >
                Revoke Saved Devices
              </button>
            </div>
          </div>

          {/* Method 2: Caregiver-Launched Kiosk Mode */}
          <div className="bg-[#FAF7F2] border border-stone-200 rounded-xl p-5 flex flex-col justify-between gap-4">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-stone-900 font-semibold text-sm">
                <Lock className="w-4 h-4 text-teal-700 shrink-0" />
                <span>2. Caregiver Kiosk Mode Lock</span>
              </div>
              <p className="text-xs text-stone-600 leading-relaxed">
                Locks this screen into Patient View (even across browser refreshes). Returning to Caregiver Hub requires your Caregiver password or enrolled biometric passkey.
              </p>
            </div>
            <div>
              <button
                type="button"
                onClick={() => void onStartKioskMode(profile.id)}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-lg cursor-pointer"
              >
                <Lock className="w-3.5 h-3.5" />
                <span>Start Patient Mode Now</span>
              </button>
            </div>
          </div>

          {/* Method 3: Permanent Lifelong Visual / QR Quick-Login Badge */}
          <div className="bg-[#FAF7F2] border border-stone-200 rounded-xl p-5 flex flex-col justify-between gap-4">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-stone-900 font-semibold text-sm">
                <QrCode className="w-4 h-4 text-teal-700 shrink-0" />
                <span>3. Permanent Lifelong QR Badge</span>
              </div>
              <p className="text-xs text-stone-600 leading-relaxed">
                Lifelong ID card tied to {profile.displayName}. Download or print once for bedside or shared tablet entry without passwords.
              </p>
            </div>

            {activeQrBadge ? (
              <div className="bg-white border border-stone-200 rounded-lg p-3 space-y-2.5">
                <div className="flex items-center gap-3">
                  <QrCodeCanvas value={activeQrBadge.qrPayload} size={84} />
                  <div className="min-w-0 flex-1 space-y-1">
                    <p className="text-xs font-semibold text-stone-900 truncate">
                      {activeQrBadge.patientName}
                    </p>
                    <p className="text-xs font-mono font-bold text-teal-800">
                      {activeQrBadge.code}
                    </p>
                    <p className="text-[11px] text-stone-500">
                      {profile.abhaAddress
                        ? `ABHA: ${profile.abhaAddress}`
                        : profile.abhaNumber
                        ? `ABHA: ${profile.abhaNumber}`
                        : 'Permanent Lifelong ID'}
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-1.5 pt-1 border-t border-stone-100">
                  <button
                    type="button"
                    onClick={() => void downloadPermanentBadgePng(activeQrBadge, profile)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold rounded-md cursor-pointer"
                  >
                    <Download className="w-3 h-3" />
                    <span>Download / Print Permanent Badge</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-[#F4EFE6] hover:bg-stone-200 text-stone-800 text-xs font-medium rounded-md cursor-pointer"
                  >
                    <Printer className="w-3 h-3" />
                    <span>Print Page</span>
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      await onRevokeQrBadge(profile.id);
                      setEntryNotice('Patient QR badge revoked. You can re-issue a permanent badge anytime.');
                    }}
                    className="inline-flex items-center gap-1 px-2 py-1.5 bg-white border border-red-200 text-red-700 hover:bg-red-50 text-xs font-medium rounded-md cursor-pointer"
                  >
                    <Trash2 className="w-3 h-3" />
                    <span>Revoke</span>
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={async () => {
                  await onGenerateQrBadge(profile.id);
                  setEntryNotice(`Permanent Lifelong QR badge restored for ${profile.displayName}.`);
                }}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold rounded-lg cursor-pointer"
              >
                <QrCode className="w-3.5 h-3.5" />
                <span>Restore Permanent QR Badge</span>
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Explainable "What Works Best" Wellness Affinity Ranking */}
      <WhatWorksBestCard
        profile={profile}
        sessions={sessions}
        audience="caregiver"
      />

      {/* Interactive Recharts Visualizations (30-Day Consistency, Category Affinity Donut, Comfort Trend) */}
      <EngagementVisualizations
        profile={profile}
        sessions={sessions}
        audience="caregiver"
      />

      {/* Consent-Based Patient Share Code & Hospital Doctor Access (care_links) */}
      <section className="bg-white border border-stone-200 rounded-xl p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-stone-200/70 pb-3">
          <div>
            <h2 className="text-lg font-display font-semibold text-stone-900">
              Hospital Doctor Access &amp; Patient Share Code
            </h2>
            <p className="text-xs text-stone-600 mt-0.5">
              Share records via ABDM / ABHA consent link, a 2-hour temporary OPD pass, a 1-page printable summary, or a standard 24h Share Code.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowShareDoctorModal(true)}
              className="inline-flex items-center gap-2 px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white text-sm font-semibold rounded-lg cursor-pointer min-h-[40px]"
            >
              <Share2 className="w-4 h-4" />
              <span>Share with New Doctor</span>
            </button>
            <button
              type="button"
              onClick={() => void onGenerateShareCode(profile.id)}
              className="inline-flex items-center gap-2 px-4 py-2 bg-teal-700 hover:bg-teal-800 text-white text-sm font-medium rounded-lg cursor-pointer min-h-[40px]"
            >
              <QrCode className="w-4 h-4" />
              <span>{activeShareCode ? 'New 24h Share Code' : 'Generate 24h Share Code'}</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 bg-[#FAF7F2] border border-stone-200 rounded-xl p-5 flex flex-col sm:flex-row items-center gap-5">
            {activeShareCode ? (
              <>
                <QrCodeCanvas value={activeShareCode.code} size={136} />
                <div className="space-y-2 text-center sm:text-left">
                  <p className="text-xs font-medium text-stone-500">Active Share Code (24h)</p>
                  <p className="text-xl font-mono font-bold text-stone-900 tracking-wider">
                    {activeShareCode.code}
                  </p>
                  <button
                    type="button"
                    onClick={() => void handleCopyShareCode(activeShareCode.code)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-stone-300 rounded-lg text-xs font-medium text-slate-800 hover:bg-[#F4EFE6] cursor-pointer"
                  >
                    {copiedCode ? <Check className="w-3.5 h-3.5 text-teal-700" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedCode ? 'Copied Code' : 'Copy Code'}</span>
                  </button>
                </div>
              </>
            ) : (
              <p className="text-sm text-stone-600">
                No active Share Code right now. Click &ldquo;Generate Share Code &amp; QR&rdquo; when introducing {profile.displayName} to a hospital doctor.
              </p>
            )}
          </div>

          <div className="lg:col-span-7 space-y-3">
            <h3 className="text-sm font-semibold text-stone-900">
              Linked Hospital Doctors ({doctorLinksForPatient.length})
            </h3>
            {doctorLinksForPatient.length === 0 ? (
              <p className="text-sm text-stone-500 border border-stone-200 rounded-xl p-4">
                No hospital doctors have requested access yet. Share your code above with an attending doctor to receive their read-only access request here.
              </p>
            ) : (
              <div className="divide-y divide-slate-100 border border-stone-200 rounded-xl">
                {doctorLinksForPatient.map((link) => (
                  <div
                    key={link.id}
                    className="p-4 flex flex-wrap items-center justify-between gap-3"
                  >
                    <div>
                      <div className="text-sm font-semibold text-stone-900">
                        {link.doctorName ?? 'Hospital Doctor'} · {link.hospitalName ?? 'Clinic'}
                      </div>
                      <div className="text-xs text-stone-500 mt-0.5">
                        Status: <span className="font-semibold capitalize text-slate-800">{link.status}</span> · Read-only engagement records
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      {link.status === 'pending' && (
                        <>
                          <button
                            type="button"
                            onClick={() => void onUpdateCareLinkStatus(link.id, 'approved')}
                            className="px-3 py-1.5 bg-teal-700 hover:bg-teal-800 text-white text-xs font-medium rounded-lg cursor-pointer"
                          >
                            Approve Read-Only
                          </button>
                          <button
                            type="button"
                            onClick={() => void onUpdateCareLinkStatus(link.id, 'declined')}
                            className="px-3 py-1.5 bg-[#F4EFE6] hover:bg-slate-200 text-stone-700 text-xs font-medium rounded-lg cursor-pointer"
                          >
                            Decline
                          </button>
                        </>
                      )}
                      {link.status === 'approved' && (
                        <button
                          type="button"
                          onClick={() => void onUpdateCareLinkStatus(link.id, 'revoked')}
                          className="px-3 py-1.5 bg-white border border-red-300 text-red-700 hover:bg-red-50 text-xs font-medium rounded-lg cursor-pointer"
                        >
                          Revoke Access
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Explainable Recommendation Inspector */}
      <section className="bg-white border border-stone-200 rounded-xl p-6 space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-stone-200/70 pb-3">
          <h2 className="text-lg font-display font-semibold text-stone-900">
            Explainable Recommendation Inspector
          </h2>
          <span className="text-xs text-stone-500">
            Deterministic rule transparency · Updates live when interests or comfort feedback change
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-stone-200 text-xs text-stone-500">
                <th className="py-2.5 pr-4 font-semibold">Rank</th>
                <th className="py-2.5 pr-4 font-semibold">Activity Category</th>
                <th className="py-2.5 pr-4 font-semibold">Rule Score</th>
                <th className="py-2.5 font-semibold">Plain-Language Reason</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {recommendations.map((rec) => (
                <tr key={rec.categoryId} className="hover:bg-[#FAF7F2]">
                  <td className="py-3 pr-4 tabular-nums font-mono font-semibold text-stone-900">
                    #{rec.rank}
                  </td>
                  <td className="py-3 pr-4 font-medium text-stone-900">
                    {tEn.categoryNames[rec.categoryId]}
                  </td>
                  <td className="py-3 pr-4 tabular-nums font-mono text-teal-800">
                    {rec.totalScore} / {rec.maxPossibleScore}
                  </td>
                  <td className="py-3 text-stone-600">{rec.plainLanguageExplanation}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Session History & Caregiver Feedback */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-8 bg-white border border-stone-200 rounded-xl p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-200/70 pb-3">
            <h2 className="text-lg font-display font-semibold text-stone-900">
              Engagement Session History
            </h2>
            <div className="flex flex-wrap items-center gap-2">
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search notes or activity..."
                className="rounded-lg border border-stone-300 px-3 py-1.5 text-sm"
              />
              <select
                value={categoryFilter}
                onChange={(e) =>
                  setCategoryFilter(e.target.value as 'all' | ActivityCategoryId)
                }
                className="rounded-lg border border-stone-300 px-3 py-1.5 text-sm bg-white"
              >
                <option value="all">All Categories</option>
                {ACTIVITY_CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {tEn.categoryNames[c.id]}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {filteredSessions.length === 0 ? (
            <div className="py-8 text-center text-sm text-stone-500">
              No engagement sessions match your current filter. Complete an activity in Individual View to log a session.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-stone-200 text-xs text-stone-500">
                    <th className="py-2.5 pr-3 font-semibold">Date</th>
                    <th className="py-2.5 pr-3 font-semibold">Activity</th>
                    <th className="py-2.5 pr-3 font-semibold">Lang</th>
                    <th className="py-2.5 pr-3 font-semibold text-right">Duration</th>
                    <th className="py-2.5 pr-3 font-semibold">Mood</th>
                    <th className="py-2.5 pr-3 font-semibold">Caregiver Comfort</th>
                    <th className="py-2.5 font-semibold text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredSessions.map((s) => {
                    const mins = Math.floor(s.durationSeconds / 60);
                    const secs = s.durationSeconds % 60;
                    const isSelected = editingSessionId === s.id;
                    return (
                      <tr
                        key={s.id}
                        className={isSelected ? 'bg-teal-50/60' : 'hover:bg-[#FAF7F2]'}
                      >
                        <td className="py-3 pr-3 tabular-nums text-stone-600 whitespace-nowrap">
                          {new Date(s.startedAt).toLocaleDateString()}
                        </td>
                        <td className="py-3 pr-3 font-medium text-stone-900">
                          {tEn.categoryNames[s.categoryId]}
                        </td>
                        <td className="py-3 pr-3 uppercase font-mono text-xs text-stone-600">
                          {s.languageUsed}
                        </td>
                        <td className="py-3 pr-3 tabular-nums font-mono text-right text-stone-700">
                          {mins}:{String(secs).padStart(2, '0')}
                        </td>
                        <td className="py-3 pr-3 capitalize text-stone-700">
                          {s.participantMood}
                        </td>
                        <td className="py-3 pr-3 text-stone-700">
                          {s.caregiverComfort ? COMFORT_LABELS[s.caregiverComfort] : 'Pending'}
                        </td>
                        <td className="py-3 text-right">
                          <button
                            type="button"
                            onClick={() => handleSelectSessionForFeedback(s)}
                            className="text-xs font-semibold text-teal-800 hover:underline cursor-pointer"
                          >
                            Log Feedback
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Caregiver Observation Form */}
        <section className="lg:col-span-4 bg-white border border-stone-200 rounded-xl p-6 space-y-4">
          <h2 className="text-lg font-display font-semibold text-stone-900 border-b border-stone-200/70 pb-3">
            Caregiver Comfort Feedback
          </h2>

          {!profile.consent.caregiverNotesAllowed ? (
            <p className="text-sm text-amber-800 bg-amber-50 border border-amber-200 rounded-lg p-3">
              Caregiver notes are currently disabled in Consent Settings.
            </p>
          ) : !editingSessionId ? (
            <p className="text-sm text-stone-500">
              Select any session row on the left to record a comfort rating and observation.
            </p>
          ) : (
            <form onSubmit={handleSaveFeedback} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                  Observed Comfort Level
                </label>
                <select
                  value={feedbackRating}
                  onChange={(e) =>
                    setFeedbackRating(e.target.value as CaregiverComfortRating)
                  }
                  className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm bg-white"
                >
                  <option value="enjoyed">Enjoyed warmly</option>
                  <option value="neutral">Calm / Neutral</option>
                  <option value="needed_support">Needed gentle support</option>
                  <option value="too_tiring">Felt too tiring</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">
                    Pre-Session Comfort
                  </label>
                  <select
                    value={preComfortScore}
                    onChange={(e) => setPreComfortScore(Number(e.target.value))}
                    className="w-full rounded-lg border border-stone-300 px-2.5 py-1.5 text-xs bg-white"
                  >
                    <option value={1}>1 · Tired / Low</option>
                    <option value={2}>2 · Unsettled</option>
                    <option value={3}>3 · Calm</option>
                    <option value={4}>4 · Settled</option>
                    <option value={5}>5 · Joyful</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">
                    Post-Session Comfort
                  </label>
                  <select
                    value={postComfortScore}
                    onChange={(e) => setPostComfortScore(Number(e.target.value))}
                    className="w-full rounded-lg border border-stone-300 px-2.5 py-1.5 text-xs bg-white"
                  >
                    <option value={1}>1 · Tired / Low</option>
                    <option value={2}>2 · Unsettled</option>
                    <option value={3}>3 · Calm</option>
                    <option value={4}>4 · Settled</option>
                    <option value={5}>5 · Joyful</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                  Caregiver Observation Note
                </label>
                <textarea
                  rows={4}
                  value={feedbackNote}
                  onChange={(e) => setFeedbackNote(e.target.value)}
                  placeholder="Note what brought comfort, preferred time of day, or voice clarity..."
                  className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm text-stone-900"
                />
              </div>

              {feedbackSavedMsg && (
                <p className="text-xs font-medium text-teal-800 bg-teal-50 border border-teal-200 rounded-lg px-3 py-2">
                  {feedbackSavedMsg}
                </p>
              )}

              <button
                type="submit"
                className="w-full py-2.5 bg-teal-700 hover:bg-teal-800 text-white text-sm font-semibold rounded-lg cursor-pointer"
              >
                Save Observation
              </button>
            </form>
          )}
        </section>
      </div>

      {showShareDoctorModal && (
        <ShareWithDoctorModal
          profile={profile}
          sessions={sessions}
          recommendations={recommendations}
          activeTempPass={activeTempPass}
          activeAbdmConsent={activeAbdmConsent}
          onCreateTempPass={onCreateTempDoctorPass}
          onRevokeTempPass={onRevokeTempDoctorPass}
          onCreateAbdmConsent={onCreateAbdmConsent}
          onClose={() => setShowShareDoctorModal(false)}
        />
      )}
    </div>
  );
};
