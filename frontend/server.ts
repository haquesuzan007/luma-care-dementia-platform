import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import type { NextFunction, Request, Response } from 'express';

type UserRole = 'patient' | 'caregiver' | 'doctor';
type CareLinkStatus = 'pending' | 'approved' | 'declined' | 'revoked';
type PatientAuthMethod = 'device_token' | 'kiosk' | 'qr_badge' | 'quick_avatar';

interface UserRecord {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  hospitalName?: string;
  department?: string;
  linkedProfileId?: string;
  passwordHash: string;
  passwordSalt: string;
  biometricChallengeId?: string;
  createdAt: string;
}

interface CareLinkRecord {
  id: string;
  userId: string;
  profileId: string;
  role: 'caregiver' | 'doctor';
  status: CareLinkStatus;
  relationshipLabel: string;
  hospitalName?: string;
  requestedAt: string;
  updatedAt: string;
}

interface ShareCodeRecord {
  code: string;
  profileId: string;
  createdByUserId: string;
  createdAt: string;
  expiresAt: string;
  active: boolean;
}

interface PatientQrBadgeRecord {
  badgeId: string;
  code: string;
  qrPayload: string;
  profileId: string;
  patientName: string;
  createdByUserId: string;
  createdAt: string;
  active: boolean;
  permanent?: boolean;
}

interface TemporaryDoctorPassRecord {
  passId: string;
  profileId: string;
  pin: string;
  passCode: string;
  sharePath: string;
  createdByUserId: string;
  createdAt: string;
  expiresAt: string;
  active: boolean;
}

interface AbdmConsentLinkRecord {
  consentId: string;
  profileId: string;
  abhaNumber?: string;
  abhaAddress?: string;
  scopes: string[];
  createdByUserId: string;
  createdAt: string;
  expiresAt: string;
  status: 'active' | 'revoked';
}

interface ConsentRecord {
  sessionLoggingAllowed: boolean;
  caregiverNotesAllowed: boolean;
  doctorSummaryAllowed: boolean;
  voiceAssistanceEnabled: boolean;
  consentUpdatedAt: string;
  consentRecordedBy: string;
}

interface HospitalIntroductionMeta {
  hospitalName: string;
  doctorName: string;
  department: string;
  homeTransitionGuidance: string;
}

interface ParticipantProfile {
  id: string;
  displayName: string;
  preferredHonorific: string;
  preferredLanguage: 'en' | 'hi' | 'bn' | 'ta' | 'kn';
  interests: string[];
  comfortPace: 'gentle' | 'moderate';
  caregiverName: string;
  caregiverRelationship: string;
  pinnedCategory?: string | null;
  deviceTokenVersion?: number;
  permanentQrId?: string;
  abhaNumber?: string;
  abhaAddress?: string;
  consent: ConsentRecord;
  hospitalContext?: HospitalIntroductionMeta;
  createdAt: string;
}

interface EngagementSession {
  id: string;
  profileId: string;
  categoryId: string;
  activityTitle: string;
  languageUsed: 'en' | 'hi' | 'bn' | 'ta' | 'kn';
  startedAt: string;
  durationSeconds: number;
  participantMood: 'peaceful' | 'joyful' | 'curious' | 'tired';
  reflectionNote?: string;
  caregiverComfort?: 'enjoyed' | 'neutral' | 'needed_support' | 'too_tiring';
  caregiverObservation?: string;
  preComfortScore?: number;
  postComfortScore?: number;
  recommendedRank?: number;
}

interface LumaStore {
  users: UserRecord[];
  profiles: ParticipantProfile[];
  careLinks: CareLinkRecord[];
  shareCodes: ShareCodeRecord[];
  qrBadges: PatientQrBadgeRecord[];
  tempDoctorPasses: TemporaryDoctorPassRecord[];
  abdmConsents: AbdmConsentLinkRecord[];
  sessions: EngagementSession[];
}

interface TokenPayload {
  sub: string;
  role: UserRole;
  exp: number;
  kioskLocked?: boolean;
  kioskProfileId?: string;
  kioskCaregiverId?: string;
  patientAuthMethod?: PatientAuthMethod;
  deviceVersion?: number;
  profileId?: string;
}

interface AuthenticatedRequest extends Request {
  authUser?: UserRecord;
  tokenPayload?: TokenPayload;
  authViaCookie?: boolean;
}

const PORT = Number(process.env.PORT) || 3000;
const SESSION_SECRET =
  process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');

const DATA_DIR = path.resolve(process.cwd(), '.luma_data');
const STORE_PATH = path.resolve(DATA_DIR, 'store.json');

const PATIENT_COOKIE_NAME = 'luma_patient_session';

function daysAgoIso(daysAgo: number, hour = 10): string {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  d.setHours(hour, 15, 0, 0);
  return d.toISOString();
}

function buildRecentDemoSessionsForProfile(profileId: string, lang: 'en' | 'hi' | 'bn' | 'ta' | 'kn'): EngagementSession[] {
  const templates: {
    daysAgo: number;
    categoryId: string;
    activityTitle: string;
    durationSeconds: number;
    mood: 'peaceful' | 'joyful' | 'curious' | 'tired';
    comfort: 'enjoyed' | 'neutral' | 'needed_support' | 'too_tiring';
    pre: number;
    post: number;
    note: string;
  }[] = [
    { daysAgo: 26, categoryId: 'music_rhythm', activityTitle: 'Music & Sounds', durationSeconds: 420, mood: 'joyful', comfort: 'enjoyed', pre: 3, post: 5, note: 'Hummed along with classical notes.' },
    { daysAgo: 23, categoryId: 'word_association', activityTitle: 'Words & Sayings', durationSeconds: 360, mood: 'curious', comfort: 'enjoyed', pre: 3, post: 4, note: 'Smiled recalling childhood proverbs.' },
    { daysAgo: 20, categoryId: 'reminiscence', activityTitle: 'Memories & Stories', durationSeconds: 480, mood: 'peaceful', comfort: 'enjoyed', pre: 2, post: 4, note: 'Talked warmly about veranda mornings.' },
    { daysAgo: 17, categoryId: 'visual_matching', activityTitle: 'Match the Flowers', durationSeconds: 390, mood: 'peaceful', comfort: 'neutral', pre: 3, post: 4, note: 'Matched jasmine and marigold cards calmly.' },
    { daysAgo: 14, categoryId: 'daily_sequencing', activityTitle: 'Daily Steps', durationSeconds: 330, mood: 'joyful', comfort: 'enjoyed', pre: 3, post: 5, note: 'Completed morning tea steps confidently.' },
    { daysAgo: 11, categoryId: 'mindful_breathing', activityTitle: 'Calm Breathing', durationSeconds: 300, mood: 'peaceful', comfort: 'enjoyed', pre: 2, post: 4, note: 'Breathing slowed and shoulders relaxed.' },
    { daysAgo: 8, categoryId: 'music_rhythm', activityTitle: 'Music & Sounds', durationSeconds: 510, mood: 'joyful', comfort: 'enjoyed', pre: 3, post: 5, note: 'Tapped rhythm smoothly with morning tea.' },
    { daysAgo: 5, categoryId: 'reminiscence', activityTitle: 'Memories & Stories', durationSeconds: 450, mood: 'peaceful', comfort: 'enjoyed', pre: 3, post: 5, note: 'Shared garden marigold stories.' },
    { daysAgo: 3, categoryId: 'word_association', activityTitle: 'Words & Sayings', durationSeconds: 380, mood: 'curious', comfort: 'enjoyed', pre: 4, post: 5, note: 'Engaged eagerly with monsoon sayings.' },
    { daysAgo: 1, categoryId: 'mindful_breathing', activityTitle: 'Calm Breathing', durationSeconds: 340, mood: 'peaceful', comfort: 'enjoyed', pre: 3, post: 4, note: 'Settled calmly before afternoon rest.' },
  ];

  return templates.map((t, idx) => ({
    id: `seed-${profileId}-${idx + 1}`,
    profileId,
    categoryId: t.categoryId,
    activityTitle: t.activityTitle,
    languageUsed: lang,
    startedAt: daysAgoIso(t.daysAgo, 9 + (idx % 3)),
    durationSeconds: t.durationSeconds,
    participantMood: t.mood,
    caregiverComfort: t.comfort,
    caregiverObservation: t.note,
    preComfortScore: t.pre,
    postComfortScore: t.post,
    recommendedRank: (idx % 3) + 1,
  }));
}

function createStarterStore(): LumaStore {
  return {
    users: [],
    profiles: [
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
        deviceTokenVersion: 1,
        permanentQrId: 'LUMA-LIFE-ASHA01',
        abhaNumber: '91-4283-7710-2045',
        abhaAddress: 'ashadevi@abdm',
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
        deviceTokenVersion: 1,
        permanentQrId: 'LUMA-LIFE-RAGH02',
        abhaNumber: '91-5839-1204-8821',
        abhaAddress: 'raghavannair@abdm',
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
    ],
    careLinks: [],
    shareCodes: [],
    qrBadges: [],
    tempDoctorPasses: [],
    abdmConsents: [],
    sessions: [
      ...buildRecentDemoSessionsForProfile('prof-asha', 'hi'),
      ...buildRecentDemoSessionsForProfile('prof-raghavan', 'ta'),
    ],
  };
}

function loadStore(): LumaStore {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (!STORE_PATH.startsWith(DATA_DIR + path.sep)) {
      return createStarterStore();
    }
    if (!fs.existsSync(STORE_PATH)) {
      const initial = createStarterStore();
      fs.writeFileSync(STORE_PATH, JSON.stringify(initial, null, 2), 'utf8');
      return initial;
    }
    const raw = fs.readFileSync(STORE_PATH, 'utf8');
    const parsed = JSON.parse(raw) as Partial<LumaStore>;
    const base = createStarterStore();
    const loaded: LumaStore = {
      users: Array.isArray(parsed.users) ? parsed.users : base.users,
      profiles: Array.isArray(parsed.profiles) ? parsed.profiles : base.profiles,
      careLinks: Array.isArray(parsed.careLinks) ? parsed.careLinks : base.careLinks,
      shareCodes: Array.isArray(parsed.shareCodes) ? parsed.shareCodes : base.shareCodes,
      qrBadges: Array.isArray(parsed.qrBadges) ? parsed.qrBadges : [],
      tempDoctorPasses: Array.isArray(parsed.tempDoctorPasses) ? parsed.tempDoctorPasses : [],
      abdmConsents: Array.isArray(parsed.abdmConsents) ? parsed.abdmConsents : [],
      sessions: Array.isArray(parsed.sessions) ? parsed.sessions : base.sessions,
    };

    // Ensure starter profiles always have a permanent lifelong QR ID and recent 30-day sessions for analytics
    for (const prof of loaded.profiles) {
      if (!prof.permanentQrId) {
        const cleanTag = prof.id.replace(/[^a-zA-Z0-9]/g, '').toUpperCase().slice(-6);
        prof.permanentQrId = `LUMA-LIFE-${cleanTag}`;
      }
      const existingCount = loaded.sessions.filter((s) => s.profileId === prof.id).length;
      if (existingCount < 4) {
        const demoRows = buildRecentDemoSessionsForProfile(prof.id, prof.preferredLanguage);
        for (const row of demoRows) {
          if (!loaded.sessions.some((s) => s.id === row.id)) {
            loaded.sessions.push(row);
          }
        }
      }
    }

    return loaded;
  } catch {
    return createStarterStore();
  }
}

let store: LumaStore = loadStore();

function persistStore(): void {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (STORE_PATH.startsWith(DATA_DIR + path.sep)) {
      fs.writeFileSync(STORE_PATH, JSON.stringify(store, null, 2), 'utf8');
    }
  } catch {
    // Non-fatal
  }
}

function hashSecret(secret: string, salt?: string): { hash: string; salt: string } {
  const actualSalt = salt || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(secret, actualSalt, 64).toString('hex');
  return { hash: derived, salt: actualSalt };
}

function verifySecret(secret: string, expectedHash: string, salt: string): boolean {
  const { hash } = hashSecret(secret, salt);
  const a = Buffer.from(hash, 'hex');
  const b = Buffer.from(expectedHash, 'hex');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

function signPayload(payload: Omit<TokenPayload, 'exp'>, ttlSeconds: number): string {
  const fullPayload: TokenPayload = {
    ...payload,
    exp: Math.floor(Date.now() / 1000) + ttlSeconds,
  };
  const encoded = Buffer.from(JSON.stringify(fullPayload)).toString('base64url');
  const sig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encoded)
    .digest('base64url');
  return `${encoded}.${sig}`;
}

function verifyToken(token: string): TokenPayload | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 2) return null;
    const [encoded, sig] = parts;
    const expectedSig = crypto
      .createHmac('sha256', SESSION_SECRET)
      .update(encoded)
      .digest('base64url');
    const a = Buffer.from(sig);
    const b = Buffer.from(expectedSig);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as TokenPayload;
    if (!parsed.sub || !parsed.role || parsed.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function parseCookies(cookieHeader: string | undefined): Record<string, string> {
  const result: Record<string, string> = {};
  if (!cookieHeader) return result;
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = decodeURIComponent(part.slice(idx + 1).trim());
    result[key] = val;
  }
  return result;
}

function setPersistentPatientCookie(res: Response, token: string, maxAgeSeconds = 60 * 60 * 24 * 30): void {
  res.setHeader(
    'Set-Cookie',
    `${PATIENT_COOKIE_NAME}=${encodeURIComponent(token)}; HttpOnly; Secure; SameSite=None; Partitioned; Path=/; Max-Age=${maxAgeSeconds}`
  );
}

function clearPersistentPatientCookie(res: Response): void {
  res.setHeader(
    'Set-Cookie',
    `${PATIENT_COOKIE_NAME}=; HttpOnly; Secure; SameSite=None; Partitioned; Path=/; Max-Age=0`
  );
}

function isSameOriginMutation(req: Request): boolean {
  const xrw = req.get('x-requested-with');
  if (xrw === 'XMLHttpRequest') return true;
  const origin = req.get('origin');
  const host = req.get('x-forwarded-host') || req.get('host');
  if (!origin || !host) return false;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

function buildClientAuthUser(user: UserRecord, payload: TokenPayload) {
  if (payload.kioskLocked && payload.kioskProfileId) {
    const profile = store.profiles.find((p) => p.id === payload.kioskProfileId);
    return {
      id: `kiosk-${payload.kioskProfileId}`,
      email: '',
      fullName: profile?.displayName ?? 'Patient',
      role: 'patient' as UserRole,
      linkedProfileId: payload.kioskProfileId,
      kioskLocked: true,
      kioskCaregiverEmail: user.email,
      patientAuthMethod: 'kiosk' as PatientAuthMethod,
    };
  }

  if (payload.role === 'patient') {
    const pId = payload.profileId || user.linkedProfileId;
    const profile = store.profiles.find((p) => p.id === pId);
    return {
      id: user.id,
      email: '',
      fullName: profile?.displayName ?? user.fullName,
      role: 'patient' as UserRole,
      linkedProfileId: pId,
      kioskLocked: false,
      patientAuthMethod: payload.patientAuthMethod ?? 'device_token',
    };
  }

  return {
    id: user.id,
    email: user.email,
    fullName: user.fullName,
    role: user.role,
    hospitalName: user.hospitalName,
    department: user.department,
    linkedProfileId: user.linkedProfileId,
  };
}

function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  const authHeader = req.get('authorization');
  let token: string | null = null;
  let viaCookie = false;

  // Prefer persistent kiosk/device cookie if locked in kiosk mode, otherwise Bearer
  const cookies = parseCookies(req.headers.cookie);
  const cookieToken = cookies[PATIENT_COOKIE_NAME];

  if (authHeader && authHeader.startsWith('Bearer ')) {
    token = authHeader.slice(7).trim();
  } else if (cookieToken) {
    token = cookieToken;
    viaCookie = true;
  }

  if (!token) {
    res.status(401).json({ error: 'Authentication required' });
    return;
  }

  const payload = verifyToken(token);
  if (!payload) {
    res.status(401).json({ error: 'Session expired or invalid' });
    return;
  }

  if (
    viaCookie &&
    ['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method.toUpperCase()) &&
    !isSameOriginMutation(req)
  ) {
    res.status(403).json({ error: 'Origin verification failed' });
    return;
  }

  // If this is a persistent patient device token, check revocation version
  if (payload.patientAuthMethod === 'device_token' && payload.profileId) {
    const profile = store.profiles.find((p) => p.id === payload.profileId);
    if (!profile || (profile.deviceTokenVersion ?? 1) !== payload.deviceVersion) {
      clearPersistentPatientCookie(res);
      res.status(401).json({ error: 'This device access was revoked by the caregiver.' });
      return;
    }
    req.authUser = {
      id: `device-${profile.id}`,
      email: '',
      fullName: profile.displayName,
      role: 'patient',
      linkedProfileId: profile.id,
      passwordHash: '',
      passwordSalt: '',
      createdAt: profile.createdAt,
    };
    req.tokenPayload = payload;
    req.authViaCookie = viaCookie;
    next();
    return;
  }

  // If this is a QR badge patient session, verify badge is still active
  if (payload.patientAuthMethod === 'qr_badge' && payload.profileId) {
    const profile = store.profiles.find((p) => p.id === payload.profileId);
    const activeBadge = store.qrBadges.find(
      (b) => b.badgeId === payload.sub && b.active && b.profileId === payload.profileId
    );
    if (!profile || !activeBadge) {
      res.status(401).json({ error: 'This Patient QR badge is no longer active.' });
      return;
    }
    req.authUser = {
      id: activeBadge.badgeId,
      email: '',
      fullName: profile.displayName,
      role: 'patient',
      linkedProfileId: profile.id,
      passwordHash: '',
      passwordSalt: '',
      createdAt: profile.createdAt,
    };
    req.tokenPayload = payload;
    req.authViaCookie = viaCookie;
    next();
    return;
  }

  // If this is a Quick Avatar instant patient session, verify profile exists
  if (payload.patientAuthMethod === 'quick_avatar' && payload.profileId) {
    const profile = store.profiles.find((p) => p.id === payload.profileId);
    if (!profile) {
      res.status(401).json({ error: 'Patient profile not found.' });
      return;
    }
    req.authUser = {
      id: `avatar-${profile.id}`,
      email: '',
      fullName: profile.displayName,
      role: 'patient',
      linkedProfileId: profile.id,
      passwordHash: '',
      passwordSalt: '',
      createdAt: profile.createdAt,
    };
    req.tokenPayload = payload;
    req.authViaCookie = viaCookie;
    next();
    return;
  }

  // Standard Caregiver / Doctor / Kiosk-Locked Caregiver user lookup
  const userId = payload.kioskLocked ? payload.kioskCaregiverId || payload.sub : payload.sub;
  const user = store.users.find((u) => u.id === userId);
  if (!user) {
    res.status(401).json({ error: 'Account not found' });
    return;
  }

  req.authUser = user;
  req.tokenPayload = payload;
  req.authViaCookie = viaCookie;
  next();
}

function getEffectiveRole(req: AuthenticatedRequest): UserRole {
  if (req.tokenPayload?.kioskLocked) return 'patient';
  return req.authUser?.role ?? 'patient';
}

function getAccessibleProfiles(req: AuthenticatedRequest): ParticipantProfile[] {
  const user = req.authUser!;
  const effectiveRole = getEffectiveRole(req);

  if (effectiveRole === 'patient') {
    const pId = req.tokenPayload?.kioskProfileId || req.tokenPayload?.profileId || user.linkedProfileId;
    return store.profiles.filter((p) => p.id === pId);
  }

  const approvedProfileIds = new Set(
    store.careLinks
      .filter(
        (l) =>
          l.userId === user.id &&
          l.role === effectiveRole &&
          l.status === 'approved'
      )
      .map((l) => l.profileId)
  );
  return store.profiles.filter((p) => {
    if (!approvedProfileIds.has(p.id)) return false;
    if (effectiveRole === 'doctor' && !p.consent.doctorSummaryAllowed) {
      return false;
    }
    return true;
  });
}

function canAccessProfile(req: AuthenticatedRequest, profileId: string): boolean {
  return getAccessibleProfiles(req).some((p) => p.id === profileId);
}

function isApprovedCaregiver(req: AuthenticatedRequest, profileId: string): boolean {
  if (getEffectiveRole(req) !== 'caregiver') return false;
  return store.careLinks.some(
    (l) =>
      l.userId === req.authUser!.id &&
      l.profileId === profileId &&
      l.role === 'caregiver' &&
      l.status === 'approved'
  );
}

function isApprovedDoctor(req: AuthenticatedRequest, profileId: string): boolean {
  if (getEffectiveRole(req) !== 'doctor') return false;
  const profile = store.profiles.find((p) => p.id === profileId);
  if (!profile || !profile.consent.doctorSummaryAllowed) return false;
  return store.careLinks.some(
    (l) =>
      l.userId === req.authUser!.id &&
      l.profileId === profileId &&
      l.role === 'doctor' &&
      l.status === 'approved'
  );
}

function generateCode(prefix: string): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const bytes = crypto.randomBytes(6);
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars[bytes[i] % chars.length];
  }
  return `${prefix}-${code.slice(0, 4)}-${code.slice(4)}`;
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '256kb' }));

  // Public bootstrap options: lists unclaimed starter profiles for first-time caregiver registration
  app.get('/api/auth/bootstrap-options', (_req, res) => {
    const claimedByCaregiver = new Set(
      store.careLinks.filter((l) => l.role === 'caregiver' && l.status === 'approved').map((l) => l.profileId)
    );

    const unclaimedStarterProfiles = store.profiles
      .filter((p) => !claimedByCaregiver.has(p.id))
      .map((p) => ({
        id: p.id,
        displayName: p.displayName,
        preferredLanguage: p.preferredLanguage,
      }));

    res.json({ unclaimedStarterProfiles });
  });

  // Check current session (persistent device token, kiosk lock cookie, or Bearer)
  app.get('/api/auth/session', requireAuth, (req: AuthenticatedRequest, res) => {
    const user = req.authUser!;
    const payload = req.tokenPayload!;
    const freshToken = signPayload(
      {
        sub: payload.sub,
        role: payload.role,
        kioskLocked: payload.kioskLocked,
        kioskProfileId: payload.kioskProfileId,
        kioskCaregiverId: payload.kioskCaregiverId,
        patientAuthMethod: payload.patientAuthMethod,
        deviceVersion: payload.deviceVersion,
        profileId: payload.profileId,
      },
      payload.patientAuthMethod === 'device_token' ? 86400 * 30 : 86400 * 7
    );

    res.json({
      user: buildClientAuthUser(user, payload),
      token: freshToken,
    });
  });

  // Caregiver / Doctor Registration (Patients do NOT need passwords or PINs!)
  app.post('/api/auth/register', (req, res) => {
    const {
      role,
      fullName,
      email,
      password,
      hospitalName,
      department,
      claimProfileId,
      patientName,
      preferredLanguage,
    } = req.body ?? {};

    if (!role || !['caregiver', 'doctor'].includes(role)) {
      res.status(400).json({ error: 'Caregiver or Doctor role is required.' });
      return;
    }

    const cleanEmail = String(email || '').trim().toLowerCase();
    const cleanFullName = String(fullName || '').trim();
    const cleanPassword = String(password || '');

    if (!cleanFullName || !cleanEmail || cleanPassword.length < 6) {
      res.status(400).json({
        error: 'Name, valid email, and password (at least 6 characters) are required.',
      });
      return;
    }

    if (store.users.some((u) => u.email.toLowerCase() === cleanEmail)) {
      res.status(409).json({ error: 'An account with this email already exists.' });
      return;
    }

    const { hash, salt } = hashSecret(cleanPassword);
    const user: UserRecord = {
      id: `usr-${crypto.randomUUID().slice(0, 8)}`,
      email: cleanEmail,
      fullName: cleanFullName,
      role,
      hospitalName: role === 'doctor' ? String(hospitalName || 'Memory Care Clinic').trim() : undefined,
      department: role === 'doctor' ? String(department || 'Geriatrics').trim() : undefined,
      passwordHash: hash,
      passwordSalt: salt,
      createdAt: new Date().toISOString(),
    };
    store.users.push(user);

    if (role === 'caregiver') {
      let profileToLink: ParticipantProfile | undefined;
      if (claimProfileId) {
        const hasCaregiver = store.careLinks.some(
          (l) => l.profileId === claimProfileId && l.role === 'caregiver' && l.status === 'approved'
        );
        if (!hasCaregiver) {
          profileToLink = store.profiles.find((p) => p.id === claimProfileId);
        }
      }

      if (!profileToLink) {
        const pName = String(patientName || '').trim() || `${cleanFullName}'s Loved One`;
        profileToLink = {
          id: `prof-${crypto.randomUUID().slice(0, 8)}`,
          displayName: pName,
          preferredHonorific: '',
          preferredLanguage: ['en', 'hi', 'bn', 'ta', 'kn'].includes(preferredLanguage)
            ? preferredLanguage
            : 'en',
          interests: ['Family Stories', 'Quiet Meditation'],
          comfortPace: 'gentle',
          caregiverName: cleanFullName,
          caregiverRelationship: 'Primary Caregiver',
          pinnedCategory: null,
          deviceTokenVersion: 1,
          consent: {
            sessionLoggingAllowed: true,
            caregiverNotesAllowed: true,
            doctorSummaryAllowed: true,
            voiceAssistanceEnabled: true,
            consentUpdatedAt: new Date().toISOString(),
            consentRecordedBy: cleanFullName,
          },
          createdAt: new Date().toISOString(),
        };
        store.profiles.push(profileToLink);
      } else {
        profileToLink.caregiverName = cleanFullName;
      }

      store.careLinks.push({
        id: `link-${crypto.randomUUID().slice(0, 8)}`,
        userId: user.id,
        profileId: profileToLink.id,
        role: 'caregiver',
        status: 'approved',
        relationshipLabel: 'Primary Caregiver',
        requestedAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });
    }

    persistStore();
    const payload: Omit<TokenPayload, 'exp'> = { sub: user.id, role: user.role };
    const token = signPayload(payload, 86400 * 7);
    res.status(201).json({
      user: buildClientAuthUser(user, { ...payload, exp: Math.floor(Date.now() / 1000) + 86400 * 7 }),
      token,
    });
  });

  // Caregiver / Doctor Email + Password Sign-In
  app.post('/api/auth/login', (req, res) => {
    const cleanEmail = String(req.body?.email || '').trim().toLowerCase();
    const password = String(req.body?.password || '');

    const user = store.users.find((u) => u.email.toLowerCase() === cleanEmail);
    if (!user || !verifySecret(password, user.passwordHash, user.passwordSalt)) {
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }

    clearPersistentPatientCookie(res);
    const payload: Omit<TokenPayload, 'exp'> = { sub: user.id, role: user.role };
    const token = signPayload(payload, 86400 * 7);
    res.json({
      user: buildClientAuthUser(user, { ...payload, exp: Math.floor(Date.now() / 1000) + 86400 * 7 }),
      token,
    });
  });

  // METHOD 1: Caregiver sets up a Persistent Device Token ("Keep Signed In") on a dedicated patient tablet
  app.post('/api/profiles/:profileId/device-token', requireAuth, (req: AuthenticatedRequest, res) => {
    const { profileId } = req.params;
    if (!isApprovedCaregiver(req, profileId)) {
      res.status(403).json({ error: 'Only an approved caregiver can enable Keep Signed In for this device.' });
      return;
    }
    const profile = store.profiles.find((p) => p.id === profileId);
    if (!profile) {
      res.status(404).json({ error: 'Profile not found.' });
      return;
    }

    const version = (profile.deviceTokenVersion ?? 1) + 1;
    profile.deviceTokenVersion = version;
    persistStore();

    const payload: Omit<TokenPayload, 'exp'> = {
      sub: `device-${profile.id}`,
      role: 'patient',
      patientAuthMethod: 'device_token',
      deviceVersion: version,
      profileId: profile.id,
    };
    const token = signPayload(payload, 86400 * 30);
    setPersistentPatientCookie(res, token, 86400 * 30);

    res.json({
      ok: true,
      user: buildClientAuthUser(req.authUser!, { ...payload, exp: Math.floor(Date.now() / 1000) + 86400 * 30 }),
      token,
    });
  });

  // Revoke all Persistent Device Tokens for a patient
  app.delete('/api/profiles/:profileId/device-token', requireAuth, (req: AuthenticatedRequest, res) => {
    const { profileId } = req.params;
    if (!isApprovedCaregiver(req, profileId)) {
      res.status(403).json({ error: 'Only an approved caregiver can revoke device tokens.' });
      return;
    }
    const profile = store.profiles.find((p) => p.id === profileId);
    if (profile) {
      profile.deviceTokenVersion = (profile.deviceTokenVersion ?? 1) + 1;
      persistStore();
    }
    res.json({ ok: true });
  });

  // METHOD 2: Caregiver-Launched Kiosk Mode ("Start Patient Mode")
  app.post('/api/auth/kiosk/enter', requireAuth, (req: AuthenticatedRequest, res) => {
    const profileId = String(req.body?.profileId || '');
    if (!isApprovedCaregiver(req, profileId)) {
      res.status(403).json({ error: 'Only an approved caregiver can launch Patient Kiosk Mode.' });
      return;
    }
    const caregiver = req.authUser!;
    const payload: Omit<TokenPayload, 'exp'> = {
      sub: caregiver.id,
      role: 'patient',
      kioskLocked: true,
      kioskProfileId: profileId,
      kioskCaregiverId: caregiver.id,
      patientAuthMethod: 'kiosk',
      profileId,
    };
    const token = signPayload(payload, 86400 * 3);
    // Store kiosk lock in HttpOnly cookie so refreshing browser cannot escape Patient Mode!
    setPersistentPatientCookie(res, token, 86400 * 3);

    res.json({
      user: buildClientAuthUser(caregiver, { ...payload, exp: Math.floor(Date.now() / 1000) + 86400 * 3 }),
      token,
    });
  });

  // Caregiver unlocks Kiosk Mode by verifying their Caregiver password (or device passkey assertion)
  app.post('/api/auth/kiosk/exit', requireAuth, (req: AuthenticatedRequest, res) => {
    const payload = req.tokenPayload!;
    if (!payload.kioskLocked || !payload.kioskCaregiverId) {
      res.status(400).json({ error: 'Session is not in Kiosk Mode.' });
      return;
    }

    const caregiver = store.users.find((u) => u.id === payload.kioskCaregiverId);
    if (!caregiver) {
      res.status(404).json({ error: 'Caregiver account not found.' });
      return;
    }

    const password = String(req.body?.password || '');
    const biometricVerified = Boolean(req.body?.biometricVerified);

    if (biometricVerified && req.body?.biometricAssertionId && caregiver.biometricChallengeId === req.body.biometricAssertionId) {
      // Verified caregiver passkey credential registered on this device
    } else if (!password || !verifySecret(password, caregiver.passwordHash, caregiver.passwordSalt)) {
      res.status(401).json({ error: 'Incorrect caregiver password. Screen remains in Patient Mode.' });
      return;
    }

    clearPersistentPatientCookie(res);
    const caregiverPayload: Omit<TokenPayload, 'exp'> = {
      sub: caregiver.id,
      role: 'caregiver',
    };
    const freshToken = signPayload(caregiverPayload, 86400 * 7);

    res.json({
      user: buildClientAuthUser(caregiver, {
        ...caregiverPayload,
        exp: Math.floor(Date.now() / 1000) + 86400 * 7,
      }),
      token: freshToken,
    });
  });

  // Register local device biometric passkey ID for Kiosk Unlock convenience
  app.post('/api/auth/biometric/register', requireAuth, (req: AuthenticatedRequest, res) => {
    if (getEffectiveRole(req) !== 'caregiver') {
      res.status(403).json({ error: 'Only caregivers can register Kiosk biometric unlock.' });
      return;
    }
    const credentialId = String(req.body?.credentialId || '').trim();
    if (!credentialId) {
      res.status(400).json({ error: 'Credential ID is required.' });
      return;
    }
    req.authUser!.biometricChallengeId = credentialId;
    persistStore();
    res.json({ ok: true });
  });

  function ensurePermanentBadgeForProfile(
    profile: ParticipantProfile,
    actorUserId: string,
    forceRotate = false
  ): PatientQrBadgeRecord {
    const existing = store.qrBadges.find((b) => b.profileId === profile.id && b.active);
    if (existing && !forceRotate) {
      if (!existing.permanent) {
        existing.permanent = true;
      }
      return existing;
    }

    for (const b of store.qrBadges) {
      if (b.profileId === profile.id) b.active = false;
    }

    const permanentId =
      profile.permanentQrId && !forceRotate
        ? profile.permanentQrId
        : `LUMA-LIFE-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
    profile.permanentQrId = permanentId;

    const badgeId = `perm-${profile.id}`;
    const code = permanentId;
    const sig = crypto
      .createHmac('sha256', SESSION_SECRET)
      .update(`${badgeId}:${profile.id}:${code}`)
      .digest('base64url')
      .slice(0, 16);

    const qrPayload = JSON.stringify({
      type: 'luma_patient_badge',
      badgeId,
      code,
      sig,
    });

    const badge: PatientQrBadgeRecord = {
      badgeId,
      code,
      qrPayload,
      profileId: profile.id,
      patientName: profile.displayName,
      createdByUserId: actorUserId,
      createdAt: new Date().toISOString(),
      active: true,
      permanent: true,
    };

    store.qrBadges.push(badge);
    persistStore();
    return badge;
  }

  // METHOD 3: Permanent Lifelong Visual / QR Quick-Login Badge (for shared tablets & bedside cards)
  app.post('/api/profiles/:profileId/qr-badge', requireAuth, (req: AuthenticatedRequest, res) => {
    const { profileId } = req.params;
    if (!isApprovedCaregiver(req, profileId)) {
      res.status(403).json({ error: 'Only an approved caregiver can manage a Permanent Patient QR Badge.' });
      return;
    }
    const profile = store.profiles.find((p) => p.id === profileId);
    if (!profile) {
      res.status(404).json({ error: 'Profile not found.' });
      return;
    }

    const badge = ensurePermanentBadgeForProfile(
      profile,
      req.authUser!.id,
      Boolean(req.body?.rotate)
    );
    res.status(201).json({ badge });
  });

  app.delete('/api/profiles/:profileId/qr-badge', requireAuth, (req: AuthenticatedRequest, res) => {
    const { profileId } = req.params;
    if (!isApprovedCaregiver(req, profileId)) {
      res.status(403).json({ error: 'Only an approved caregiver can revoke a QR badge.' });
      return;
    }
    for (const b of store.qrBadges) {
      if (b.profileId === profileId) b.active = false;
    }
    persistStore();
    res.json({ ok: true });
  });

  // Shared Tablet scans QR Badge payload OR enters Badge Code (Zero-Memory Patient Entry)
  app.post('/api/auth/patient-qr', (req, res) => {
    const rawInput = String(req.body?.qrData || '').trim();
    if (!rawInput) {
      res.status(400).json({ error: 'Please scan a Patient QR Badge or enter the Badge Code.' });
      return;
    }

    let badge: PatientQrBadgeRecord | undefined;
    if (rawInput.startsWith('{')) {
      try {
        const parsed = JSON.parse(rawInput) as {
          type?: string;
          badgeId?: string;
          code?: string;
          sig?: string;
        };
        if (parsed.type === 'luma_patient_badge' && parsed.badgeId && parsed.code) {
          const found = store.qrBadges.find(
            (b) => b.badgeId === parsed.badgeId && b.code === parsed.code && b.active
          );
          if (found) {
            const expectedSig = crypto
              .createHmac('sha256', SESSION_SECRET)
              .update(`${found.badgeId}:${found.profileId}:${found.code}`)
              .digest('base64url')
              .slice(0, 16);
            if (parsed.sig === expectedSig) {
              badge = found;
            }
          }
        }
      } catch {
        // Fall through
      }
    } else {
      const normalizedCode = rawInput.toUpperCase();
      badge = store.qrBadges.find((b) => b.code === normalizedCode && b.active);
    }

    if (!badge) {
      res.status(401).json({ error: 'QR Badge is invalid or has been revoked by the caregiver.' });
      return;
    }

    const profile = store.profiles.find((p) => p.id === badge.profileId);
    if (!profile) {
      res.status(404).json({ error: 'Patient profile not found.' });
      return;
    }

    clearPersistentPatientCookie(res);
    const payload: Omit<TokenPayload, 'exp'> = {
      sub: badge.badgeId,
      role: 'patient',
      patientAuthMethod: 'qr_badge',
      profileId: profile.id,
    };
    const token = signPayload(payload, 60 * 60 * 12); // 12-hour shared-tablet session

    res.json({
      user: {
        id: badge.badgeId,
        email: '',
        fullName: profile.displayName,
        role: 'patient' as UserRole,
        linkedProfileId: profile.id,
        kioskLocked: false,
        patientAuthMethod: 'qr_badge' as PatientAuthMethod,
      },
      token,
    });
  });

  // Single-tap Patient Avatar instant entry (Meera Devi & Raghav Rao)
  app.post('/api/auth/patient-quick-enter', (req, res) => {
    const avatarId = String(req.body?.avatarId || '').trim();
    const avatarConfigs: Record<
      string,
      {
        profile: ParticipantProfile;
        starterSessions: EngagementSession[];
      }
    > = {
      'meera-devi': {
        profile: {
          id: 'prof-meera',
          displayName: 'Meera Devi',
          preferredHonorific: 'ji',
          preferredLanguage: 'en',
          interests: ['Classical Music', 'Gardening & Nature', 'Family Stories', 'Poetry & Proverbs'],
          comfortPace: 'gentle',
          caregiverName: 'Anjali Verma',
          caregiverRelationship: 'Daughter & Primary Caregiver',
          pinnedCategory: null,
          deviceTokenVersion: 1,
          consent: {
            sessionLoggingAllowed: true,
            caregiverNotesAllowed: true,
            doctorSummaryAllowed: true,
            voiceAssistanceEnabled: true,
            consentUpdatedAt: '2026-12-01T09:00:00.000Z',
            consentRecordedBy: 'Anjali Verma (with Meera Devi)',
          },
          hospitalContext: {
            hospitalName: 'City Memory & Geriatric Care Clinic',
            doctorName: 'Dr. Ananya Sen',
            department: 'Geriatric Support & Family Counseling',
            homeTransitionGuidance:
              'Enjoy calm classical ragas or veranda garden stories in the morning. Keep pacing unhurried.',
          },
          createdAt: '2026-11-18T09:00:00.000Z',
        },
        starterSessions: [
          {
            id: 'sess-meera-1',
            profileId: 'prof-meera',
            categoryId: 'music_rhythm',
            activityTitle: 'Music & Sounds',
            languageUsed: 'hi',
            startedAt: '2026-12-06T09:15:00.000Z',
            durationSeconds: 320,
            participantMood: 'joyful',
            reflectionNote: 'Hummed along peacefully with soft morning notes.',
            caregiverComfort: 'enjoyed',
            caregiverObservation: 'Smiled warmly and felt settled after morning tea.',
            recommendedRank: 1,
          },
        ],
      },
      'raghav-rao': {
        profile: {
          id: 'prof-raghav',
          displayName: 'Raghav Rao',
          preferredHonorific: 'ji',
          preferredLanguage: 'en',
          interests: ['Morning Routines', 'Quiet Meditation', 'Visual Arts', 'Classical Music'],
          comfortPace: 'gentle',
          caregiverName: 'Suresh Rao',
          caregiverRelationship: 'Son & Primary Caregiver',
          pinnedCategory: null,
          deviceTokenVersion: 1,
          consent: {
            sessionLoggingAllowed: true,
            caregiverNotesAllowed: true,
            doctorSummaryAllowed: true,
            voiceAssistanceEnabled: true,
            consentUpdatedAt: '2026-12-02T10:30:00.000Z',
            consentRecordedBy: 'Suresh Rao (with Raghav Rao)',
          },
          hospitalContext: {
            hospitalName: 'Southern Senior Care Hospital',
            doctorName: 'Dr. Vijay Menon',
            department: 'Outpatient Geriatric Medicine',
            homeTransitionGuidance:
              'Gentle morning step sequences and quiet breathing exercises support a calm daily rhythm.',
          },
          createdAt: '2026-11-22T10:00:00.000Z',
        },
        starterSessions: [
          {
            id: 'sess-raghav-1',
            profileId: 'prof-raghav',
            categoryId: 'mindful_breathing',
            activityTitle: 'Calm Breathing',
            languageUsed: 'kn',
            startedAt: '2026-12-06T10:00:00.000Z',
            durationSeconds: 290,
            participantMood: 'peaceful',
            reflectionNote: 'Felt relaxed following the slow breathing circle.',
            caregiverComfort: 'enjoyed',
            caregiverObservation: 'Responded well to unhurried voice guidance.',
            recommendedRank: 1,
          },
        ],
      },
    };

    const config = avatarConfigs[avatarId];
    if (!config) {
      res.status(400).json({ error: 'Unknown patient quick-entry avatar.' });
      return;
    }

    let profile = store.profiles.find((p) => p.id === config.profile.id);
    if (!profile) {
      profile = config.profile;
      store.profiles.push(profile);
      for (const s of config.starterSessions) {
        if (!store.sessions.some((existing) => existing.id === s.id)) {
          store.sessions.push(s);
        }
      }
      persistStore();
    }

    clearPersistentPatientCookie(res);
    const payload: Omit<TokenPayload, 'exp'> = {
      sub: `avatar-${profile.id}`,
      role: 'patient',
      patientAuthMethod: 'quick_avatar',
      profileId: profile.id,
    };
    const token = signPayload(payload, 60 * 60 * 12);
    setPersistentPatientCookie(res, token, 60 * 60 * 12);

    res.json({
      user: {
        id: `avatar-${profile.id}`,
        email: '',
        fullName: profile.displayName,
        role: 'patient' as UserRole,
        linkedProfileId: profile.id,
        kioskLocked: false,
        patientAuthMethod: 'quick_avatar' as PatientAuthMethod,
      },
      token,
    });
  });

  app.post('/api/auth/logout', (req: AuthenticatedRequest, res) => {
    // Prevent escaping Kiosk Mode via generic logout!
    const cookies = parseCookies(req.headers.cookie);
    const cookieToken = cookies[PATIENT_COOKIE_NAME];
    if (cookieToken) {
      const parsed = verifyToken(cookieToken);
      if (parsed?.kioskLocked) {
        res.status(403).json({ error: 'Kiosk Mode requires Caregiver unlock to exit.' });
        return;
      }
    }
    clearPersistentPatientCookie(res);
    res.json({ ok: true });
  });

  // Scoped Workspace Data (strictly filtered by RBAC & care_links!)
  app.get('/api/workspace', requireAuth, (req: AuthenticatedRequest, res) => {
    const user = req.authUser!;
    const effectiveRole = getEffectiveRole(req);
    const profiles = getAccessibleProfiles(req);
    const profileIds = new Set(profiles.map((p) => p.id));

    const sessions = store.sessions.filter((s) => profileIds.has(s.profileId));

    const careLinks =
      effectiveRole === 'caregiver'
        ? store.careLinks
            .filter((l) => profileIds.has(l.profileId) && l.role === 'doctor')
            .map((l) => {
              const docUser = store.users.find((u) => u.id === l.userId);
              return {
                ...l,
                doctorName: docUser?.fullName ?? 'Hospital Doctor',
                doctorEmail: docUser?.email ?? '',
                hospitalName: docUser?.hospitalName ?? l.hospitalName ?? 'Clinic',
              };
            })
        : effectiveRole === 'doctor'
        ? store.careLinks
            .filter((l) => l.userId === user.id && l.role === 'doctor')
            .map((l) => {
              const pat = store.profiles.find((p) => p.id === l.profileId);
              return {
                ...l,
                patientName: pat?.displayName ?? 'Patient',
              };
            })
        : [];

    const shareCodes =
      effectiveRole === 'caregiver'
        ? store.shareCodes.filter(
            (sc) =>
              profileIds.has(sc.profileId) &&
              sc.active &&
              new Date(sc.expiresAt).getTime() > Date.now()
          )
        : [];

    if (effectiveRole === 'caregiver') {
      for (const prof of profiles) {
        ensurePermanentBadgeForProfile(prof, user.id, false);
      }
    }

    const qrBadges =
      effectiveRole === 'caregiver'
        ? store.qrBadges.filter((b) => profileIds.has(b.profileId) && b.active)
        : [];

    const tempDoctorPasses =
      effectiveRole === 'caregiver'
        ? store.tempDoctorPasses.filter(
            (tp) =>
              profileIds.has(tp.profileId) &&
              tp.active &&
              new Date(tp.expiresAt).getTime() > Date.now()
          )
        : [];

    const abdmConsents =
      effectiveRole === 'caregiver'
        ? store.abdmConsents.filter(
            (ac) =>
              profileIds.has(ac.profileId) &&
              ac.status === 'active' &&
              new Date(ac.expiresAt).getTime() > Date.now()
          )
        : [];

    res.json({
      user: buildClientAuthUser(user, req.tokenPayload!),
      profiles,
      sessions,
      careLinks,
      shareCodes,
      qrBadges,
      tempDoctorPasses,
      abdmConsents,
      hasBiometricPasskey: Boolean(user.biometricChallengeId),
    });
  });

  // Caregiver creates a new Patient profile
  app.post('/api/profiles', requireAuth, (req: AuthenticatedRequest, res) => {
    if (getEffectiveRole(req) !== 'caregiver') {
      res.status(403).json({ error: 'Only caregivers can create patient profiles.' });
      return;
    }
    const user = req.authUser!;
    const displayName = String(req.body?.displayName || '').trim();
    const preferredLanguage = req.body?.preferredLanguage;
    if (!displayName) {
      res.status(400).json({ error: 'Patient name is required.' });
      return;
    }

    const created: ParticipantProfile = {
      id: `prof-${crypto.randomUUID().slice(0, 8)}`,
      displayName,
      preferredHonorific: String(req.body?.preferredHonorific || '').trim(),
      preferredLanguage: ['en', 'hi', 'bn', 'ta', 'kn'].includes(preferredLanguage)
        ? preferredLanguage
        : 'en',
      interests: Array.isArray(req.body?.interests)
        ? req.body.interests.slice(0, 8)
        : ['Family Stories', 'Quiet Meditation'],
      comfortPace: req.body?.comfortPace === 'moderate' ? 'moderate' : 'gentle',
      caregiverName: user.fullName,
      caregiverRelationship: String(req.body?.caregiverRelationship || 'Family Caregiver'),
      pinnedCategory: null,
      deviceTokenVersion: 1,
      consent: {
        sessionLoggingAllowed: true,
        caregiverNotesAllowed: true,
        doctorSummaryAllowed: true,
        voiceAssistanceEnabled: true,
        consentUpdatedAt: new Date().toISOString(),
        consentRecordedBy: user.fullName,
      },
      createdAt: new Date().toISOString(),
    };

    store.profiles.push(created);
    store.careLinks.push({
      id: `link-${crypto.randomUUID().slice(0, 8)}`,
      userId: user.id,
      profileId: created.id,
      role: 'caregiver',
      status: 'approved',
      relationshipLabel: created.caregiverRelationship,
      requestedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
    persistStore();
    res.status(201).json({ profile: created });
  });

  // Update Patient profile
  app.patch('/api/profiles/:profileId', requireAuth, (req: AuthenticatedRequest, res) => {
    const effectiveRole = getEffectiveRole(req);
    const user = req.authUser!;
    const { profileId } = req.params;
    const profile = store.profiles.find((p) => p.id === profileId);

    if (!profile) {
      res.status(404).json({ error: 'Profile not found' });
      return;
    }

    if (effectiveRole === 'patient') {
      if (!canAccessProfile(req, profileId)) {
        res.status(403).json({ error: 'Access denied' });
        return;
      }
      if (['en', 'hi', 'bn', 'ta', 'kn'].includes(req.body?.preferredLanguage)) {
        profile.preferredLanguage = req.body.preferredLanguage;
        persistStore();
      }
      res.json({ profile });
      return;
    }

    if (effectiveRole === 'doctor') {
      if (!isApprovedDoctor(req, profileId)) {
        res.status(403).json({ error: 'Read-only access requires approved care link and consent.' });
        return;
      }
      if (req.body?.hospitalContext) {
        profile.hospitalContext = {
          hospitalName: String(req.body.hospitalContext.hospitalName || user.hospitalName || 'Clinic').slice(0, 180),
          doctorName: String(req.body.hospitalContext.doctorName || user.fullName).slice(0, 140),
          department: String(req.body.hospitalContext.department || user.department || 'Geriatrics').slice(0, 120),
          homeTransitionGuidance: String(req.body.hospitalContext.homeTransitionGuidance || '').slice(0, 1000),
        };
        persistStore();
      }
      res.json({ profile });
      return;
    }

    if (!isApprovedCaregiver(req, profileId)) {
      res.status(403).json({ error: 'You are not linked as caregiver for this patient.' });
      return;
    }

    const body = req.body ?? {};
    if (['en', 'hi', 'bn', 'ta', 'kn'].includes(body.preferredLanguage)) {
      profile.preferredLanguage = body.preferredLanguage;
    }
    if (body.comfortPace === 'gentle' || body.comfortPace === 'moderate') {
      profile.comfortPace = body.comfortPace;
    }
    if (Array.isArray(body.interests)) {
      profile.interests = body.interests.map(String).slice(0, 8);
    }
    if ('pinnedCategory' in body) {
      profile.pinnedCategory = body.pinnedCategory ? String(body.pinnedCategory) : null;
    }
    if ('abhaNumber' in body) {
      const cleaned = String(body.abhaNumber || '').trim().slice(0, 24);
      profile.abhaNumber = cleaned || undefined;
    }
    if ('abhaAddress' in body) {
      const cleanedAddr = String(body.abhaAddress || '').trim().toLowerCase().slice(0, 80);
      profile.abhaAddress = cleanedAddr || undefined;
    }
    if (body.consent && typeof body.consent === 'object') {
      profile.consent = {
        sessionLoggingAllowed: Boolean(body.consent.sessionLoggingAllowed),
        caregiverNotesAllowed: Boolean(body.consent.caregiverNotesAllowed),
        doctorSummaryAllowed: Boolean(body.consent.doctorSummaryAllowed),
        voiceAssistanceEnabled: Boolean(body.consent.voiceAssistanceEnabled ?? true),
        consentUpdatedAt: new Date().toISOString(),
        consentRecordedBy: user.fullName,
      };
    }

    persistStore();
    res.json({ profile });
  });

  // Log completed engagement session
  app.post('/api/sessions', requireAuth, (req: AuthenticatedRequest, res) => {
    if (getEffectiveRole(req) === 'doctor') {
      res.status(403).json({ error: 'Doctors have read-only access to engagement records.' });
      return;
    }
    const profileId = String(req.body?.profileId || '');
    if (!canAccessProfile(req, profileId)) {
      res.status(403).json({ error: 'Access denied for this patient profile.' });
      return;
    }
    const profile = store.profiles.find((p) => p.id === profileId);
    if (!profile || !profile.consent.sessionLoggingAllowed) {
      res.status(403).json({ error: 'Session logging is paused by participant consent.' });
      return;
    }

    const newSession: EngagementSession = {
      id: `sess-${crypto.randomUUID().slice(0, 8)}`,
      profileId,
      categoryId: String(req.body?.categoryId || 'mindful_breathing'),
      activityTitle: String(req.body?.activityTitle || 'Activity'),
      languageUsed: ['en', 'hi', 'bn', 'ta', 'kn'].includes(req.body?.languageUsed)
        ? req.body.languageUsed
        : profile.preferredLanguage,
      startedAt: new Date().toISOString(),
      durationSeconds: Math.max(0, Number(req.body?.durationSeconds) || 60),
      participantMood: ['peaceful', 'joyful', 'curious', 'tired'].includes(req.body?.participantMood)
        ? req.body.participantMood
        : 'peaceful',
      reflectionNote: req.body?.reflectionNote ? String(req.body.reflectionNote).slice(0, 500) : undefined,
      preComfortScore: 3,
      postComfortScore:
        req.body?.participantMood === 'joyful'
          ? 5
          : req.body?.participantMood === 'peaceful'
          ? 4
          : req.body?.participantMood === 'tired'
          ? 2
          : 4,
      recommendedRank: Number(req.body?.recommendedRank) || 1,
    };

    store.sessions.unshift(newSession);
    persistStore();
    res.status(201).json({ session: newSession });
  });

  // Caregiver logs comfort feedback (with optional pre/post comfort ratings)
  app.patch('/api/sessions/:sessionId/feedback', requireAuth, (req: AuthenticatedRequest, res) => {
    const { sessionId } = req.params;
    const session = store.sessions.find((s) => s.id === sessionId);
    if (!session) {
      res.status(404).json({ error: 'Session not found' });
      return;
    }
    if (!isApprovedCaregiver(req, session.profileId)) {
      res.status(403).json({ error: 'Only an approved caregiver can add feedback.' });
      return;
    }
    const profile = store.profiles.find((p) => p.id === session.profileId);
    if (!profile?.consent.caregiverNotesAllowed) {
      res.status(403).json({ error: 'Caregiver notes are disabled in consent settings.' });
      return;
    }

    if (['enjoyed', 'neutral', 'needed_support', 'too_tiring'].includes(req.body?.caregiverComfort)) {
      session.caregiverComfort = req.body.caregiverComfort;
    }
    if (typeof req.body?.preComfortScore === 'number') {
      session.preComfortScore = Math.min(5, Math.max(1, Math.round(req.body.preComfortScore)));
    }
    if (typeof req.body?.postComfortScore === 'number') {
      session.postComfortScore = Math.min(5, Math.max(1, Math.round(req.body.postComfortScore)));
    }
    session.caregiverObservation = req.body?.caregiverObservation
      ? String(req.body.caregiverObservation).slice(0, 600)
      : undefined;

    persistStore();
    res.json({ session });
  });

  // Caregiver generates a unique Doctor Share Code
  app.post('/api/care-links/share-code', requireAuth, (req: AuthenticatedRequest, res) => {
    const profileId = String(req.body?.profileId || '');
    if (!isApprovedCaregiver(req, profileId)) {
      res.status(403).json({ error: 'Only an approved caregiver can generate a share code.' });
      return;
    }

    for (const sc of store.shareCodes) {
      if (sc.profileId === profileId) sc.active = false;
    }

    const codeRecord: ShareCodeRecord = {
      code: generateCode('LUMA'),
      profileId,
      createdByUserId: req.authUser!.id,
      createdAt: new Date().toISOString(),
      expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24).toISOString(),
      active: true,
    };

    store.shareCodes.push(codeRecord);
    persistStore();
    res.status(201).json({ shareCode: codeRecord });
  });

  // Caregiver generates a 2-Hour Temporary OPD Doctor Pass (PIN + link)
  app.post('/api/care-links/temp-pass', requireAuth, (req: AuthenticatedRequest, res) => {
    const profileId = String(req.body?.profileId || '');
    if (!isApprovedCaregiver(req, profileId)) {
      res.status(403).json({ error: 'Only an approved caregiver can create a temporary doctor pass.' });
      return;
    }

    for (const tp of store.tempDoctorPasses) {
      if (tp.profileId === profileId) tp.active = false;
    }

    const pin = String(crypto.randomInt(100000, 999999));
    const passCode = generateCode('OPD');
    const passId = `opd-${crypto.randomUUID().slice(0, 8)}`;
    const passRecord: TemporaryDoctorPassRecord = {
      passId,
      profileId,
      pin,
      passCode,
      sharePath: `/?opdPass=${encodeURIComponent(passCode)}&pin=${pin}`,
      createdByUserId: req.authUser!.id,
      createdAt: new Date().toISOString(),
      expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 2).toISOString(),
      active: true,
    };

    store.tempDoctorPasses.push(passRecord);
    persistStore();
    res.status(201).json({ tempPass: passRecord });
  });

  app.delete('/api/care-links/temp-pass/:passId', requireAuth, (req: AuthenticatedRequest, res) => {
    const { passId } = req.params;
    const pass = store.tempDoctorPasses.find((tp) => tp.passId === passId);
    if (!pass) {
      res.status(404).json({ error: 'Temporary pass not found.' });
      return;
    }
    if (!isApprovedCaregiver(req, pass.profileId)) {
      res.status(403).json({ error: 'Only an approved caregiver can revoke this pass.' });
      return;
    }
    pass.active = false;
    persistStore();
    res.json({ ok: true });
  });

  // Caregiver creates an ABDM / ABHA Consent Link artefact
  app.post('/api/care-links/abdm-consent', requireAuth, (req: AuthenticatedRequest, res) => {
    const profileId = String(req.body?.profileId || '');
    if (!isApprovedCaregiver(req, profileId)) {
      res.status(403).json({ error: 'Only an approved caregiver can generate an ABDM consent link.' });
      return;
    }
    const profile = store.profiles.find((p) => p.id === profileId);
    if (!profile) {
      res.status(404).json({ error: 'Patient profile not found.' });
      return;
    }

    const abhaNumber = String(req.body?.abhaNumber || profile.abhaNumber || '').trim();
    const abhaAddress = String(req.body?.abhaAddress || profile.abhaAddress || '').trim().toLowerCase();
    if (abhaNumber) profile.abhaNumber = abhaNumber;
    if (abhaAddress) profile.abhaAddress = abhaAddress;

    const scopes = Array.isArray(req.body?.scopes)
      ? req.body.scopes.map(String).slice(0, 6)
      : ['Non-Diagnostic Engagement Consistency', 'Mood & Comfort Trend', 'Activity Preferences'];

    for (const ac of store.abdmConsents) {
      if (ac.profileId === profileId) ac.status = 'revoked';
    }

    const consentRecord: AbdmConsentLinkRecord = {
      consentId: generateCode('ABDM'),
      profileId,
      abhaNumber: profile.abhaNumber,
      abhaAddress: profile.abhaAddress,
      scopes,
      createdByUserId: req.authUser!.id,
      createdAt: new Date().toISOString(),
      expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 7).toISOString(),
      status: 'active',
    };

    store.abdmConsents.push(consentRecord);
    persistStore();
    res.status(201).json({ abdmConsent: consentRecord, profile });
  });

  // Doctor enters Share Code, 2-Hour OPD Pass PIN/Code, or ABDM Consent ID to access patient summary
  app.post('/api/care-links/request', requireAuth, (req: AuthenticatedRequest, res) => {
    if (getEffectiveRole(req) !== 'doctor') {
      res.status(403).json({ error: 'Only hospital doctors can redeem a Patient Share Code or OPD Pass.' });
      return;
    }
    const user = req.authUser!;
    const rawInput = String(req.body?.code || '').trim().toUpperCase();

    // Check 1: 2-Hour Temporary OPD Doctor Pass (PIN or OPD-XXXX-XX code)
    const matchedTempPass = store.tempDoctorPasses.find(
      (tp) =>
        tp.active &&
        new Date(tp.expiresAt).getTime() > Date.now() &&
        (tp.pin === rawInput || tp.passCode === rawInput)
    );

    if (matchedTempPass) {
      let existing = store.careLinks.find(
        (l) =>
          l.userId === user.id &&
          l.profileId === matchedTempPass.profileId &&
          l.role === 'doctor'
      );
      if (existing) {
        existing.status = 'approved';
        existing.relationshipLabel = `OPD Doctor 2h Pass (${user.hospitalName || 'Clinic'})`;
        existing.updatedAt = new Date().toISOString();
      } else {
        existing = {
          id: `link-${crypto.randomUUID().slice(0, 8)}`,
          userId: user.id,
          profileId: matchedTempPass.profileId,
          role: 'doctor',
          status: 'approved',
          relationshipLabel: `OPD Doctor 2h Pass (${user.hospitalName || 'Clinic'})`,
          hospitalName: user.hospitalName,
          requestedAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        store.careLinks.push(existing);
      }
      persistStore();
      res.status(200).json({
        careLink: existing,
        message: '2-Hour Temporary OPD Doctor Pass verified. Read-only patient records unlocked.',
      });
      return;
    }

    // Check 2: ABDM Consent Link ID
    const matchedAbdm = store.abdmConsents.find(
      (ac) =>
        ac.status === 'active' &&
        new Date(ac.expiresAt).getTime() > Date.now() &&
        ac.consentId === rawInput
    );

    if (matchedAbdm) {
      let existing = store.careLinks.find(
        (l) =>
          l.userId === user.id &&
          l.profileId === matchedAbdm.profileId &&
          l.role === 'doctor'
      );
      if (existing) {
        existing.status = 'approved';
        existing.relationshipLabel = `ABDM Consent Doctor (${user.hospitalName || 'Clinic'})`;
        existing.updatedAt = new Date().toISOString();
      } else {
        existing = {
          id: `link-${crypto.randomUUID().slice(0, 8)}`,
          userId: user.id,
          profileId: matchedAbdm.profileId,
          role: 'doctor',
          status: 'approved',
          relationshipLabel: `ABDM Consent Doctor (${user.hospitalName || 'Clinic'})`,
          hospitalName: user.hospitalName,
          requestedAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        store.careLinks.push(existing);
      }
      persistStore();
      res.status(200).json({
        careLink: existing,
        message: 'ABDM / ABHA Consent Link verified. Consented read-only records unlocked.',
      });
      return;
    }

    // Check 3: Standard 24h Caregiver Share Code (requires caregiver approval)
    const matchedCode = store.shareCodes.find(
      (sc) =>
        sc.code === rawInput &&
        sc.active &&
        new Date(sc.expiresAt).getTime() > Date.now()
    );

    if (!matchedCode) {
      res.status(404).json({
        error: 'Code is invalid or expired. Ask the family caregiver for a Share Code, OPD Pass PIN, or ABDM Consent ID.',
      });
      return;
    }

    const existing = store.careLinks.find(
      (l) =>
        l.userId === user.id &&
        l.profileId === matchedCode.profileId &&
        l.role === 'doctor'
    );

    if (existing) {
      if (existing.status === 'approved') {
        res.json({ careLink: existing, message: 'You already have approved read-only access.' });
        return;
      }
      existing.status = 'pending';
      existing.requestedAt = new Date().toISOString();
      existing.updatedAt = new Date().toISOString();
      persistStore();
      res.status(200).json({
        careLink: existing,
        message: 'Read-only access request sent to the family caregiver for approval.',
      });
      return;
    }

    const link: CareLinkRecord = {
      id: `link-${crypto.randomUUID().slice(0, 8)}`,
      userId: user.id,
      profileId: matchedCode.profileId,
      role: 'doctor',
      status: 'pending',
      relationshipLabel: `Hospital Doctor (${user.hospitalName || 'Clinic'})`,
      hospitalName: user.hospitalName,
      requestedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    store.careLinks.push(link);
    persistStore();

    res.status(201).json({
      careLink: link,
      message: 'Read-only access request sent to the family caregiver for approval.',
    });
  });

  // Caregiver approves, declines, or revokes a Doctor care_link
  app.patch('/api/care-links/:linkId', requireAuth, (req: AuthenticatedRequest, res) => {
    const { linkId } = req.params;
    const link = store.careLinks.find((l) => l.id === linkId && l.role === 'doctor');
    if (!link) {
      res.status(404).json({ error: 'Care link request not found.' });
      return;
    }
    if (!isApprovedCaregiver(req, link.profileId)) {
      res.status(403).json({ error: 'Only the assigned caregiver can manage doctor access.' });
      return;
    }

    const nextStatus = req.body?.status;
    if (!['approved', 'declined', 'revoked'].includes(nextStatus)) {
      res.status(400).json({ error: 'Invalid status update.' });
      return;
    }

    link.status = nextStatus;
    link.updatedAt = new Date().toISOString();
    persistStore();
    res.json({ careLink: link });
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`LUMA CARE server listening on http://0.0.0.0:${PORT}`);
  });
}

void startServer();
