export interface SchemaColumn {
  column: string;
  type: string;
  constraints: string;
  description: string;
}

export interface SchemaTable {
  tableName: string;
  purpose: string;
  columns: SchemaColumn[];
}

export interface ApiEndpointSpec {
  method: 'GET' | 'POST' | 'PATCH' | 'DELETE';
  path: string;
  roleAccess: string;
  summary: string;
  requestSample?: string;
  responseSample: string;
}

export const POSTGRES_DDL = `-- LUMA CARE (A Beautiful Mind 2.0) — Target PostgreSQL Schema (AWS RDS)
-- Three user roles: patient, caregiver, doctor (hospital introduction).
-- Strictly non-diagnostic: stores engagement comfort, consent, and preferences only.

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE users (
    user_id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email           VARCHAR(255) UNIQUE NOT NULL,
    password_hash   TEXT NOT NULL,
    role            VARCHAR(32) NOT NULL CHECK (role IN ('patient', 'caregiver', 'doctor', 'researcher_admin')),
    full_name       VARCHAR(160) NOT NULL,
    hospital_name   VARCHAR(180),
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE participant_profiles (
    profile_id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    display_name        VARCHAR(140) NOT NULL,
    preferred_honorific VARCHAR(40) DEFAULT '',
    preferred_language  VARCHAR(8) NOT NULL CHECK (preferred_language IN ('en', 'hi', 'bn', 'ta', 'kn')),
    comfort_pace        VARCHAR(16) NOT NULL DEFAULT 'gentle' CHECK (comfort_pace IN ('gentle', 'moderate')),
    interests_json      JSONB NOT NULL DEFAULT '[]'::jsonb,
    pinned_category     VARCHAR(40),
    device_token_version INTEGER NOT NULL DEFAULT 1,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE patient_qr_badges (
    badge_id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    profile_id          UUID NOT NULL REFERENCES participant_profiles(profile_id) ON DELETE CASCADE,
    badge_code          VARCHAR(24) UNIQUE NOT NULL,
    created_by_user_id  UUID NOT NULL REFERENCES users(user_id),
    active              BOOLEAN NOT NULL DEFAULT TRUE,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE care_links (
    link_id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    linked_user_id      UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    profile_id          UUID NOT NULL REFERENCES participant_profiles(profile_id) ON DELETE CASCADE,
    link_role           VARCHAR(24) NOT NULL CHECK (link_role IN ('caregiver', 'doctor')),
    status              VARCHAR(16) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'declined', 'revoked')),
    relationship_label  VARCHAR(80) NOT NULL,
    can_edit_profile    BOOLEAN NOT NULL DEFAULT FALSE,
    can_export_records  BOOLEAN NOT NULL DEFAULT TRUE,
    requested_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (linked_user_id, profile_id)
);

CREATE TABLE patient_share_codes (
    code                VARCHAR(24) PRIMARY KEY,
    profile_id          UUID NOT NULL REFERENCES participant_profiles(profile_id) ON DELETE CASCADE,
    created_by_user_id  UUID NOT NULL REFERENCES users(user_id),
    expires_at          TIMESTAMPTZ NOT NULL,
    active              BOOLEAN NOT NULL DEFAULT TRUE,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE hospital_introductions (
    intro_id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    profile_id          UUID NOT NULL REFERENCES participant_profiles(profile_id) ON DELETE CASCADE,
    doctor_user_id      UUID REFERENCES users(user_id),
    hospital_name       VARCHAR(180) NOT NULL,
    department          VARCHAR(120) NOT NULL,
    home_guidance       TEXT,
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE consent_records (
    consent_id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    profile_id              UUID NOT NULL REFERENCES participant_profiles(profile_id) ON DELETE CASCADE,
    session_logging_allowed BOOLEAN NOT NULL DEFAULT TRUE,
    caregiver_notes_allowed BOOLEAN NOT NULL DEFAULT TRUE,
    doctor_summary_allowed  BOOLEAN NOT NULL DEFAULT TRUE,
    voice_assist_enabled    BOOLEAN NOT NULL DEFAULT TRUE,
    recorded_by             VARCHAR(160) NOT NULL,
    updated_at              TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE engagement_sessions (
    session_id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    profile_id          UUID NOT NULL REFERENCES participant_profiles(profile_id) ON DELETE CASCADE,
    category_id         VARCHAR(40) NOT NULL,
    activity_title      VARCHAR(160) NOT NULL,
    language_used       VARCHAR(8) NOT NULL CHECK (language_used IN ('en', 'hi', 'bn', 'ta', 'kn')),
    started_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    duration_seconds    INTEGER NOT NULL CHECK (duration_seconds >= 0),
    participant_mood    VARCHAR(24) NOT NULL CHECK (participant_mood IN ('peaceful', 'joyful', 'curious', 'tired')),
    reflection_note     TEXT,
    recommended_rank    SMALLINT
);

CREATE TABLE caregiver_feedback (
    feedback_id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id          UUID NOT NULL REFERENCES engagement_sessions(session_id) ON DELETE CASCADE,
    caregiver_user_id   UUID NOT NULL REFERENCES users(user_id),
    comfort_rating      VARCHAR(24) NOT NULL CHECK (comfort_rating IN ('enjoyed', 'neutral', 'needed_support', 'too_tiring')),
    observation_note    TEXT,
    logged_at           TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE recommendation_logs (
    rec_log_id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    profile_id          UUID NOT NULL REFERENCES participant_profiles(profile_id) ON DELETE CASCADE,
    category_id         VARCHAR(40) NOT NULL,
    rule_score          NUMERIC(5,2) NOT NULL,
    explanation_text    TEXT NOT NULL,
    factors_json        JSONB NOT NULL,
    generated_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);`;

export const DATA_DICTIONARY: SchemaTable[] = [
  {
    tableName: 'participant_profiles',
    purpose: 'Stores non-clinical personalisation preferences (language, interests, comfort pace) for each patient.',
    columns: [
      { column: 'profile_id', type: 'UUID', constraints: 'PRIMARY KEY', description: 'Unique anonymous identifier for the patient profile.' },
      { column: 'display_name', type: 'VARCHAR(140)', constraints: 'NOT NULL', description: 'Preferred name shown in simple warm greetings.' },
      { column: 'preferred_language', type: 'VARCHAR(8)', constraints: 'CHECK (en, hi, bn, ta, kn)', description: 'Active UI and Web Speech narration language.' },
      { column: 'comfort_pace', type: 'VARCHAR(16)', constraints: 'DEFAULT gentle', description: 'Pacing preference (gentle or moderate) used by the recommender.' },
      { column: 'interests_json', type: 'JSONB', constraints: 'NOT NULL', description: 'Array of selected cultural/hobby interest tags.' },
      { column: 'pinned_category', type: 'VARCHAR(40)', constraints: 'NULLABLE', description: 'Optional activity category prioritized by family for today.' },
    ],
  },
  {
    tableName: 'consent_records',
    purpose: 'Tracks granular ethical permissions for logging, caregiver notes, doctor summary sharing, and voice assistance.',
    columns: [
      { column: 'consent_id', type: 'UUID', constraints: 'PRIMARY KEY', description: 'Unique identifier for the consent state.' },
      { column: 'profile_id', type: 'UUID', constraints: 'FOREIGN KEY', description: 'Links consent strictly to one patient profile.' },
      { column: 'session_logging_allowed', type: 'BOOLEAN', constraints: 'NOT NULL', description: 'Controls whether completed sessions are persisted.' },
      { column: 'caregiver_notes_allowed', type: 'BOOLEAN', constraints: 'NOT NULL', description: 'Controls whether caregivers may attach written observations.' },
      { column: 'doctor_summary_allowed', type: 'BOOLEAN', constraints: 'NOT NULL', description: 'Controls whether attending hospital doctors may view non-diagnostic comfort summaries.' },
    ],
  },
  {
    tableName: 'hospital_introductions',
    purpose: 'Allows hospital memory clinics and geriatric doctors to onboard families with plain-language home guidance.',
    columns: [
      { column: 'hospital_name', type: 'VARCHAR(180)', constraints: 'NOT NULL', description: 'Hospital or geriatric clinic introducing LUMA CARE.' },
      { column: 'department', type: 'VARCHAR(120)', constraints: 'NOT NULL', description: 'Hospital department or clinic unit.' },
      { column: 'home_guidance', type: 'TEXT', constraints: 'NULLABLE', description: 'Non-clinical comfort tips for family transition from clinic to home.' },
    ],
  },
  {
    tableName: 'engagement_sessions',
    purpose: 'Captures participation comfort and mood (never clinical or diagnostic scores).',
    columns: [
      { column: 'session_id', type: 'UUID', constraints: 'PRIMARY KEY', description: 'Unique session record identifier.' },
      { column: 'category_id', type: 'VARCHAR(40)', constraints: 'NOT NULL', description: 'One of the 6 core cognitive engagement categories.' },
      { column: 'language_used', type: 'VARCHAR(8)', constraints: 'NOT NULL', description: 'Language active during the session.' },
      { column: 'duration_seconds', type: 'INTEGER', constraints: '>= 0', description: 'Time spent in comfortable engagement (non-timed).' },
      { column: 'participant_mood', type: 'VARCHAR(24)', constraints: 'ENUM', description: 'Self-reported simple feeling: Calm, Happy, Good, or Tired.' },
    ],
  },
];

export const FASTAPI_ENDPOINTS: ApiEndpointSpec[] = [
  {
    method: 'POST',
    path: '/api/v1/auth/login',
    roleAccess: 'Public (Caregiver & Doctor email/password login -> scoped JWT)',
    summary: 'Authenticates Caregiver or Hospital Doctor and routes them to their role-specific dashboard.',
    requestSample: `{ "email": "dr.sen@clinic.example", "password": "••••••••" }`,
    responseSample: `{ "access_token": "eyJ...", "token_type": "bearer", "role": "doctor" }`,
  },
  {
    method: 'POST',
    path: '/api/v1/profiles/{profile_id}/device-token',
    roleAccess: 'Caregiver (approved) -> issues revocable 30-day HttpOnly cookie',
    summary: 'Zero-Memory Method 1: Enables "Keep Signed In" on a dedicated patient tablet; version-checked on every request so caregivers can revoke remotely.',
    responseSample: `{ "user": { "role": "patient", "patientAuthMethod": "device_token" } }`,
  },
  {
    method: 'POST',
    path: '/api/v1/auth/kiosk/enter',
    roleAccess: 'Caregiver (approved)',
    summary: 'Zero-Memory Method 2: Locks the browser into Patient Kiosk Mode via signed HttpOnly cookie.',
    requestSample: `{ "profileId": "prof-asha" }`,
    responseSample: `{ "user": { "role": "patient", "kioskLocked": true } }`,
  },
  {
    method: 'POST',
    path: '/api/v1/auth/kiosk/exit',
    roleAccess: 'Kiosk-Locked Session (requires Caregiver password or WebAuthn biometric assertion)',
    summary: 'Verifies Caregiver credentials or registered device passkey server-side before unlocking Kiosk Mode back to Caregiver Hub.',
    requestSample: `{ "password": "••••••••" }`,
    responseSample: `{ "user": { "role": "caregiver" }, "token": "eyJ..." }`,
  },
  {
    method: 'POST',
    path: '/api/v1/auth/patient-qr',
    roleAccess: 'Public (Zero-Memory QR Badge scan or BADGE-XXXX-XX code)',
    summary: 'Zero-Memory Method 3: Authenticates a patient on a shared tablet using a caregiver-printed HMAC-signed QR badge without typing a password or PIN.',
    requestSample: `{ "qrData": "{\\"type\\":\\"luma_patient_badge\\",\\"badgeId\\":\\"badge-12\\",\\"code\\":\\"BADGE-7K2P-9M\\",\\"sig\\":\\"...\\"}" }`,
    responseSample: `{ "user": { "role": "patient", "patientAuthMethod": "qr_badge" }, "token": "eyJ..." }`,
  },
  {
    method: 'POST',
    path: '/api/v1/care-links/share-code',
    roleAccess: 'Caregiver (approved for profile_id)',
    summary: 'Generates a unique 24-hour Patient Share Code and QR payload for doctor onboarding.',
    requestSample: `{ "profileId": "prof-asha" }`,
    responseSample: `{ "shareCode": { "code": "LUMA-8F4K-2P", "expiresAt": "2026-12-07T09:00:00Z" } }`,
  },
  {
    method: 'POST',
    path: '/api/v1/care-links/request',
    roleAccess: 'Doctor (authenticated)',
    summary: 'Doctor redeems a Patient Share Code to create a pending read-only care_links request.',
    requestSample: `{ "code": "LUMA-8F4K-2P" }`,
    responseSample: `{ "careLink": { "status": "pending" }, "message": "Sent to caregiver for approval." }`,
  },
  {
    method: 'PATCH',
    path: '/api/v1/care-links/{link_id}',
    roleAccess: 'Caregiver (approved for profile_id)',
    summary: 'Caregiver approves, declines, or revokes a Doctor read-only care_links connection.',
    requestSample: `{ "status": "approved" }`,
    responseSample: `{ "careLink": { "id": "link-123", "status": "approved" } }`,
  },
  {
    method: 'GET',
    path: '/api/v1/doctor/summary/{profile_id}',
    roleAccess: 'Doctor (linked & consent.doctor_summary_allowed = true)',
    summary: 'Returns non-diagnostic comfort & mood summary plus hospital transition guidance for clinic follow-up.',
    responseSample: `{ "total_sessions": 12, "calm_or_joyful": 11, "fatigue_flags": 1, "preferred_language": "hi" }`,
  },
  {
    method: 'GET',
    path: '/api/v1/recommendations/{profile_id}',
    roleAccess: 'Patient · Caregiver · Doctor',
    summary: 'Runs the explainable rule-based engine and returns ranked categories with simple reasons.',
    responseSample: `{ "ranked": [{ "category_id": "music_rhythm", "score": 82, "explanation": "You enjoy Classical Music and felt happy doing this before." }] }`,
  },
  {
    method: 'POST',
    path: '/api/v1/sessions',
    roleAccess: 'Patient · Caregiver (requires consent.session_logging_allowed = true)',
    summary: 'Logs a completed engagement session and simple mood check if consent permits.',
    requestSample: `{ "profile_id": "prof-asha", "category_id": "reminiscence", "language_used": "en", "duration_seconds": 360, "participant_mood": "peaceful" }`,
    responseSample: `{ "session_id": "sess-104", "saved": true }`,
  },
  {
    method: 'GET',
    path: '/api/v1/export/csv/{profile_id}',
    roleAccess: 'Caregiver · Doctor (with consent)',
    summary: 'Streams an RFC-4180 compliant CSV file of non-diagnostic engagement records.',
    responseSample: `Content-Type: text/csv; attachment; filename="luma_care_engagement.csv"`,
  },
];

export const SECURITY_PRIVACY_CONTROLS = [
  {
    layer: 'Zero-Memory Patient Authentication & RBAC',
    currentMvp: 'Patients never remember passwords or PINs (Persistent Device Cookie, Kiosk Lock with Caregiver Password/Biometric unlock, Printable QR Badges); Caregiver/Doctor scrypt auth + RBAC.',
    targetCloud: 'Signed JWT & HttpOnly cookies + care_links verification across patient, caregiver, and doctor roles on every FastAPI route.',
  },
  {
    layer: 'Granular Consent & Data Minimisation',
    currentMvp: 'Independent toggles for session logging, caregiver observations, and doctor summary sharing enforced by backend endpoints.',
    targetCloud: 'Immutable consent_records audit trail; API enforces 403/skip when doctor_summary_allowed or session_logging_allowed is false.',
  },
  {
    layer: 'Non-Diagnostic Hospital Guardrail',
    currentMvp: 'Zero cognitive decline scoring, zero diagnostic claims, and mood-only reflection across Patient, Caregiver, and Doctor views.',
    targetCloud: 'Database schema constraints prohibiting diagnostic labels or clinical staging fields.',
  },
  {
    layer: 'Transport & Storage Encryption',
    currentMvp: 'Signed HttpOnly partitioned cookies, in-memory Bearer tokens (never localStorage), scrypt password hashing, and RFC-4180 CSV export.',
    targetCloud: 'TLS 1.3 in transit (AWS CloudFront / ALB) + AES-256 encryption at rest (AWS RDS PostgreSQL & S3).',
  },
];
