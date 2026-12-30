import React, { useState } from 'react';
import { Fingerprint, Lock, ShieldCheck, X } from 'lucide-react';
import { AuthUser } from '../types';
import { exitKioskPatientMode } from '../utils/api';

interface KioskExitModalProps {
  caregiverEmail?: string;
  hasBiometricPasskey: boolean;
  onUnlocked: (user: AuthUser) => void;
  onCancel: () => void;
}

export const KioskExitModal: React.FC<KioskExitModalProps> = ({
  caregiverEmail,
  hasBiometricPasskey,
  onUnlocked,
  onCancel,
}) => {
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handlePasswordUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password) return;
    setError(null);
    setLoading(true);
    try {
      const res = await exitKioskPatientMode({ password });
      onUnlocked(res.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to unlock Caregiver Hub.');
    } finally {
      setLoading(false);
    }
  };

  const handleBiometricUnlock = async () => {
    setError(null);
    if (!window.PublicKeyCredential || !navigator.credentials) {
      setError('Device biometrics are not supported in this browser. Please enter your Caregiver password.');
      return;
    }

    setLoading(true);
    try {
      const challenge = new Uint8Array(32);
      window.crypto.getRandomValues(challenge);
      const assertion = (await navigator.credentials.get({
        publicKey: {
          challenge,
          timeout: 45000,
          userVerification: 'required',
        },
      })) as PublicKeyCredential | null;

      if (!assertion || !assertion.id) {
        setError('Biometric check was cancelled. Please use your Caregiver password.');
        setLoading(false);
        return;
      }

      const res = await exitKioskPatientMode({
        biometricVerified: true,
        biometricAssertionId: assertion.id,
      });
      onUnlocked(res.user);
    } catch {
      setError(
        'Biometric unlock is unavailable in this window. Please enter your Caregiver password below.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-stone-900/60 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="kiosk-unlock-title"
    >
      <div className="w-full max-w-md bg-white border border-stone-200 rounded-2xl p-6 shadow-xl space-y-5">
        <div className="flex items-start justify-between gap-4 border-b border-stone-200/70 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-700 shrink-0">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <h2 id="kiosk-unlock-title" className="text-lg font-display font-bold text-stone-900">
                Caregiver Unlock
              </h2>
              <p className="text-xs text-stone-500">
                Patient Kiosk Mode is active. Verify caregiver access to return to settings.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onCancel}
            aria-label="Stay in Patient Mode"
            className="p-2 text-stone-500 hover:text-stone-800 rounded-lg hover:bg-[#FAF7F2] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {caregiverEmail && (
          <div className="flex items-center gap-2 text-xs text-stone-600 bg-[#FAF7F2] border border-stone-200 rounded-lg px-3 py-2">
            <ShieldCheck className="w-4 h-4 text-teal-700 shrink-0" />
            <span>
              Locked by: <strong className="text-stone-900">{caregiverEmail}</strong>
            </span>
          </div>
        )}

        {hasBiometricPasskey && (
          <button
            type="button"
            disabled={loading}
            onClick={() => void handleBiometricUnlock()}
            className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 bg-stone-900 hover:bg-stone-800 disabled:opacity-60 text-white text-sm font-semibold rounded-xl cursor-pointer min-h-[44px]"
          >
            <Fingerprint className="w-4 h-4" />
            <span>Use Device Biometric / Passkey</span>
          </button>
        )}

        <form onSubmit={handlePasswordUnlock} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1.5">
              Caregiver Password
            </label>
            <input
              type="password"
              required
              autoFocus
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter caregiver password"
              className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-stone-900"
            />
          </div>

          {error && (
            <p className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
              {error}
            </p>
          )}

          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onCancel}
              className="px-4 py-2 text-sm font-medium text-stone-700 bg-[#F4EFE6] hover:bg-stone-200/80 rounded-xl cursor-pointer min-h-[42px]"
            >
              Stay in Patient Mode
            </button>
            <button
              type="submit"
              disabled={loading || !password}
              className="px-4 py-2 text-sm font-semibold text-white bg-teal-700 hover:bg-teal-800 disabled:opacity-50 rounded-xl cursor-pointer min-h-[42px]"
            >
              {loading ? 'Checking...' : 'Unlock Caregiver Hub'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
