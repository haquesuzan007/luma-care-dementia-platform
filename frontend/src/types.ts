export type LanguageCode = 'en' | 'hi' | 'bn' | 'ta' | 'kn';

export type UserRole = 'patient' | 'caregiver' | 'doctor';

export type AppView = 'patient' | 'caregiver' | 'doctor' | 'architecture' | 'academic';

export type CareLinkStatus = 'pending' | 'approved' | 'declined' | 'revoked';

export type PatientAuthMethod = 'device_token' | 'kiosk' | 'qr_badge' | 'quick_avatar';

export interface AuthUser {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  hospitalName?: string;
  department?: string;
  linkedProfileId?: string;
  kioskLocked?: boolean;
  kioskCaregiverEmail?: string;
  patientAuthMethod?: PatientAuthMethod;
}

export interface CareLinkRecord {
  id: string;
  userId: string;
  profileId: string;
  role: 'caregiver' | 'doctor';
  status: CareLinkStatus;
  relationshipLabel: string;
  hospitalName?: string;
  doctorName?: string;
  doctorEmail?: string;
  patientName?: string;
  requestedAt: string;
  updatedAt: string;
}

export interface ShareCodeRecord {
  code: string;
  profileId: string;
  createdByUserId: string;
  createdAt: string;
  expiresAt: string;
  active: boolean;
}

export interface PatientQrBadgeRecord {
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

export interface TemporaryDoctorPassRecord {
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

export interface AbdmConsentLinkRecord {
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

export type ActivityCategoryId =
  | 'word_association'
  | 'reminiscence'
  | 'music_rhythm'
  | 'visual_matching'
  | 'daily_sequencing'
  | 'mindful_breathing';

export type InterestTag =
  | 'Classical Music'
  | 'Gardening & Nature'
  | 'Home Cooking'
  | 'Family Stories'
  | 'Poetry & Proverbs'
  | 'Visual Arts'
  | 'Morning Routines'
  | 'Quiet Meditation';

export type ComfortPace = 'gentle' | 'moderate';

export type CurrentMoodOption = 'happy' | 'calm' | 'tired' | 'low_sad' | 'not_good';

export type ParticipantMood = CurrentMoodOption | 'peaceful' | 'joyful' | 'curious';

export type TimeOfDayBucket = 'morning' | 'afternoon' | 'evening' | 'night';

export type CaregiverComfortRating = 'enjoyed' | 'neutral' | 'needed_support' | 'too_tiring';

export interface ConsentRecord {
  sessionLoggingAllowed: boolean;
  caregiverNotesAllowed: boolean;
  doctorSummaryAllowed: boolean;
  voiceAssistanceEnabled: boolean;
  consentUpdatedAt: string;
  consentRecordedBy: string;
}

export interface HospitalIntroductionMeta {
  hospitalName: string;
  doctorName: string;
  department: string;
  homeTransitionGuidance: string;
}

export interface ParticipantProfile {
  id: string;
  displayName: string;
  preferredHonorific: string;
  preferredLanguage: LanguageCode;
  interests: InterestTag[];
  comfortPace: ComfortPace;
  caregiverName: string;
  caregiverRelationship: string;
  pinnedCategory?: ActivityCategoryId | null;
  deviceTokenVersion?: number;
  permanentQrId?: string;
  abhaNumber?: string;
  abhaAddress?: string;
  consent: ConsentRecord;
  hospitalContext?: HospitalIntroductionMeta;
  createdAt: string;
}

export interface ActivityCategoryMeta {
  id: ActivityCategoryId;
  relatedInterests: InterestTag[];
  defaultDurationMinutes: number;
  cognitiveFocusPlain: string;
  paceSuitability: ComfortPace[];
}

export interface EngagementSession {
  id: string;
  profileId: string;
  categoryId: ActivityCategoryId;
  activityTitle: string;
  languageUsed: LanguageCode;
  startedAt: string;
  durationSeconds: number;
  participantMood: ParticipantMood;
  reflectionNote?: string;
  caregiverComfort?: CaregiverComfortRating;
  caregiverObservation?: string;
  preComfortScore?: number;
  postComfortScore?: number;
  recommendedRank?: number;
  positiveTaps?: number;
  timeOfDay?: TimeOfDayBucket;
  moodAfter?: ParticipantMood;
  isPartial?: boolean;
}

export interface RecommendationFactor {
  label: string;
  points: number;
  maxPoints: number;
  reason: string;
}

export interface RecommendationResult {
  categoryId: ActivityCategoryId;
  totalScore: number;
  maxPossibleScore: number;
  rank: number;
  isPinnedByCaregiver: boolean;
  factors: RecommendationFactor[];
  plainLanguageExplanation: string;
}

export interface AccessibilitySettings {
  largeText: boolean;
  highContrast: boolean;
  voiceRate: 'calm' | 'normal';
}
