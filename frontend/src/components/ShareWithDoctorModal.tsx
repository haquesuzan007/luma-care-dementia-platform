import React, { useState } from 'react';
import {
  Check,
  Clock,
  Copy,
  Download,
  FileText,
  Printer,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react';
import {
  AbdmConsentLinkRecord,
  EngagementSession,
  ParticipantProfile,
  RecommendationResult,
  TemporaryDoctorPassRecord,
} from '../types';
import { SUPPORTED_LANGUAGES, TRANSLATIONS } from '../data/translations';
import { QrCodeCanvas } from './QrCodeCanvas';
import { derivePostComfort, derivePreComfort } from './EngagementVisualizations';

interface ShareWithDoctorModalProps {
  profile: ParticipantProfile;
  sessions: EngagementSession[];
  recommendations: RecommendationResult[];
  activeTempPass?: TemporaryDoctorPassRecord;
  activeAbdmConsent?: AbdmConsentLinkRecord;
  onCreateTempPass: (profileId: string) => Promise<void>;
  onRevokeTempPass: (passId: string) => Promise<void>;
  onCreateAbdmConsent: (payload: {
    profileId: string;
    abhaNumber?: string;
    abhaAddress?: string;
    scopes: string[];
  }) => Promise<void>;
  onClose: () => void;
}

type ShareTab = 'abdm' | 'temp_pass' | 'opd_summary';

const DEFAULT_ABDM_SCOPES = [
  '30-Day Non-Diagnostic Engagement Consistency',
  'Activity Category Affinity (6 Cognitive Spaces)',
  'Pre/Post Comfort Trend & Caregiver Notes',
];

export const ShareWithDoctorModal: React.FC<ShareWithDoctorModalProps> = ({
  profile,
  sessions,
  recommendations,
  activeTempPass,
  activeAbdmConsent,
  onCreateTempPass,
  onRevokeTempPass,
  onCreateAbdmConsent,
  onClose,
}) => {
  const tEn = TRANSLATIONS.en;
  const [activeTab, setActiveTab] = useState<ShareTab>('abdm');
  const [abhaNumber, setAbhaNumber] = useState(profile.abhaNumber ?? '');
  const [abhaAddress, setAbhaAddress] = useState(profile.abhaAddress ?? '');
  const [selectedScopes, setSelectedScopes] = useState<string[]>(DEFAULT_ABDM_SCOPES);
  const [busy, setBusy] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const profileSessions = sessions
    .filter((s) => s.profileId === profile.id)
    .sort((a, b) => new Date(b.startedAt).getTime() - new Date(a.startedAt).getTime());

  const totalMinutes = Math.round(
    profileSessions.reduce((acc, s) => acc + s.durationSeconds, 0) / 60
  );
  const avgPre =
    profileSessions.length > 0
      ? (
          profileSessions.reduce((acc, s) => acc + derivePreComfort(s), 0) /
          profileSessions.length
        ).toFixed(1)
      : '—';
  const avgPost =
    profileSessions.length > 0
      ? (
          profileSessions.reduce((acc, s) => acc + derivePostComfort(s), 0) /
          profileSessions.length
        ).toFixed(1)
      : '—';

  const langLabel =
    SUPPORTED_LANGUAGES.find((l) => l.code === profile.preferredLanguage)?.englishName ??
    profile.preferredLanguage;

  const handleCopy = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 2000);
    } catch {
      // Ignore clipboard error
    }
  };

  const toggleScope = (scope: string) => {
    setSelectedScopes((prev) =>
      prev.includes(scope) ? prev.filter((s) => s !== scope) : [...prev, scope]
    );
  };

  const handleGenerateAbdm = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setStatusMsg(null);
    try {
      await onCreateAbdmConsent({
        profileId: profile.id,
        abhaNumber: abhaNumber.trim() || undefined,
        abhaAddress: abhaAddress.trim() || undefined,
        scopes: selectedScopes.length > 0 ? selectedScopes : DEFAULT_ABDM_SCOPES,
      });
      setStatusMsg('ABDM / ABHA Consent Link generated and ready for your doctor.');
    } finally {
      setBusy(false);
    }
  };

  const handleGenerateTempPass = async () => {
    setBusy(true);
    setStatusMsg(null);
    try {
      await onCreateTempPass(profile.id);
      setStatusMsg('2-Hour Temporary OPD Doctor Pass created.');
    } finally {
      setBusy(false);
    }
  };

  const handlePrintOpdSummary = () => {
    document.body.classList.add('luma-printing-sheet');
    const cleanup = () => {
      document.body.classList.remove('luma-printing-sheet');
      window.removeEventListener('afterprint', cleanup);
    };
    window.addEventListener('afterprint', cleanup);
    window.print();
    window.setTimeout(cleanup, 1200);
  };

  const handleDownloadOpdSummary = () => {
    const lines = [
      'LUMA CARE — 1-PAGE OPD CLINICAL ENGAGEMENT SUMMARY',
      '====================================================',
      `Generated: ${new Date().toLocaleString('en-IN')}`,
      `Patient Name: ${profile.displayName} ${profile.preferredHonorific}`.trim(),
      `Lifelong Badge ID: ${profile.permanentQrId ?? 'LUMA-LIFE-ACTIVE'}`,
      `14-Digit ABHA Number: ${profile.abhaNumber || 'Not linked'}`,
      `ABHA Address: ${profile.abhaAddress || 'Not linked'}`,
      `Preferred Language: ${langLabel}`,
      `Primary Caregiver: ${profile.caregiverName} (${profile.caregiverRelationship})`,
      '',
      'NON-DIAGNOSTIC 30-DAY ENGAGEMENT SNAPSHOT:',
      `- Logged Sessions: ${profileSessions.length}`,
      `- Active Engagement Time: ${totalMinutes} minutes`,
      `- Caregiver Comfort Trend: Pre-session avg ${avgPre}/5 -> Post-session avg ${avgPost}/5`,
      '',
      'TOP PERSONALISED COGNITIVE ACTIVITIES:',
      ...recommendations
        .slice(0, 3)
        .map(
          (rec, i) =>
            `${i + 1}. ${tEn.categoryNames[rec.categoryId]} — ${rec.plainLanguageExplanation}`
        ),
      '',
      'RECENT CAREGIVER OBSERVATIONS:',
      ...(profileSessions.length > 0
        ? profileSessions
            .slice(0, 5)
            .map(
              (s) =>
                `- ${new Date(s.startedAt).toLocaleDateString('en-IN')} · ${tEn.categoryNames[s.categoryId]} (${s.participantMood}): ${s.caregiverObservation ?? s.reflectionNote ?? 'Completed calmly.'}`
            )
        : ['- No logged sessions yet.']),
      '',
      'HOSPITAL TRANSITION NOTE:',
      profile.hospitalContext?.homeTransitionGuidance ||
        'Keep sessions calm, unhurried, and free of recall testing.',
      '',
      'CLINICAL BOUNDARY NOTICE:',
      'LUMA CARE records daily comfort and cognitive engagement preferences only. It is not a diagnostic test.',
    ].join('\n');

    const blob = new Blob([lines], { type: 'text/plain;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.setAttribute(
      'download',
      `luma_opd_summary_${profile.displayName.toLowerCase().replace(/\s+/g, '_')}.txt`
    );
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const tempPassFullUrl =
    activeTempPass && typeof window !== 'undefined'
      ? `${window.location.origin}${activeTempPass.sharePath}`
      : '';

  return (
    <div
      className="fixed inset-0 z-50 bg-stone-950/55 flex items-center justify-center p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="share-doctor-modal-title"
    >
      <div className="bg-white border border-stone-200 rounded-2xl max-w-3xl w-full max-h-[92vh] overflow-y-auto shadow-lg">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 px-6 py-5 border-b border-stone-200 bg-[#FAF7F2]">
          <div>
            <h2
              id="share-doctor-modal-title"
              className="text-xl font-display font-bold text-stone-900"
            >
              Share Care Track with New Doctor
            </h2>
            <p className="text-xs text-stone-600 mt-0.5">
              Choose how to share {profile.displayName}&apos;s read-only non-diagnostic engagement records during clinic or OPD visits.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-stone-500 hover:text-stone-900 hover:bg-stone-200/60 rounded-lg cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 3 Option Tabs */}
        <div className="px-6 pt-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 bg-[#F4EFE6] p-1.5 rounded-xl border border-stone-200">
            <button
              type="button"
              onClick={() => setActiveTab('abdm')}
              className={`inline-flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === 'abdm'
                  ? 'bg-teal-700 text-white'
                  : 'text-stone-700 hover:bg-white/80'
              }`}
            >
              <ShieldCheck className="w-4 h-4 shrink-0" />
              <span>ABDM / ABHA Consent Link</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('temp_pass')}
              className={`inline-flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === 'temp_pass'
                  ? 'bg-teal-700 text-white'
                  : 'text-stone-700 hover:bg-white/80'
              }`}
            >
              <Clock className="w-4 h-4 shrink-0" />
              <span>2-Hour Temporary OPD Pass</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('opd_summary')}
              className={`inline-flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === 'opd_summary'
                  ? 'bg-teal-700 text-white'
                  : 'text-stone-700 hover:bg-white/80'
              }`}
            >
              <FileText className="w-4 h-4 shrink-0" />
              <span>1-Page Printable OPD Summary</span>
            </button>
          </div>
        </div>

        <div className="p-6 space-y-5">
          {statusMsg && (
            <div className="bg-teal-50 border border-teal-200 text-teal-900 text-xs font-medium rounded-lg px-4 py-2.5">
              {statusMsg}
            </div>
          )}

          {/* TAB 1: ABDM / ABHA CONSENT LINK */}
          {activeTab === 'abdm' && (
            <div className="space-y-5">
              <form onSubmit={(e) => void handleGenerateAbdm(e)} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-stone-700 mb-1">
                      14-Digit ABHA Number (Optional)
                    </label>
                    <input
                      type="text"
                      value={abhaNumber}
                      onChange={(e) => setAbhaNumber(e.target.value)}
                      placeholder="e.g., 91-4283-7710-2045"
                      className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-stone-700 mb-1">
                      ABHA Address (name@abdm)
                    </label>
                    <input
                      type="text"
                      value={abhaAddress}
                      onChange={(e) => setAbhaAddress(e.target.value)}
                      placeholder="e.g., ashadevi@abdm"
                      className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <p className="text-xs font-semibold text-stone-700 mb-2">
                    Consented Read-Only Health Information Scopes
                  </p>
                  <div className="space-y-2 bg-[#FAF7F2] border border-stone-200 rounded-xl p-3.5">
                    {DEFAULT_ABDM_SCOPES.map((scope) => (
                      <label key={scope} className="flex items-center gap-2.5 text-xs text-stone-800 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={selectedScopes.includes(scope)}
                          onChange={() => toggleScope(scope)}
                          className="h-4 w-4 accent-teal-700"
                        />
                        <span>{scope}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={busy}
                  className="px-5 py-2.5 bg-teal-700 hover:bg-teal-800 disabled:opacity-60 text-white text-sm font-semibold rounded-lg cursor-pointer"
                >
                  {busy ? 'Generating...' : 'Generate ABDM / ABHA Consent Link'}
                </button>
              </form>

              {activeAbdmConsent && (
                <div className="bg-[#FAF7F2] border border-teal-200 rounded-xl p-4 flex flex-col sm:flex-row items-center gap-5">
                  <QrCodeCanvas value={activeAbdmConsent.consentId} size={116} />
                  <div className="space-y-1.5 flex-1 min-w-0">
                    <p className="text-xs font-semibold text-teal-800">
                      Active ABDM Consent Artefact (7-Day Window)
                    </p>
                    <p className="text-lg font-mono font-bold text-stone-900">
                      {activeAbdmConsent.consentId}
                    </p>
                    {(activeAbdmConsent.abhaNumber || activeAbdmConsent.abhaAddress) && (
                      <p className="text-xs text-stone-600">
                        Linked ABHA: {activeAbdmConsent.abhaNumber || '—'} ·{' '}
                        {activeAbdmConsent.abhaAddress || '—'}
                      </p>
                    )}
                    <p className="text-xs text-stone-500">
                      The attending doctor can enter this Consent ID in the Doctor Portal to unlock read-only engagement trends immediately.
                    </p>
                    <button
                      type="button"
                      onClick={() => void handleCopy(activeAbdmConsent.consentId, 'abdm')}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-stone-300 rounded-lg text-xs font-medium text-stone-800 hover:bg-[#F4EFE6] cursor-pointer mt-1"
                    >
                      {copiedKey === 'abdm' ? (
                        <Check className="w-3.5 h-3.5 text-teal-700" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                      <span>{copiedKey === 'abdm' ? 'Copied Consent ID' : 'Copy Consent ID'}</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: 2-HOUR TEMPORARY DOCTOR PASS */}
          {activeTab === 'temp_pass' && (
            <div className="space-y-5">
              <div className="bg-[#FAF7F2] border border-stone-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-4">
                <div className="max-w-md space-y-1">
                  <h3 className="text-sm font-semibold text-stone-900">
                    Quick OPD Visit Access (Auto-Expires in 2 Hours)
                  </h3>
                  <p className="text-xs text-stone-600">
                    Generates a one-visit 6-digit PIN and OPD pass link. The doctor enters this PIN in the Doctor Portal for immediate read-only access during the consultation.
                  </p>
                </div>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void handleGenerateTempPass()}
                  className="px-4 py-2.5 bg-amber-600 hover:bg-amber-700 disabled:opacity-60 text-white text-xs font-semibold rounded-lg cursor-pointer whitespace-nowrap shrink-0"
                >
                  {activeTempPass ? 'Regenerate 2-Hour Pass' : 'Generate 2-Hour OPD Pass'}
                </button>
              </div>

              {activeTempPass ? (
                <div className="bg-white border border-amber-300 rounded-xl p-5 flex flex-col sm:flex-row items-center gap-5">
                  <QrCodeCanvas value={tempPassFullUrl || activeTempPass.pin} size={124} />
                  <div className="space-y-2 flex-1 min-w-0">
                    <p className="text-xs font-semibold text-amber-800">
                      Active 2-Hour OPD Pass · Expires{' '}
                      {new Date(activeTempPass.expiresAt).toLocaleTimeString('en-IN', {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </p>
                    <div className="flex flex-wrap items-baseline gap-4">
                      <div>
                        <span className="text-xs text-stone-500 block">6-Digit Doctor PIN</span>
                        <span className="text-2xl font-mono font-bold text-stone-900 tabular-nums tracking-widest">
                          {activeTempPass.pin}
                        </span>
                      </div>
                      <div>
                        <span className="text-xs text-stone-500 block">OPD Pass Code</span>
                        <span className="text-base font-mono font-semibold text-teal-800">
                          {activeTempPass.passCode}
                        </span>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => void handleCopy(activeTempPass.pin, 'pin')}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#FAF7F2] border border-stone-300 rounded-lg text-xs font-medium text-stone-800 hover:bg-[#F4EFE6] cursor-pointer"
                      >
                        {copiedKey === 'pin' ? (
                          <Check className="w-3.5 h-3.5 text-teal-700" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                        <span>{copiedKey === 'pin' ? 'Copied PIN' : 'Copy 6-Digit PIN'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleCopy(tempPassFullUrl, 'link')}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#FAF7F2] border border-stone-300 rounded-lg text-xs font-medium text-stone-800 hover:bg-[#F4EFE6] cursor-pointer"
                      >
                        {copiedKey === 'link' ? (
                          <Check className="w-3.5 h-3.5 text-teal-700" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                        <span>{copiedKey === 'link' ? 'Copied OPD Link' : 'Copy OPD Link'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => void onRevokeTempPass(activeTempPass.passId)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 bg-white border border-red-200 text-red-700 hover:bg-red-50 rounded-lg text-xs font-medium cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Revoke Now</span>
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-stone-500 text-center py-4">
                  No 2-Hour Temporary OPD Pass active right now. Click &ldquo;Generate 2-Hour OPD Pass&rdquo; above during your hospital visit.
                </p>
              )}
            </div>
          )}

          {/* TAB 3: 1-PAGE PRINTABLE OPD CLINICAL SUMMARY */}
          {activeTab === 'opd_summary' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs text-stone-600">
                  Formatted cleanly to fit on a single A4 / Letter sheet for outpatient consultations.
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleDownloadOpdSummary}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white border border-stone-300 hover:bg-[#FAF7F2] text-stone-800 text-xs font-semibold rounded-lg cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download Summary</span>
                  </button>
                  <button
                    type="button"
                    onClick={handlePrintOpdSummary}
                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold rounded-lg cursor-pointer"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    <span>Print 1-Page OPD Summary</span>
                  </button>
                </div>
              </div>

              <div
                id="luma-print-sheet"
                className="border border-stone-300 rounded-xl p-6 bg-white space-y-4 text-stone-900"
              >
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-stone-200 pb-3">
                  <div>
                    <p className="text-xs font-semibold text-teal-800">
                      LUMA CARE · Non-Diagnostic 1-Page OPD Engagement Summary
                    </p>
                    <h3 className="text-lg font-display font-bold text-stone-900 mt-0.5">
                      {profile.displayName} {profile.preferredHonorific}
                    </h3>
                    <p className="text-xs text-stone-600">
                      Caregiver: {profile.caregiverName} ({profile.caregiverRelationship}) · Language: {langLabel}
                    </p>
                  </div>
                  <div className="text-right text-xs font-mono text-stone-700 space-y-0.5">
                    <div>Badge ID: {profile.permanentQrId ?? 'LUMA-LIFE-ACTIVE'}</div>
                    <div>ABHA No: {profile.abhaNumber || 'Not linked'}</div>
                    <div>ABHA ID: {profile.abhaAddress || 'Not linked'}</div>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3 text-center">
                  <div className="bg-[#FAF7F2] border border-stone-200 rounded-lg p-3">
                    <div className="text-xs text-stone-500">Logged Sessions</div>
                    <div className="text-lg font-mono font-bold tabular-nums mt-0.5">
                      {profileSessions.length}
                    </div>
                  </div>
                  <div className="bg-[#FAF7F2] border border-stone-200 rounded-lg p-3">
                    <div className="text-xs text-stone-500">Total Active Time</div>
                    <div className="text-lg font-mono font-bold tabular-nums mt-0.5">
                      {totalMinutes} min
                    </div>
                  </div>
                  <div className="bg-[#FAF7F2] border border-stone-200 rounded-lg p-3">
                    <div className="text-xs text-stone-500">Pre → Post Comfort</div>
                    <div className="text-lg font-mono font-bold tabular-nums text-teal-800 mt-0.5">
                      {avgPre} → {avgPost} / 5
                    </div>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <h4 className="text-xs font-semibold text-stone-800">
                    Top Recommended Comfort Activities
                  </h4>
                  <ul className="space-y-1 text-xs text-stone-700">
                    {recommendations.slice(0, 3).map((rec) => (
                      <li key={rec.categoryId}>
                        <strong className="text-stone-900">
                          #{rec.rank} {tEn.categoryNames[rec.categoryId]}:
                        </strong>{' '}
                        {rec.plainLanguageExplanation}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-1.5 border-t border-stone-200 pt-3">
                  <h4 className="text-xs font-semibold text-stone-800">
                    Recent Caregiver Comfort Observations
                  </h4>
                  {profileSessions.length === 0 ? (
                    <p className="text-xs text-stone-500">No logged observations yet.</p>
                  ) : (
                    <ul className="space-y-1 text-xs text-stone-700">
                      {profileSessions.slice(0, 4).map((s) => (
                        <li key={s.id}>
                          <span className="font-mono text-stone-500">
                            {new Date(s.startedAt).toLocaleDateString('en-IN')}
                          </span>{' '}
                          · <strong>{tEn.categoryNames[s.categoryId]}</strong> ({s.participantMood}):{' '}
                          {s.caregiverObservation ?? s.reflectionNote ?? 'Completed calmly.'}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="bg-[#FAF7F2] border border-stone-200 rounded-lg px-3.5 py-2.5 text-xs text-stone-600">
                  <strong className="text-stone-800">Non-Diagnostic Boundary:</strong> This summary reflects daily activity enjoyment and caregiver-reported comfort only; it is not a clinical test or severity assessment.
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
