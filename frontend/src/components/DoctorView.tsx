import React, { useState } from 'react';
import { Download, KeyRound, ShieldAlert, Stethoscope } from 'lucide-react';
import {
  CareLinkRecord,
  EngagementSession,
  ParticipantProfile,
  RecommendationResult,
} from '../types';
import { SUPPORTED_LANGUAGES, TRANSLATIONS } from '../data/translations';
import { exportSessionsToCsv } from '../utils/storage';
import { ElderInitialAvatar } from './CareIllustration';
import { EngagementVisualizations } from './EngagementVisualizations';
import { WhatWorksBestCard } from './WhatWorksBestCard';

interface DoctorViewProps {
  profile: ParticipantProfile | null;
  sessions: EngagementSession[];
  recommendations: RecommendationResult[];
  careLinks: CareLinkRecord[];
  onUpdateHospitalGuidance: (
    profileId: string,
    hospitalContext: NonNullable<ParticipantProfile['hospitalContext']>
  ) => Promise<void>;
  onRequestPatientByCode: (code: string) => Promise<string>;
}

export const DoctorView: React.FC<DoctorViewProps> = ({
  profile,
  sessions,
  recommendations,
  careLinks,
  onUpdateHospitalGuidance,
  onRequestPatientByCode,
}) => {
  const tEn = TRANSLATIONS.en;
  const [shareCodeInput, setShareCodeInput] = useState('');
  const [codeMessage, setCodeMessage] = useState<string | null>(null);
  const [codeError, setCodeError] = useState<string | null>(null);

  const [hospitalName, setHospitalName] = useState(
    profile?.hospitalContext?.hospitalName ?? ''
  );
  const [doctorName, setDoctorName] = useState(
    profile?.hospitalContext?.doctorName ?? ''
  );
  const [department, setDepartment] = useState(
    profile?.hospitalContext?.department ?? ''
  );
  const [homeGuidance, setHomeGuidance] = useState(
    profile?.hospitalContext?.homeTransitionGuidance ?? ''
  );
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  const handleRedeemCode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!shareCodeInput.trim()) return;
    setCodeError(null);
    setCodeMessage(null);
    try {
      const msg = await onRequestPatientByCode(shareCodeInput.trim());
      setCodeMessage(msg);
      setShareCodeInput('');
    } catch (err) {
      setCodeError(err instanceof Error ? err.message : 'Could not redeem Share Code.');
    }
  };

  const profileSessions = profile
    ? sessions
        .filter((s) => s.profileId === profile.id)
        .sort((a, b) => new Date(b.startedAt).getTime() - new Date(a.startedAt).getTime())
    : [];

  const totalSessions = profileSessions.length;
  const calmOrHappyCount = profileSessions.filter(
    (s) =>
      s.participantMood === 'happy' ||
      s.participantMood === 'calm' ||
      s.participantMood === 'peaceful' ||
      s.participantMood === 'joyful' ||
      s.caregiverComfort === 'enjoyed'
  ).length;
  const tiringCount = profileSessions.filter(
    (s) =>
      s.participantMood === 'tired' ||
      s.participantMood === 'low_sad' ||
      s.participantMood === 'not_good' ||
      s.caregiverComfort === 'too_tiring'
  ).length;

  const langLabel = profile
    ? SUPPORTED_LANGUAGES.find((l) => l.code === profile.preferredLanguage)?.englishName ??
      profile.preferredLanguage
    : '';

  const handleSaveHospitalPlan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    await onUpdateHospitalGuidance(profile.id, {
      hospitalName: hospitalName.trim() || 'Memory & Geriatric Care Clinic',
      doctorName: doctorName.trim() || 'Attending Doctor',
      department: department.trim() || 'Geriatric Care',
      homeTransitionGuidance: homeGuidance.trim(),
    });
    setSavedNotice('Hospital transition notes saved.');
  };

  const handleDownloadFamilyHandout = () => {
    if (!profile) return;
    const lines = [
      'LUMA CARE — HOSPITAL TO HOME FAMILY GUIDE',
      '==========================================',
      `Hospital / Clinic: ${profile.hospitalContext?.hospitalName ?? 'Memory Care Clinic'}`,
      `Introduced By: ${profile.hospitalContext?.doctorName ?? 'Care Team'} (${profile.hospitalContext?.department ?? 'Geriatrics'})`,
      `Patient Name: ${profile.displayName}`,
      `Primary Family Caregiver: ${profile.caregiverName} (${profile.caregiverRelationship})`,
      `Preferred Language: ${langLabel}`,
      '',
      'RECOMMENDED SAFE ACTIVITIES TO START AT HOME:',
      ...recommendations
        .slice(0, 3)
        .map(
          (r, i) =>
            `${i + 1}. ${tEn.categoryNames[r.categoryId]} — ${r.plainLanguageExplanation}`
        ),
      '',
      'CLINICIAN HOME GUIDANCE:',
      profile.hospitalContext?.homeTransitionGuidance ||
        'Keep sessions short (5-10 minutes), calm, and free of any testing or pressure.',
      '',
      'ETHICAL REMINDER:',
      'LUMA CARE is for daily comfort, enjoyable engagement, and family support.',
      'It is not a diagnostic test or medical treatment tool.',
    ].join('\n');

    const blob = new Blob([lines], { type: 'text/plain;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute(
      'download',
      `luma_care_hospital_handout_${profile.displayName.toLowerCase().replace(/\s+/g, '_')}.txt`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-stone-200 pb-6">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-sm font-medium text-teal-800">
            <Stethoscope className="w-4 h-4 shrink-0" />
            <span>Hospital &amp; Clinic Doctor Portal · Read-Only Consented Access</span>
          </div>
          <div className="flex items-center gap-3">
            {profile && (
              <ElderInitialAvatar name={profile.displayName} className="w-11 h-11 shrink-0" />
            )}
            <h1 className="text-2xl sm:text-3xl font-display font-bold text-stone-900">
              {profile ? `Assigned Patient: ${profile.displayName}` : 'Hospital Doctor Dashboard'}
            </h1>
          </div>
          <p className="text-sm text-stone-600 max-w-3xl">
            Doctors only see patients linked via an approved Patient Share Code. Engagement records are strictly read-only and non-diagnostic.
          </p>
        </div>

        {profile && (
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleDownloadFamilyHandout}
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-white border border-stone-300 hover:bg-slate-50 text-stone-900 text-sm font-medium rounded-lg cursor-pointer min-h-[42px]"
            >
              <Download className="w-4 h-4" />
              <span>Download Family Handout</span>
            </button>
            <button
              type="button"
              onClick={() => exportSessionsToCsv(profileSessions, profile)}
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-teal-700 hover:bg-teal-800 text-white text-sm font-medium rounded-lg cursor-pointer min-h-[42px]"
            >
              <Download className="w-4 h-4" />
              <span>Export Comfort Log (CSV)</span>
            </button>
          </div>
        )}
      </div>

      {/* Enter Patient Share Code / 2-Hour OPD Pass / ABDM Consent Box */}
      <section className="bg-white border border-stone-200 rounded-xl p-6 space-y-4">
        <div className="flex items-center gap-2">
          <KeyRound className="w-5 h-5 text-teal-700 shrink-0" />
          <h2 className="text-lg font-display font-semibold text-stone-900">
            Request Read-Only Access via Share Code, OPD Pass PIN, or ABDM Consent ID
          </h2>
        </div>

        <form onSubmit={handleRedeemCode} className="flex flex-wrap items-center gap-3">
          <input
            type="text"
            value={shareCodeInput}
            onChange={(e) => setShareCodeInput(e.target.value.toUpperCase())}
            placeholder="Share Code (LUMA-...), 6-digit OPD PIN, or ABDM-..."
            className="w-full sm:w-80 rounded-lg border border-stone-300 px-3.5 py-2.5 text-sm font-mono uppercase tracking-wider"
          />
          <button
            type="submit"
            className="px-5 py-2.5 bg-teal-700 hover:bg-teal-800 text-white text-sm font-semibold rounded-lg cursor-pointer min-h-[42px]"
          >
            Unlock / Request Access
          </button>
        </form>

        {codeMessage && (
          <p className="text-sm text-teal-900 bg-teal-50 border border-teal-200 rounded-lg px-4 py-2.5">
            {codeMessage}
          </p>
        )}
        {codeError && (
          <p className="text-sm text-red-900 bg-red-50 border border-red-200 rounded-lg px-4 py-2.5">
            {codeError}
          </p>
        )}

        {careLinks.length > 0 && (
          <div className="pt-2 border-t border-stone-200/70">
            <p className="text-xs font-semibold text-stone-500 mb-2">Your Patient Link Requests</p>
            <div className="flex flex-wrap gap-4 text-sm text-stone-700">
              {careLinks.map((link) => (
                <div key={link.id} className="border border-stone-200 rounded-lg px-3.5 py-2">
                  <span className="font-semibold text-stone-900">{link.patientName ?? 'Patient'}</span>
                  <span className="mx-2 text-slate-400">·</span>
                  <span className="capitalize font-medium text-teal-800">{link.status}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Ethical Notice */}
      <div className="bg-amber-50/80 border border-amber-200 rounded-xl px-5 py-4 flex items-start gap-3 text-sm text-stone-800">
        <ShieldAlert className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
        <div>
          <strong className="text-stone-900">Hospital Ethical Boundary:</strong> Engagement logs reflect patient mood and activity comfort only—never use them to diagnose dementia, stage clinical severity, or replace clinical assessment.
        </div>
      </div>

      {/* Empty state if no approved patient yet */}
      {!profile ? (
        <div className="bg-white border border-stone-200 rounded-xl p-10 text-center space-y-2">
          <h2 className="text-lg font-display font-semibold text-stone-900">
            No Assigned Patients Yet
          </h2>
          <p className="text-sm text-stone-600 max-w-xl mx-auto">
            Ask the family caregiver to generate a Patient Share Code in their Caregiver Hub and enter it above. Once the caregiver approves your request, that patient&apos;s read-only engagement records will appear here.
          </p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white border border-stone-200 rounded-xl p-5">
              <p className="text-xs font-medium text-stone-500">ABHA &amp; Language Identity</p>
              <p className="text-base font-display font-bold text-stone-900 mt-1 truncate">
                {profile.abhaAddress || profile.abhaNumber || langLabel}
              </p>
              <p className="text-xs text-stone-500 mt-1 truncate">
                {profile.abhaNumber ? `${profile.abhaNumber} · ` : ''}
                {langLabel}
              </p>
            </div>

            <div className="bg-white border border-stone-200 rounded-xl p-5">
              <p className="text-xs font-medium text-stone-500">Completed Sessions</p>
              <p className="text-2xl font-display font-bold text-stone-900 tabular-nums mt-1">
                {totalSessions}
              </p>
              <p className="text-xs text-stone-500 mt-1">Consented records</p>
            </div>

            <div className="bg-white border border-stone-200 rounded-xl p-5">
              <p className="text-xs font-medium text-stone-500">Calm / Joyful Response</p>
              <p className="text-2xl font-display font-bold text-teal-800 tabular-nums mt-1">
                {calmOrHappyCount} / {totalSessions}
              </p>
              <p className="text-xs text-stone-500 mt-1">Comfort-reported sessions</p>
            </div>

            <div className="bg-white border border-stone-200 rounded-xl p-5">
              <p className="text-xs font-medium text-stone-500">Fatigue Flags</p>
              <p className="text-2xl font-display font-bold text-stone-900 tabular-nums mt-1">
                {tiringCount}
              </p>
              <p className="text-xs text-stone-500 mt-1">Pacing indicator</p>
            </div>
          </div>

          <WhatWorksBestCard
            profile={profile}
            sessions={sessions}
            audience="doctor"
          />

          <EngagementVisualizations
            profile={profile}
            sessions={sessions}
            audience="doctor"
          />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <section className="lg:col-span-6 bg-white border border-stone-200 rounded-xl p-6 space-y-4">
              <h2 className="text-lg font-display font-semibold text-stone-900 border-b border-stone-200/70 pb-3">
                Hospital Transition Guidance for Family
              </h2>

              <form onSubmit={handleSaveHospitalPlan} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-stone-700 mb-1">
                      Hospital / Memory Clinic
                    </label>
                    <input
                      type="text"
                      value={hospitalName}
                      onChange={(e) => setHospitalName(e.target.value)}
                      className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-stone-700 mb-1">
                      Doctor Name
                    </label>
                    <input
                      type="text"
                      value={doctorName}
                      onChange={(e) => setDoctorName(e.target.value)}
                      className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">
                    Department / Ward
                  </label>
                  <input
                    type="text"
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">
                    Plain-Language Home Guidance
                  </label>
                  <textarea
                    rows={3}
                    value={homeGuidance}
                    onChange={(e) => setHomeGuidance(e.target.value)}
                    className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm"
                  />
                </div>

                {savedNotice && (
                  <p className="text-xs font-medium text-teal-800 bg-teal-50 border border-teal-200 rounded-lg px-3 py-2">
                    {savedNotice}
                  </p>
                )}

                <button
                  type="submit"
                  className="px-5 py-2.5 bg-teal-700 hover:bg-teal-800 text-white text-sm font-semibold rounded-lg cursor-pointer"
                >
                  Save Transition Note
                </button>
              </form>
            </section>

            <section className="lg:col-span-6 bg-white border border-stone-200 rounded-xl p-6 space-y-5">
              <h2 className="text-lg font-display font-semibold text-stone-900 border-b border-stone-200/70 pb-3">
                Read-Only Engagement &amp; Comfort Records
              </h2>

              <div className="space-y-2.5">
                <p className="text-xs font-semibold text-stone-500">
                  Top Recommended Activities for {profile.displayName}
                </p>
                {recommendations.slice(0, 3).map((rec) => (
                  <div
                    key={rec.categoryId}
                    className="border border-stone-200 rounded-lg p-3.5 flex items-start justify-between gap-4"
                  >
                    <div>
                      <div className="text-sm font-semibold text-stone-900">
                        #{rec.rank} · {tEn.categoryNames[rec.categoryId]}
                      </div>
                      <p className="text-xs text-stone-600 mt-0.5">
                        {rec.plainLanguageExplanation}
                      </p>
                    </div>
                    <span className="tabular-nums font-mono text-xs text-teal-800 shrink-0">
                      {rec.totalScore} pts
                    </span>
                  </div>
                ))}
              </div>

              <div className="space-y-2 border-t border-stone-200/70 pt-4">
                <p className="text-xs font-semibold text-stone-500">
                  Recent Consented Comfort Notes
                </p>
                {profileSessions.length === 0 ? (
                  <p className="text-sm text-stone-500">No logged sessions yet.</p>
                ) : (
                  <ul className="divide-y divide-slate-100 text-sm">
                    {profileSessions.slice(0, 5).map((s) => (
                      <li key={s.id} className="py-2.5 flex items-start justify-between gap-4">
                        <div>
                          <div className="font-medium text-stone-900">
                            {tEn.categoryNames[s.categoryId]} ({s.participantMood})
                          </div>
                          <p className="text-xs text-stone-600 mt-0.5">
                            {s.caregiverObservation ?? s.reflectionNote ?? 'Completed calmly.'}
                          </p>
                        </div>
                        <span className="text-xs tabular-nums text-stone-500 shrink-0">
                          {new Date(s.startedAt).toLocaleDateString()}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </section>
          </div>
        </>
      )}
    </div>
  );
};
