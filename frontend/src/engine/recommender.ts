import {
  ActivityCategoryId,
  EngagementSession,
  ParticipantProfile,
  RecommendationFactor,
  RecommendationResult,
} from '../types';
import { ACTIVITY_CATEGORIES } from '../data/activities';
import { TRANSLATIONS } from '../data/translations';

/**
 * Explainable Rule-Based Recommendation Engine (LUMA CARE v0.2)
 *
 * Designed transparently without black-box scoring or clinical inference:
 * - Interest Alignment (0 to 40 pts)
 * - Caregiver Comfort Feedback History (0 to 25 pts)
 * - Category Variety & Recency Balance (0 to 20 pts)
 * - Pace & Accessibility Alignment (0 to 15 pts)
 * - Caregiver Pin Boost (+30 pts priority if explicitly pinned for today)
 */
export function getExplainableRecommendations(
  profile: ParticipantProfile,
  sessions: EngagementSession[],
  languageOverride?: ParticipantProfile['preferredLanguage']
): RecommendationResult[] {
  const bundle = TRANSLATIONS[languageOverride ?? profile.preferredLanguage];
  const profileSessions = sessions
    .filter((s) => s.profileId === profile.id)
    .sort((a, b) => new Date(b.startedAt).getTime() - new Date(a.startedAt).getTime());

  const mostRecentCategory = profileSessions[0]?.categoryId ?? null;

  const results: RecommendationResult[] = ACTIVITY_CATEGORIES.map((category) => {
    const factors: RecommendationFactor[] = [];

    // 1. Interest Alignment (max 40)
    const matchedInterests = category.relatedInterests.filter((interest) =>
      profile.interests.includes(interest)
    );
    const localizedInterests = matchedInterests.map(
      (interest) => bundle.interestLabels[interest] ?? interest
    );
    const interestPoints = Math.min(40, matchedInterests.length * 20);
    factors.push({
      label: 'Personal Interest Match',
      points: interestPoints,
      maxPoints: 40,
      reason:
        localizedInterests.length > 0
          ? bundle.reasonTemplates.interestMatch(localizedInterests.join(', '))
          : 'Broadens everyday cognitive variety beyond listed tags.',
    });

    // 2. Comfort History (max 25, baseline 15 if never tried)
    const catSessions = profileSessions.filter((s) => s.categoryId === category.id);
    let comfortPoints = 15;
    let comfortReason = 'New or lightly explored activity ready for gentle discovery.';
    if (catSessions.length > 0) {
      const enjoyedCount = catSessions.filter(
        (s) =>
          s.caregiverComfort === 'enjoyed' ||
          s.participantMood === 'happy' ||
          s.participantMood === 'calm' ||
          s.participantMood === 'joyful' ||
          s.participantMood === 'peaceful'
      ).length;
      const tiringCount = catSessions.filter(
        (s) =>
          s.caregiverComfort === 'too_tiring' ||
          s.participantMood === 'tired' ||
          s.participantMood === 'low_sad' ||
          s.participantMood === 'not_good'
      ).length;

      if (tiringCount > enjoyedCount) {
        comfortPoints = 8;
        comfortReason = 'Recent session felt slightly tiring; held at lower priority today.';
      } else {
        comfortPoints = Math.min(25, 16 + enjoyedCount * 3);
        comfortReason = bundle.reasonTemplates.enjoyedHistory;
      }
    }
    factors.push({
      label: 'Past Comfort & Enjoyment',
      points: comfortPoints,
      maxPoints: 25,
      reason: comfortReason,
    });

    // 3. Variety Balance (max 20)
    const varietyPoints =
      mostRecentCategory === null ? 15 : mostRecentCategory === category.id ? 5 : 20;
    factors.push({
      label: 'Activity Variety Balance',
      points: varietyPoints,
      maxPoints: 20,
      reason:
        mostRecentCategory === category.id
          ? 'Completed most recently; gentler rotation encourages fresh engagement.'
          : bundle.reasonTemplates.varietyBalance,
    });

    // 4. Pace & Comfort Alignment (max 15)
    const isPrimaryPaceMatch = category.paceSuitability[0] === profile.comfortPace;
    const pacePoints = isPrimaryPaceMatch ? 15 : 10;
    factors.push({
      label: 'Comfort Pace Fit',
      points: pacePoints,
      maxPoints: 15,
      reason: bundle.reasonTemplates.gentlePace,
    });

    const isPinned = profile.pinnedCategory === category.id;
    const pinBonus = isPinned ? 30 : 0;
    if (isPinned) {
      factors.unshift({
        label: 'Caregiver Daily Focus',
        points: 30,
        maxPoints: 30,
        reason: bundle.reasonTemplates.caregiverPinned,
      });
    }

    const totalScore = factors.reduce((sum, f) => sum + f.points, 0);
    const maxPossibleScore = 100 + (isPinned ? 30 : 0);

    // Construct a warm, beginner-friendly plain-language explanation
    const explanationParts: string[] = [];
    if (isPinned) {
      explanationParts.push(bundle.reasonTemplates.caregiverPinned);
    }
    if (localizedInterests.length > 0) {
      explanationParts.push(bundle.reasonTemplates.interestMatch(localizedInterests.join(', ')));
    }
    if (catSessions.length > 0 && comfortPoints >= 18) {
      explanationParts.push(bundle.reasonTemplates.enjoyedHistory);
    } else if (mostRecentCategory && mostRecentCategory !== category.id) {
      explanationParts.push(bundle.reasonTemplates.varietyBalance);
    }
    if (explanationParts.length === 0) {
      explanationParts.push(bundle.reasonTemplates.gentlePace);
    }

    return {
      categoryId: category.id as ActivityCategoryId,
      totalScore,
      maxPossibleScore,
      rank: 0,
      isPinnedByCaregiver: isPinned,
      factors,
      plainLanguageExplanation: explanationParts.join(' '),
    };
  });

  results.sort((a, b) => b.totalScore - a.totalScore);
  return results.map((item, idx) => ({ ...item, rank: idx + 1 }));
}
