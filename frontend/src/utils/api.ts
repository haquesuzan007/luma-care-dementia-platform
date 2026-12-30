import {
  AbdmConsentLinkRecord,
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
  UserRole,
} from '../types';

// Bearer token held strictly in JS memory (never localStorage or sessionStorage)
let memoryToken: string | null = null;

export function setMemoryToken(token: string | null): void {
  memoryToken = token;
}

async function apiFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    'X-Requested-With': 'XMLHttpRequest',
    ...(init.headers as Record<string, string> | undefined),
  };

  if (memoryToken) {
    headers.Authorization = `Bearer ${memoryToken}`;
  }

  const res = await fetch(path, {
    ...init,
    credentials: 'include',
    headers,
  });

  const data = (await res.json().catch(() => ({}))) as T & { error?: string };
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

export interface BootstrapOptions {
  unclaimedStarterProfiles: {
    id: string;
    displayName: string;
    preferredLanguage: LanguageCode;
  }[];
}

export function fetchBootstrapOptions(): Promise<BootstrapOptions> {
  return apiFetch<BootstrapOptions>('/api/auth/bootstrap-options');
}

export async function restoreSession(): Promise<{ user: AuthUser; token: string } | null> {
  try {
    const data = await apiFetch<{ user: AuthUser; token: string }>('/api/auth/session');
    setMemoryToken(data.token);
    return data;
  } catch {
    return null;
  }
}

export async function loginWithEmail(
  email: string,
  password: string
): Promise<{ user: AuthUser; token: string }> {
  const data = await apiFetch<{ user: AuthUser; token: string }>('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
  setMemoryToken(data.token);
  return data;
}

export async function registerAccount(payload: {
  role: Extract<UserRole, 'caregiver' | 'doctor'>;
  fullName: string;
  email: string;
  password: string;
  hospitalName?: string;
  department?: string;
  claimProfileId?: string;
  patientName?: string;
  preferredLanguage?: LanguageCode;
}): Promise<{ user: AuthUser; token: string }> {
  const data = await apiFetch<{ user: AuthUser; token: string }>('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  setMemoryToken(data.token);
  return data;
}

export async function enablePersistentPatientDevice(
  profileId: string
): Promise<{ ok: boolean; user: AuthUser; token: string }> {
  const data = await apiFetch<{ ok: boolean; user: AuthUser; token: string }>(
    `/api/profiles/${encodeURIComponent(profileId)}/device-token`,
    { method: 'POST' }
  );
  setMemoryToken(data.token);
  return data;
}

export function revokePersistentPatientDevices(profileId: string): Promise<{ ok: boolean }> {
  return apiFetch(`/api/profiles/${encodeURIComponent(profileId)}/device-token`, {
    method: 'DELETE',
  });
}

export async function enterKioskPatientMode(
  profileId: string
): Promise<{ user: AuthUser; token: string }> {
  const data = await apiFetch<{ user: AuthUser; token: string }>('/api/auth/kiosk/enter', {
    method: 'POST',
    body: JSON.stringify({ profileId }),
  });
  setMemoryToken(data.token);
  return data;
}

export async function exitKioskPatientMode(payload: {
  password?: string;
  biometricVerified?: boolean;
  biometricAssertionId?: string;
}): Promise<{ user: AuthUser; token: string }> {
  const data = await apiFetch<{ user: AuthUser; token: string }>('/api/auth/kiosk/exit', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  setMemoryToken(data.token);
  return data;
}

export function registerBiometricPasskey(credentialId: string): Promise<{ ok: boolean }> {
  return apiFetch('/api/auth/biometric/register', {
    method: 'POST',
    body: JSON.stringify({ credentialId }),
  });
}

export function generatePatientQrBadge(
  profileId: string,
  rotate = false
): Promise<{ badge: PatientQrBadgeRecord }> {
  return apiFetch(`/api/profiles/${encodeURIComponent(profileId)}/qr-badge`, {
    method: 'POST',
    body: JSON.stringify({ rotate }),
  });
}

export function revokePatientQrBadge(profileId: string): Promise<{ ok: boolean }> {
  return apiFetch(`/api/profiles/${encodeURIComponent(profileId)}/qr-badge`, {
    method: 'DELETE',
  });
}

export async function loginWithPatientQrBadge(
  qrData: string
): Promise<{ user: AuthUser; token: string }> {
  const data = await apiFetch<{ user: AuthUser; token: string }>('/api/auth/patient-qr', {
    method: 'POST',
    body: JSON.stringify({ qrData }),
  });
  setMemoryToken(data.token);
  return data;
}

export async function loginWithPatientQuickAvatar(
  avatarId: 'meera-devi' | 'raghav-rao'
): Promise<{ user: AuthUser; token: string }> {
  const data = await apiFetch<{ user: AuthUser; token: string }>('/api/auth/patient-quick-enter', {
    method: 'POST',
    body: JSON.stringify({ avatarId }),
  });
  setMemoryToken(data.token);
  return data;
}

export async function logoutAccount(): Promise<void> {
  try {
    await apiFetch('/api/auth/logout', { method: 'POST' });
  } finally {
    setMemoryToken(null);
  }
}

export interface WorkspacePayload {
  user: AuthUser;
  profiles: ParticipantProfile[];
  sessions: EngagementSession[];
  careLinks: CareLinkRecord[];
  shareCodes: ShareCodeRecord[];
  qrBadges: PatientQrBadgeRecord[];
  tempDoctorPasses: TemporaryDoctorPassRecord[];
  abdmConsents: AbdmConsentLinkRecord[];
  hasBiometricPasskey: boolean;
}

export function fetchWorkspace(): Promise<WorkspacePayload> {
  return apiFetch<WorkspacePayload>('/api/workspace');
}

export function createPatientProfile(payload: {
  displayName: string;
  preferredLanguage: LanguageCode;
}): Promise<{ profile: ParticipantProfile }> {
  return apiFetch('/api/profiles', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function updatePatientProfile(
  profileId: string,
  patch: Partial<ParticipantProfile>
): Promise<{ profile: ParticipantProfile }> {
  return apiFetch(`/api/profiles/${encodeURIComponent(profileId)}`, {
    method: 'PATCH',
    body: JSON.stringify(patch),
  });
}

export function createEngagementSession(payload: {
  profileId: string;
  categoryId: string;
  activityTitle: string;
  languageUsed: LanguageCode;
  durationSeconds: number;
  participantMood: ParticipantMood;
  reflectionNote?: string;
  recommendedRank?: number;
  positiveTaps?: number;
  timeOfDay?: TimeOfDayBucket;
  moodAfter?: ParticipantMood;
  isPartial?: boolean;
}): Promise<{ session: EngagementSession }> {
  return apiFetch('/api/sessions', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function requestCompanionReply(payload: {
  profileId: string;
  message: string;
  language: LanguageCode;
}): Promise<{ reply: string; source: string }> {
  return apiFetch('/api/companion/reply', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function submitCaregiverFeedback(
  sessionId: string,
  caregiverComfort: CaregiverComfortRating,
  caregiverObservation: string,
  preComfortScore?: number,
  postComfortScore?: number
): Promise<{ session: EngagementSession }> {
  return apiFetch(`/api/sessions/${encodeURIComponent(sessionId)}/feedback`, {
    method: 'PATCH',
    body: JSON.stringify({
      caregiverComfort,
      caregiverObservation,
      preComfortScore,
      postComfortScore,
    }),
  });
}

export function generateShareCode(profileId: string): Promise<{ shareCode: ShareCodeRecord }> {
  return apiFetch('/api/care-links/share-code', {
    method: 'POST',
    body: JSON.stringify({ profileId }),
  });
}

export function createTempDoctorPass(
  profileId: string
): Promise<{ tempPass: TemporaryDoctorPassRecord }> {
  return apiFetch('/api/care-links/temp-pass', {
    method: 'POST',
    body: JSON.stringify({ profileId }),
  });
}

export function revokeTempDoctorPass(passId: string): Promise<{ ok: boolean }> {
  return apiFetch(`/api/care-links/temp-pass/${encodeURIComponent(passId)}`, {
    method: 'DELETE',
  });
}

export function createAbdmConsentLink(payload: {
  profileId: string;
  abhaNumber?: string;
  abhaAddress?: string;
  scopes: string[];
}): Promise<{ abdmConsent: AbdmConsentLinkRecord; profile: ParticipantProfile }> {
  return apiFetch('/api/care-links/abdm-consent', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function requestDoctorAccessByCode(
  code: string
): Promise<{ careLink: CareLinkRecord; message: string }> {
  return apiFetch('/api/care-links/request', {
    method: 'POST',
    body: JSON.stringify({ code }),
  });
}

export function updateDoctorCareLinkStatus(
  linkId: string,
  status: Extract<CareLinkStatus, 'approved' | 'declined' | 'revoked'>
): Promise<{ careLink: CareLinkRecord }> {
  return apiFetch(`/api/care-links/${encodeURIComponent(linkId)}`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  });
}
