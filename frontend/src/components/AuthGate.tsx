import React, { useEffect, useState } from 'react';
import { ChevronRight, ShieldCheck, Stethoscope, Users } from 'lucide-react';
import { AuthUser, LanguageCode } from '../types';
import {
  BootstrapOptions,
  fetchBootstrapOptions,
  loginWithEmail,
  loginWithPatientQrBadge,
  loginWithPatientQuickAvatar,
  registerAccount,
} from '../utils/api';
import { SUPPORTED_LANGUAGES } from '../data/translations';
import { QrScannerWidget } from './QrScannerWidget';
import { CareIllustration, MeeraAvatarSvg, RaghavAvatarSvg } from './CareIllustration';

interface AuthGateProps {
  onAuthenticated: (user: AuthUser) => void;
}

type AuthMode = 'patient_qr' | 'staff_signin' | 'register';

const QUICK_PATIENT_AVATARS: {
  id: 'meera-devi' | 'raghav-rao';
  name: string;
  subtitle: string;
  Avatar: React.FC<{ className?: string }>;
}[] = [
  {
    id: 'meera-devi',
    name: 'Meera Devi',
    subtitle: 'Music · Garden · Gentle Pace',
    Avatar: MeeraAvatarSvg,
  },
  {
    id: 'raghav-rao',
    name: 'Raghav Rao',
    subtitle: 'Morning Steps · Calm Breathing',
    Avatar: RaghavAvatarSvg,
  },
];

export const AuthGate: React.FC<AuthGateProps> = ({ onAuthenticated }) => {
  const [mode, setMode] = useState<AuthMode>('patient_qr');
  const [bootstrap, setBootstrap] = useState<BootstrapOptions | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // Caregiver / Doctor Email sign-in state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // Caregiver / Doctor Registration state
  const [regRole, setRegRole] = useState<'caregiver' | 'doctor'>('caregiver');
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regHospital, setRegHospital] = useState('');
  const [regDepartment, setRegDepartment] = useState('');
  const [regLanguage, setRegLanguage] = useState<LanguageCode>('en');
  const [claimProfileId, setClaimProfileId] = useState('');
  const [newPatientName, setNewPatientName] = useState('');

  useEffect(() => {
    void fetchBootstrapOptions().then((opts) => {
      setBootstrap(opts);
      const firstUnclaimed = opts.unclaimedStarterProfiles[0];
      if (firstUnclaimed) {
        setClaimProfileId(firstUnclaimed.id);
      }
    });
  }, []);

  const handleQuickAvatarTap = async (avatarId: 'meera-devi' | 'raghav-rao') => {
    setBusy(true);
    setError(null);
    try {
      const res = await loginWithPatientQuickAvatar(avatarId);
      onAuthenticated(res.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not open patient profile.');
    } finally {
      setBusy(false);
    }
  };

  const handleQrDetected = async (qrRaw: string) => {
    setBusy(true);
    setError(null);
    try {
      const res = await loginWithPatientQrBadge(qrRaw);
      onAuthenticated(res.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not verify Patient QR Badge.');
    } finally {
      setBusy(false);
    }
  };

  const handleStaffSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await loginWithEmail(email, password);
      onAuthenticated(res.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid email or password.');
    } finally {
      setBusy(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await registerAccount({
        role: regRole,
        fullName: regName,
        email: regEmail,
        password: regPassword,
        hospitalName: regHospital,
        department: regDepartment,
        claimProfileId: regRole === 'caregiver' ? claimProfileId || undefined : undefined,
        patientName: regRole === 'caregiver' ? newPatientName || undefined : undefined,
        preferredLanguage: regLanguage,
      });
      onAuthenticated(res.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not create account.');
    } finally {
      setBusy(false);
    }
  };

  const unclaimedProfiles = bootstrap?.unclaimedStarterProfiles ?? [];

  return (
    <div className="min-h-screen bg-[#FAF7F2] flex flex-col justify-center py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        {/* Left Context Panel */}
        <div className="lg:col-span-5 bg-white border border-stone-200/90 rounded-2xl p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div className="space-y-3">
            <p className="text-xs font-semibold tracking-wide text-amber-700">
              Multilingual Cognitive Engagement &amp; Caregiver Support
            </p>
            <h1 className="text-3xl sm:text-4xl font-display font-extrabold text-stone-900 tracking-tight">
              LUMA CARE
            </h1>
            <p className="text-base text-stone-700 leading-relaxed">
              Zero-Memory Patient Access: Older adults are never asked to remember passwords or PINs. Tap your photo card to begin, or scan a caregiver-printed QR badge.
            </p>
          </div>

          <div className="rounded-xl overflow-hidden border border-stone-200/80 aspect-[16/10] bg-[#FAF7F2]">
            <CareIllustration />
          </div>

          <div className="space-y-2 text-xs text-stone-600 border-t border-stone-200/70 pt-4">
            <div className="flex items-center gap-2 font-semibold text-stone-800">
              <ShieldCheck className="w-4 h-4 text-amber-600 shrink-0" />
              <span>Caregiver-Authorized Security</span>
            </div>
            <p className="leading-relaxed">
              Caregivers and hospital doctors sign in with email and password. Doctors only view assigned patients after Caregiver Share Code approval.
            </p>
          </div>
        </div>

        {/* Right Unified Auth Panel */}
        <div className="lg:col-span-7 bg-white border border-stone-200/90 rounded-2xl p-6 sm:p-8 flex flex-col justify-between space-y-6">
          <div className="space-y-6">
            <div className="grid grid-cols-3 gap-1.5 bg-[#F4EFE6] p-1.5 rounded-xl border border-stone-200/80">
              <button
                type="button"
                onClick={() => {
                  setMode('patient_qr');
                  setError(null);
                }}
                className={`py-2.5 px-3 text-xs sm:text-sm font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap truncate ${
                  mode === 'patient_qr'
                    ? 'bg-white text-teal-800 shadow-xs font-semibold'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                Patient Entry
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('staff_signin');
                  setError(null);
                }}
                className={`py-2.5 px-3 text-xs sm:text-sm font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap truncate ${
                  mode === 'staff_signin'
                    ? 'bg-white text-teal-800 shadow-xs font-semibold'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                Caregiver / Doctor
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('register');
                  setError(null);
                }}
                className={`py-2.5 px-3 text-xs sm:text-sm font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap truncate ${
                  mode === 'register'
                    ? 'bg-white text-teal-800 shadow-xs font-semibold'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                Care Team Setup
              </button>
            </div>

            {error && (
              <div
                role="alert"
                className="bg-red-50 border border-red-200 text-red-900 text-sm rounded-xl px-4 py-3"
              >
                {error}
              </div>
            )}

            {/* MODE 1: ZERO-MEMORY PATIENT ENTRY (SINGLE-TAP AVATARS + QR SCAN + TUCKED MANUAL LINK) */}
            {mode === 'patient_qr' && (
              <div className="space-y-6">
                <div className="space-y-1.5">
                  <h2 className="text-xl sm:text-2xl font-display font-bold text-stone-900">
                    Welcome back — tap your name to start
                  </h2>
                  <p className="text-sm text-stone-600">
                    No password or PIN needed. Choose your card below or scan your printed QR badge.
                  </p>
                </div>

                {/* 2 Single-Tap Patient Avatar Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {QUICK_PATIENT_AVATARS.map(({ id, name, subtitle, Avatar }) => (
                    <button
                      key={id}
                      type="button"
                      disabled={busy}
                      onClick={() => void handleQuickAvatarTap(id)}
                      className="group text-left bg-[#FAF7F2] hover:bg-amber-50/70 border border-stone-200 hover:border-teal-700 rounded-2xl p-4 flex items-center gap-4 transition-all cursor-pointer disabled:opacity-60 min-h-[92px]"
                    >
                      <Avatar className="w-14 h-14 shrink-0 rounded-full ring-2 ring-white shadow-xs" />
                      <div className="min-w-0 flex-1">
                        <p className="text-lg font-display font-bold text-stone-900 group-hover:text-teal-800 truncate">
                          {name}
                        </p>
                        <p className="text-xs text-stone-600 mt-0.5 truncate">
                          {subtitle}
                        </p>
                        <p className="text-xs font-semibold text-amber-700 mt-1">
                          Tap to enter
                        </p>
                      </div>
                      <ChevronRight className="w-5 h-5 text-stone-400 group-hover:text-teal-700 shrink-0 transition-transform group-hover:translate-x-0.5" />
                    </button>
                  ))}
                </div>

                <div className="relative flex items-center py-1">
                  <div className="flex-grow border-t border-stone-200" />
                  <span className="shrink mx-3 text-xs font-medium text-stone-500">
                    Or use a caregiver-printed badge
                  </span>
                  <div className="flex-grow border-t border-stone-200" />
                </div>

                <QrScannerWidget onDetected={(raw) => void handleQrDetected(raw)} busy={busy} />
              </div>
            )}

            {/* MODE 2: CAREGIVER / DOCTOR SIGN IN */}
            {mode === 'staff_signin' && (
              <form onSubmit={handleStaffSignIn} className="space-y-4">
                <p className="text-sm text-stone-600">
                  Single sign-in for Family Caregivers and Hospital Doctors. Your account role automatically opens your assigned dashboard.
                </p>

                <div>
                  <label className="block text-sm font-semibold text-stone-800 mb-1">
                    Email Address
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="w-full rounded-xl border border-stone-300 bg-white px-4 py-3 text-base text-stone-900"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-stone-800 mb-1">
                    Password
                  </label>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full rounded-xl border border-stone-300 bg-white px-4 py-3 text-base text-stone-900"
                  />
                </div>

                <button
                  type="submit"
                  disabled={busy}
                  className="w-full py-3.5 bg-teal-700 hover:bg-teal-800 disabled:opacity-50 text-white text-base font-semibold rounded-xl cursor-pointer min-h-[50px] transition-colors"
                >
                  {busy ? 'Signing In...' : 'Sign In'}
                </button>
              </form>
            )}

            {/* MODE 3: CAREGIVER / DOCTOR FIRST-TIME SETUP */}
            {mode === 'register' && (
              <form onSubmit={handleRegister} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                    Select Care Team Role
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      { id: 'caregiver' as const, label: 'Family Caregiver', icon: Users },
                      { id: 'doctor' as const, label: 'Hospital Doctor', icon: Stethoscope },
                    ].map((opt) => {
                      const Icon = opt.icon;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setRegRole(opt.id)}
                          className={`p-3 rounded-xl border text-sm font-medium flex items-center justify-center gap-2 cursor-pointer transition-colors ${
                            regRole === opt.id
                              ? 'bg-teal-700 text-white border-teal-700'
                              : 'bg-[#FAF7F2] text-stone-700 border-stone-200 hover:bg-amber-50/60'
                          }`}
                        >
                          <Icon className="w-4 h-4" />
                          <span>{opt.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {regRole === 'caregiver' && unclaimedProfiles.length > 0 && (
                  <div>
                    <label className="block text-xs font-semibold text-stone-700 mb-1">
                      Link to an existing starter patient or create new
                    </label>
                    <select
                      value={claimProfileId}
                      onChange={(e) => setClaimProfileId(e.target.value)}
                      className="w-full rounded-xl border border-stone-300 px-3 py-2.5 text-sm bg-white text-stone-900"
                    >
                      <option value="">Create a brand-new patient profile</option>
                      {unclaimedProfiles.map((p) => (
                        <option key={p.id} value={p.id}>
                          Manage starter patient: {p.displayName}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-stone-700 mb-1">
                      Your Full Name
                    </label>
                    <input
                      type="text"
                      required
                      value={regName}
                      onChange={(e) => setRegName(e.target.value)}
                      placeholder={regRole === 'doctor' ? 'Dr. Ananya Sen' : 'Meera Sharma'}
                      className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-stone-900"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-stone-700 mb-1">
                      Email Address
                    </label>
                    <input
                      type="email"
                      required
                      value={regEmail}
                      onChange={(e) => setRegEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-stone-900"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-stone-700 mb-1">
                      Password (min 6 characters)
                    </label>
                    <input
                      type="password"
                      required
                      minLength={6}
                      value={regPassword}
                      onChange={(e) => setRegPassword(e.target.value)}
                      className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-stone-900"
                    />
                  </div>

                  {regRole === 'caregiver' && !claimProfileId && (
                    <div>
                      <label className="block text-xs font-semibold text-stone-700 mb-1">
                        Patient&apos;s Name
                      </label>
                      <input
                        type="text"
                        value={newPatientName}
                        onChange={(e) => setNewPatientName(e.target.value)}
                        placeholder="e.g., Ramesh Verma"
                        className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-stone-900"
                      />
                    </div>
                  )}

                  {regRole === 'doctor' && (
                    <div>
                      <label className="block text-xs font-semibold text-stone-700 mb-1">
                        Hospital / Memory Clinic
                      </label>
                      <input
                        type="text"
                        required
                        value={regHospital}
                        onChange={(e) => setRegHospital(e.target.value)}
                        placeholder="City Memory Care Clinic"
                        className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-stone-900"
                      />
                    </div>
                  )}
                </div>

                {regRole === 'doctor' && (
                  <div>
                    <label className="block text-xs font-semibold text-stone-700 mb-1">
                      Department
                    </label>
                    <input
                      type="text"
                      value={regDepartment}
                      onChange={(e) => setRegDepartment(e.target.value)}
                      placeholder="Geriatric Medicine"
                      className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-stone-900"
                    />
                  </div>
                )}

                {regRole === 'caregiver' && !claimProfileId && (
                  <div>
                    <label className="block text-xs font-semibold text-stone-700 mb-1">
                      Patient&apos;s Preferred Language
                    </label>
                    <select
                      value={regLanguage}
                      onChange={(e) => setRegLanguage(e.target.value as LanguageCode)}
                      className="w-full rounded-xl border border-stone-300 px-3 py-2.5 text-sm bg-white text-stone-900"
                    >
                      {SUPPORTED_LANGUAGES.map((l) => (
                        <option key={l.code} value={l.code}>
                          {l.englishName} ({l.nativeName})
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={busy}
                  className="w-full py-3.5 bg-teal-700 hover:bg-teal-800 disabled:opacity-50 text-white text-base font-semibold rounded-xl cursor-pointer min-h-[50px] transition-colors"
                >
                  {busy ? 'Creating Account...' : 'Create Account & Continue'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
