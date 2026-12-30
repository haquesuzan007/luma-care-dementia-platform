import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AbdmConsentLinkRecord,
  AccessibilitySettings,
  ActivityCategoryId,
  AppView,
  AuthUser,
  CareLinkRecord,
  CareLinkStatus,
  CaregiverComfortRating,
  EngagementSession,
  LanguageCode,
  ParticipantMood,
  ParticipantProfile,
  PatientQrBadgeRecord,
  ShareCodeRecord,
  TemporaryDoctorPassRecord,
  TimeOfDayBucket,
} from './types';
import { TRANSLATIONS } from './data/translations';
import { getExplainableRecommendations } from './engine/recommender';
import {
  loadAccessibilitySettings,
  saveAccessibilitySettings,
  upsertLocalSession,
} from './utils/storage';
import {
  createAbdmConsentLink,
  createEngagementSession,
  createPatientProfile,
  createTempDoctorPass,
  enablePersistentPatientDevice,
  enterKioskPatientMode,
  fetchWorkspace,
  generatePatientQrBadge,
  generateShareCode,
  logoutAccount,
  registerBiometricPasskey,
  requestDoctorAccessByCode,
  restoreSession,
  revokePatientQrBadge,
  revokePersistentPatientDevices,
  revokeTempDoctorPass,
  submitCaregiverFeedback,
  updateDoctorCareLinkStatus,
  updatePatientProfile,
} from './utils/api';
import { speakText, stopSpeaking, useVoiceState } from './utils/voice';
import { TopBar } from './components/TopBar';
import { WorkspaceToolbar } from './components/WorkspaceToolbar';
import { AuthGate } from './components/AuthGate';
import { KioskExitModal } from './components/KioskExitModal';
import { IndividualView } from './components/IndividualView';
import { CaregiverHub } from './components/CaregiverHub';
import { DoctorView } from './components/DoctorView';
import { ArchitectureView } from './components/ArchitectureView';
import { AcademicReportView } from './components/AcademicReportView';

function defaultViewForRole(role: AuthUser['role'], kioskLocked?: boolean): AppView {
  if (kioskLocked || role === 'patient') return 'patient';
  if (role === 'doctor') return 'doctor';
  if (role === 'caregiver') return 'caregiver';
  return 'patient';
}

export default function App() {
  const [authChecking, setAuthChecking] = useState(true);
  const [authUser, setAuthUser] = useState<AuthUser | null>(null);
  const [profiles, setProfiles] = useState<ParticipantProfile[]>([]);
  const [activeProfileId, setActiveProfileId] = useState<string>('');
  const [sessions, setSessions] = useState<EngagementSession[]>([]);
  const [careLinks, setCareLinks] = useState<CareLinkRecord[]>([]);
  const [shareCodes, setShareCodes] = useState<ShareCodeRecord[]>([]);
  const [qrBadges, setQrBadges] = useState<PatientQrBadgeRecord[]>([]);
  const [tempDoctorPasses, setTempDoctorPasses] = useState<TemporaryDoctorPassRecord[]>([]);
  const [abdmConsents, setAbdmConsents] = useState<AbdmConsentLinkRecord[]>([]);
  const [hasBiometricPasskey, setHasBiometricPasskey] = useState(false);
  const [showKioskExitModal, setShowKioskExitModal] = useState(false);

  const [accessibility, setAccessibility] = useState<AccessibilitySettings>(() =>
    loadAccessibilitySettings()
  );

  const activeProfile = useMemo(
    () => profiles.find((p) => p.id === activeProfileId) ?? profiles[0] ?? null,
    [profiles, activeProfileId]
  );

  const [activeView, setActiveView] = useState<AppView>('patient');
  const [language, setLanguage] = useState<LanguageCode>('en');
  const [isSpeaking, setIsSpeaking] = useState(false);
  const voiceState = useVoiceState();
  const isVoiceActive = isSpeaking || voiceState.status !== 'idle';

  const syncWorkspace = useCallback(async (preferredProfileId?: string) => {
    const ws = await fetchWorkspace();
    setAuthUser(ws.user);
    setProfiles(ws.profiles);
    setSessions(ws.sessions);
    setCareLinks(ws.careLinks);
    setShareCodes(ws.shareCodes);
    setQrBadges(ws.qrBadges);
    setTempDoctorPasses(ws.tempDoctorPasses ?? []);
    setAbdmConsents(ws.abdmConsents ?? []);
    setHasBiometricPasskey(ws.hasBiometricPasskey);

    const nextProfile =
      ws.profiles.find((p) => p.id === preferredProfileId) ?? ws.profiles[0];
    if (nextProfile) {
      setActiveProfileId(nextProfile.id);
      setLanguage(nextProfile.preferredLanguage);
    } else {
      setActiveProfileId('');
    }
  }, []);

  useEffect(() => {
    let mounted = true;
    void (async () => {
      const restored = await restoreSession();
      if (!mounted) return;
      if (restored) {
        await syncWorkspace();
        if (mounted) {
          setActiveView(defaultViewForRole(restored.user.role, restored.user.kioskLocked));
        }
      }
      if (mounted) setAuthChecking(false);
    })();
    return () => {
      mounted = false;
    };
  }, [syncWorkspace]);

  useEffect(() => {
    saveAccessibilitySettings(accessibility);
    const root = document.documentElement;
    root.classList.toggle('luma-large-text', accessibility.largeText);
    root.classList.toggle('luma-high-contrast', accessibility.highContrast);
  }, [accessibility]);

  const recommendations = useMemo(
    () => (activeProfile ? getExplainableRecommendations(activeProfile, sessions, language) : []),
    [activeProfile, sessions, language]
  );

  const handleAuthenticated = async (user: AuthUser) => {
    setAuthUser(user);
    setActiveView(defaultViewForRole(user.role, user.kioskLocked));
    await syncWorkspace();
  };

  const handleSignOut = async () => {
    stopSpeaking();
    setIsSpeaking(false);
    await logoutAccount();
    setAuthUser(null);
    setProfiles([]);
    setSessions([]);
    setCareLinks([]);
    setShareCodes([]);
    setQrBadges([]);
    setHasBiometricPasskey(false);
    setShowKioskExitModal(false);
    setActiveProfileId('');
  };

  const handleSelectProfile = (id: string) => {
    setActiveProfileId(id);
    const next = profiles.find((p) => p.id === id);
    if (next) {
      setLanguage(next.preferredLanguage);
    }
    stopSpeaking();
    setIsSpeaking(false);
  };

  const handleChangeLanguage = async (lang: LanguageCode) => {
    setLanguage(lang);
    stopSpeaking();
    setIsSpeaking(false);
    if (activeProfile && authUser?.role !== 'doctor') {
      const res = await updatePatientProfile(activeProfile.id, {
        preferredLanguage: lang,
      });
      setProfiles((prev) =>
        prev.map((p) => (p.id === res.profile.id ? res.profile : p))
      );
    }
  };

  const handleToggleVoiceRead = () => {
    if (isVoiceActive) {
      stopSpeaking();
      setIsSpeaking(false);
      return;
    }

    const t = TRANSLATIONS[language];
    let textToSpeak = '';
    if (activeView === 'patient' && activeProfile) {
      const top = recommendations[0];
      textToSpeak = `${t.greetingPrefix}, ${activeProfile.displayName}. ${t.gentleSubtitle} ${
        top
          ? `${t.chosenForTodayTitle}: ${t.categoryNames[top.categoryId]}. ${top.plainLanguageExplanation}`
          : ''
      }`;
    } else if (activeView === 'caregiver' && activeProfile) {
      textToSpeak = `Caregiver Hub for ${activeProfile.displayName}. Manage interests, zero-memory patient sign-in, patient share codes for doctors, comfort notes, and CSV records.`;
    } else if (activeView === 'doctor') {
      textToSpeak = activeProfile
        ? `Doctor Hospital View for ${activeProfile.displayName}. Review consented read-only comfort summaries and write transition guidance.`
        : 'Doctor Hospital View. Enter a Patient Share Code from a family caregiver to request read-only access.';
    } else if (activeView === 'architecture') {
      textToSpeak =
        'LUMA CARE System Architecture Blueprint covering L1 conceptual, L2 modules, L3 technical cloud roadmap, PostgreSQL schema, data flows, FastAPI specifications, and privacy safeguards.';
    } else {
      textToSpeak =
        'LUMA CARE Academic Research Dossier covering abstract, literature review, methodology, prototype outcomes, and future evaluation plan.';
    }

    setIsSpeaking(true);
    speakText(
      textToSpeak,
      language,
      accessibility.voiceRate,
      () => setIsSpeaking(false),
      'topbar'
    );
  };

  const handleLogSession = async (payload: {
    categoryId: ActivityCategoryId;
    activityTitle: string;
    durationSeconds: number;
    mood: ParticipantMood;
    reflectionNote: string;
    recommendedRank: number;
    positiveTaps?: number;
    timeOfDay?: TimeOfDayBucket;
    moodAfter?: ParticipantMood;
    isPartial?: boolean;
  }) => {
    if (!activeProfile || !activeProfile.consent.sessionLoggingAllowed) return;
    const optimisticId = `local-${Date.now()}`;
    const optimisticSession: EngagementSession = {
      id: optimisticId,
      profileId: activeProfile.id,
      categoryId: payload.categoryId,
      activityTitle: payload.activityTitle,
      languageUsed: language,
      startedAt: new Date().toISOString(),
      durationSeconds: payload.durationSeconds,
      participantMood: payload.mood,
      reflectionNote: payload.reflectionNote || undefined,
      preComfortScore: 3,
      postComfortScore:
        payload.mood === 'happy' || payload.mood === 'joyful'
          ? 5
          : payload.mood === 'calm' || payload.mood === 'peaceful' || payload.mood === 'curious'
          ? 4
          : payload.mood === 'not_good'
          ? 1
          : 2,
      recommendedRank: payload.recommendedRank,
      positiveTaps: payload.positiveTaps ?? 0,
      timeOfDay: payload.timeOfDay,
      moodAfter: payload.moodAfter ?? payload.mood,
      isPartial: payload.isPartial,
    };
    upsertLocalSession(optimisticSession);

    try {
      const res = await createEngagementSession({
        profileId: activeProfile.id,
        categoryId: payload.categoryId,
        activityTitle: payload.activityTitle,
        languageUsed: language,
        durationSeconds: payload.durationSeconds,
        participantMood: payload.mood,
        reflectionNote: payload.reflectionNote || undefined,
        recommendedRank: payload.recommendedRank,
        positiveTaps: payload.positiveTaps,
        timeOfDay: payload.timeOfDay,
        moodAfter: payload.moodAfter ?? payload.mood,
        isPartial: payload.isPartial,
      });
      upsertLocalSession(res.session);
      setSessions((prev) => [res.session, ...prev.filter((s) => s.id !== res.session.id)]);
    } catch {
      setSessions((prev) => [optimisticSession, ...prev]);
    }
  };

  const handleUpdateProfile = async (updated: ParticipantProfile) => {
    const res = await updatePatientProfile(updated.id, updated);
    setProfiles((prev) => prev.map((p) => (p.id === res.profile.id ? res.profile : p)));
  };

  const handleCreateProfile = async (payload: {
    displayName: string;
    preferredLanguage: LanguageCode;
  }) => {
    const res = await createPatientProfile(payload);
    await syncWorkspace(res.profile.id);
  };

  const handleUpdateSessionFeedback = async (
    sessionId: string,
    comfort: CaregiverComfortRating,
    observation: string,
    preComfortScore?: number,
    postComfortScore?: number
  ) => {
    const res = await submitCaregiverFeedback(
      sessionId,
      comfort,
      observation,
      preComfortScore,
      postComfortScore
    );
    setSessions((prev) => prev.map((s) => (s.id === res.session.id ? res.session : s)));
  };

  const handleGenerateShareCode = async (profileId: string) => {
    await generateShareCode(profileId);
    await syncWorkspace(profileId);
  };

  const handleCreateTempDoctorPass = async (profileId: string) => {
    await createTempDoctorPass(profileId);
    await syncWorkspace(profileId);
  };

  const handleRevokeTempDoctorPass = async (passId: string) => {
    await revokeTempDoctorPass(passId);
    await syncWorkspace(activeProfileId);
  };

  const handleCreateAbdmConsent = async (payload: {
    profileId: string;
    abhaNumber?: string;
    abhaAddress?: string;
    scopes: string[];
  }) => {
    await createAbdmConsentLink(payload);
    await syncWorkspace(payload.profileId);
  };

  const handleUpdateCareLinkStatus = async (
    linkId: string,
    status: Extract<CareLinkStatus, 'approved' | 'declined' | 'revoked'>
  ) => {
    await updateDoctorCareLinkStatus(linkId, status);
    await syncWorkspace(activeProfileId);
  };

  const handleStartKioskMode = async (profileId: string) => {
    stopSpeaking();
    setIsSpeaking(false);
    const res = await enterKioskPatientMode(profileId);
    setAuthUser(res.user);
    setActiveView('patient');
    await syncWorkspace(profileId);
  };

  const handleKioskUnlocked = async (user: AuthUser) => {
    setShowKioskExitModal(false);
    setAuthUser(user);
    setActiveView(defaultViewForRole(user.role, false));
    await syncWorkspace(activeProfileId);
  };

  const handleEnableKeepSignedIn = async (profileId: string) => {
    stopSpeaking();
    setIsSpeaking(false);
    const res = await enablePersistentPatientDevice(profileId);
    setAuthUser(res.user);
    setActiveView('patient');
    await syncWorkspace(profileId);
  };

  const handleRevokeKeepSignedIn = async (profileId: string) => {
    await revokePersistentPatientDevices(profileId);
    await syncWorkspace(profileId);
  };

  const handleGenerateQrBadge = async (profileId: string) => {
    await generatePatientQrBadge(profileId);
    await syncWorkspace(profileId);
  };

  const handleRevokeQrBadge = async (profileId: string) => {
    await revokePatientQrBadge(profileId);
    await syncWorkspace(profileId);
  };

  const handleRegisterBiometric = async (credentialId: string) => {
    await registerBiometricPasskey(credentialId);
    await syncWorkspace(activeProfileId);
  };

  const handleRequestPatientByCode = async (code: string) => {
    const res = await requestDoctorAccessByCode(code);
    await syncWorkspace(activeProfileId);
    return res.message;
  };

  const handleUpdateHospitalGuidance = async (
    profileId: string,
    hospitalContext: NonNullable<ParticipantProfile['hospitalContext']>
  ) => {
    const res = await updatePatientProfile(profileId, { hospitalContext });
    setProfiles((prev) => prev.map((p) => (p.id === res.profile.id ? res.profile : p)));
  };

  const t = TRANSLATIONS[language];

  if (authChecking) {
    return (
      <div className="min-h-screen bg-[#FAF7F2] flex items-center justify-center text-base text-stone-600">
        Loading LUMA CARE...
      </div>
    );
  }

  if (!authUser) {
    return <AuthGate onAuthenticated={(user) => void handleAuthenticated(user)} />;
  }

  const effectiveView: AppView = authUser.kioskLocked ? 'patient' : activeView;

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF7F2] text-stone-900">
      <TopBar
        activeView={effectiveView}
        onSelectView={(v) => {
          if (authUser.kioskLocked) return;
          stopSpeaking();
          setIsSpeaking(false);
          setActiveView(v);
        }}
        language={language}
        userRole={authUser.role}
        kioskLocked={Boolean(authUser.kioskLocked)}
        isSpeaking={isSpeaking}
        onToggleVoiceRead={handleToggleVoiceRead}
      />

      <WorkspaceToolbar
        language={language}
        onChangeLanguage={(lang) => void handleChangeLanguage(lang)}
        profiles={profiles}
        activeProfileId={activeProfile?.id ?? ''}
        onSelectProfile={handleSelectProfile}
        accessibility={accessibility}
        onChangeAccessibility={setAccessibility}
        authUser={authUser}
        onSignOut={() => void handleSignOut()}
        onRequestKioskExit={() => setShowKioskExitModal(true)}
      />

      <main className="flex-1">
        {effectiveView === 'patient' && activeProfile && (
          <IndividualView
            profile={activeProfile}
            language={language}
            voiceRate={accessibility.voiceRate}
            recommendations={recommendations}
            onLogSession={(payload) => void handleLogSession(payload)}
          />
        )}

        {effectiveView === 'caregiver' && activeProfile && (
          <CaregiverHub
            profile={activeProfile}
            sessions={sessions}
            recommendations={recommendations}
            careLinks={careLinks}
            shareCodes={shareCodes}
            qrBadges={qrBadges}
            tempDoctorPasses={tempDoctorPasses}
            abdmConsents={abdmConsents}
            hasBiometricPasskey={hasBiometricPasskey}
            onUpdateProfile={(u) => void handleUpdateProfile(u)}
            onCreateProfile={(p) => void handleCreateProfile(p)}
            onUpdateSessionFeedback={(id, c, o, pre, post) =>
              void handleUpdateSessionFeedback(id, c, o, pre, post)
            }
            onGenerateShareCode={handleGenerateShareCode}
            onCreateTempDoctorPass={handleCreateTempDoctorPass}
            onRevokeTempDoctorPass={handleRevokeTempDoctorPass}
            onCreateAbdmConsent={handleCreateAbdmConsent}
            onUpdateCareLinkStatus={handleUpdateCareLinkStatus}
            onStartKioskMode={handleStartKioskMode}
            onEnableKeepSignedIn={handleEnableKeepSignedIn}
            onRevokeKeepSignedIn={handleRevokeKeepSignedIn}
            onGenerateQrBadge={handleGenerateQrBadge}
            onRevokeQrBadge={handleRevokeQrBadge}
            onRegisterBiometric={handleRegisterBiometric}
          />
        )}

        {effectiveView === 'doctor' && (
          <DoctorView
            profile={activeProfile}
            sessions={sessions}
            recommendations={recommendations}
            careLinks={careLinks}
            onUpdateHospitalGuidance={handleUpdateHospitalGuidance}
            onRequestPatientByCode={handleRequestPatientByCode}
          />
        )}

        {effectiveView === 'architecture' && <ArchitectureView />}

        {effectiveView === 'academic' && <AcademicReportView />}
      </main>

      {showKioskExitModal && authUser.kioskLocked && (
        <KioskExitModal
          caregiverEmail={authUser.kioskCaregiverEmail}
          hasBiometricPasskey={hasBiometricPasskey}
          onUnlocked={(user) => void handleKioskUnlocked(user)}
          onCancel={() => setShowKioskExitModal(false)}
        />
      )}

      <footer className="bg-[#FFFCF7] border-t border-stone-200/80 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-stone-600">
          <p>{t.nonDiagnosticBanner}</p>
          <p className="whitespace-nowrap shrink-0">
            {authUser.kioskLocked
              ? `Patient Kiosk Mode · ${authUser.fullName}`
              : `Signed in as ${authUser.fullName} (${authUser.role}) · LUMA CARE`}
          </p>
        </div>
      </footer>
    </div>
  );
}
