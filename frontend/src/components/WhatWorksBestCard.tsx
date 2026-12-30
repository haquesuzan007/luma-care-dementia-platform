import React, { useMemo } from 'react';
import { Clock, HeartHandshake, Sparkles } from 'lucide-react';
import { ACTIVITY_CATEGORIES } from '../data/activities';
import { TRANSLATIONS } from '../data/translations';
import { ActivityCategoryId, EngagementSession, ParticipantProfile } from '../types';
import { derivePostComfort } from './EngagementVisualizations';

interface WhatWorksBestCardProps {
  profile: ParticipantProfile;
  sessions: EngagementSession[];
  audience: 'caregiver' | 'doctor';
}

function isPositiveMoodSession(s: EngagementSession): boolean {
  return (
    s.participantMood === 'happy' ||
    s.participantMood === 'calm' ||
    s.participantMood === 'joyful' ||
    s.participantMood === 'peaceful' ||
    s.caregiverComfort === 'enjoyed'
  );
}

function isFatigueSession(s: EngagementSession): boolean {
  return (
    s.participantMood === 'tired' ||
    s.participantMood === 'low_sad' ||
    s.participantMood === 'not_good' ||
    s.caregiverComfort === 'too_tiring'
  );
}

function formatHourLabel(hour24: number): string {
  const period = hour24 >= 12 ? 'PM' : 'AM';
  const h12 = hour24 % 12 === 0 ? 12 : hour24 % 12;
  return `${h12}:00 ${period}`;
}

export const WhatWorksBestCard: React.FC<WhatWorksBestCardProps> = ({
  profile,
  sessions,
  audience,
}) => {
  const tEn = TRANSLATIONS.en;

  const analysis = useMemo(() => {
    const profileSessions = sessions.filter((s) => s.profileId === profile.id);
    if (profileSessions.length === 0) {
      return null;
    }

    // Group by category for wellness affinity ranking
    const catStats = new Map<
      ActivityCategoryId,
      {
        categoryId: ActivityCategoryId;
        totalSessions: number;
        calmHappyCount: number;
        fatigueCount: number;
        comfortSum: number;
        totalMinutes: number;
        totalPositiveTaps: number;
      }
    >();

    for (const cat of ACTIVITY_CATEGORIES) {
      catStats.set(cat.id, {
        categoryId: cat.id,
        totalSessions: 0,
        calmHappyCount: 0,
        fatigueCount: 0,
        comfortSum: 0,
        totalMinutes: 0,
        totalPositiveTaps: 0,
      });
    }

    const hourBuckets = new Map<number, { count: number; minutes: number }>();

    for (const s of profileSessions) {
      const entry = catStats.get(s.categoryId) ?? {
        categoryId: s.categoryId,
        totalSessions: 0,
        calmHappyCount: 0,
        fatigueCount: 0,
        comfortSum: 0,
        totalMinutes: 0,
        totalPositiveTaps: 0,
      };
      entry.totalSessions += 1;
      if (isPositiveMoodSession(s)) entry.calmHappyCount += 1;
      if (isFatigueSession(s)) entry.fatigueCount += 1;
      entry.comfortSum += derivePostComfort(s);
      entry.totalMinutes += Math.max(1, Math.round(s.durationSeconds / 60));
      entry.totalPositiveTaps += s.positiveTaps ?? 0;
      catStats.set(s.categoryId, entry);

      const d = new Date(s.startedAt);
      const hr = Number.isNaN(d.getTime()) ? 18 : d.getHours();
      const hb = hourBuckets.get(hr) ?? { count: 0, minutes: 0 };
      hourBuckets.set(hr, {
        count: hb.count + 1,
        minutes: hb.minutes + Math.max(1, Math.round(s.durationSeconds / 60)),
      });
    }

    const ranked = Array.from(catStats.values())
      .filter((c) => c.totalSessions > 0)
      .map((c) => {
        const avgComfort = Number((c.comfortSum / c.totalSessions).toFixed(1));
        const positiveRate = Math.round((c.calmHappyCount / c.totalSessions) * 100);
        // Wellness affinity index combines calm/happy frequency and comfort rating (0-100 scale, non-clinical)
        const affinityScore = Math.min(
          100,
          Math.round((avgComfort / 5) * 55 + (positiveRate / 100) * 35 + Math.min(10, c.totalSessions * 2))
        );
        return {
          ...c,
          name: tEn.categoryNames[c.categoryId],
          avgComfort,
          positiveRate,
          affinityScore,
        };
      })
      .sort((a, b) => {
        if (b.calmHappyCount !== a.calmHappyCount) return b.calmHappyCount - a.calmHappyCount;
        if (b.avgComfort !== a.avgComfort) return b.avgComfort - a.avgComfort;
        return b.totalMinutes - a.totalMinutes;
      });

    // Peak engagement hour
    let peakHour = 18;
    let peakHourStats = { count: 0, minutes: 0 };
    for (const [hr, stat] of hourBuckets.entries()) {
      if (
        stat.count > peakHourStats.count ||
        (stat.count === peakHourStats.count && stat.minutes > peakHourStats.minutes)
      ) {
        peakHour = hr;
        peakHourStats = stat;
      }
    }

    const timePeriodLabel =
      peakHour < 12
        ? 'Morning'
        : peakHour < 17
        ? 'Afternoon'
        : peakHour < 21
        ? 'Evening'
        : 'Night';

    const topCategory = ranked[0] ?? null;
    const tiringItem = ranked.find((r) => r.fatigueCount > 0) ?? null;

    return {
      ranked,
      topCategory,
      peakHourLabel: formatHourLabel(peakHour),
      peakHourCount: peakHourStats.count,
      timePeriodLabel,
      tiringItem,
      totalSessions: profileSessions.length,
    };
  }, [sessions, profile.id, tEn]);

  return (
    <section className="bg-white border border-stone-200 rounded-xl p-6 space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-stone-200/70 pb-3.5">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-amber-600 shrink-0" />
            <h2 className="text-lg font-display font-semibold text-stone-900">
              What Works Best — Wellness Affinity Ranking
            </h2>
          </div>
          <p className="text-xs text-stone-600">
            {audience === 'caregiver'
              ? `Explainable comfort summary ranking which activities bring ${profile.displayName} the calmest, happiest moments.`
              : `Consented wellness affinity ranking showing activities associated with highest comfort and calm participation for ${profile.displayName}.`}
          </p>
        </div>

        <span className="text-xs font-medium text-teal-900 bg-teal-50 border border-teal-200 rounded-lg px-3 py-1.5">
          Wellness Affinity Only · Non-Diagnostic
        </span>
      </div>

      {!analysis || analysis.ranked.length === 0 ? (
        <p className="text-sm text-stone-500">
          Log one or two sessions to see which activities and times of day bring the greatest comfort.
        </p>
      ) : (
        <>
          {/* Two Plain-Language Key Takeaways */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {analysis.topCategory && (
              <div className="rounded-xl border border-teal-200 bg-teal-50/60 p-4 flex items-start gap-3">
                <HeartHandshake className="w-5 h-5 text-teal-700 shrink-0 mt-0.5" />
                <div className="space-y-0.5">
                  <p className="text-xs font-semibold text-teal-900">
                    Highest Comfort &amp; Joy Affinity
                  </p>
                  <p className="text-sm font-medium text-stone-900">
                    {analysis.topCategory.name} brought the most calm/happy sessions (
                    {analysis.topCategory.calmHappyCount} of {analysis.topCategory.totalSessions}{' '}
                    session{analysis.topCategory.totalSessions === 1 ? '' : 's'})
                  </p>
                </div>
              </div>
            )}

            <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-4 flex items-start gap-3">
              <Clock className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
              <div className="space-y-0.5">
                <p className="text-xs font-semibold text-amber-900">
                  Best Time-of-Day Rhythm
                </p>
                <p className="text-sm font-medium text-stone-900">
                  Highest engagement around {analysis.peakHourLabel} ({analysis.timePeriodLabel}{' '}
                  window · {analysis.peakHourCount} session
                  {analysis.peakHourCount === 1 ? '' : 's'})
                </p>
              </div>
            </div>
          </div>

          {/* Ranked Activity Bars */}
          <div className="space-y-3">
            {analysis.ranked.map((item, idx) => (
              <div
                key={item.categoryId}
                className="border border-stone-200/80 bg-[#FAF7F2]/60 rounded-xl p-3.5 space-y-2"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                  <div className="flex items-center gap-2.5">
                    <span
                      className={`w-6 h-6 rounded-md text-xs font-mono font-bold flex items-center justify-center ${
                        idx === 0
                          ? 'bg-teal-700 text-white'
                          : idx === 1
                          ? 'bg-amber-600 text-white'
                          : 'bg-stone-200 text-stone-800'
                      }`}
                    >
                      #{idx + 1}
                    </span>
                    <span className="font-semibold text-stone-900">{item.name}</span>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 text-xs text-stone-600 tabular-nums">
                    <span>
                      {item.calmHappyCount}/{item.totalSessions} calm or happy
                    </span>
                    <span>·</span>
                    <span className="font-semibold text-teal-800">
                      Avg comfort {item.avgComfort}/5
                    </span>
                    {item.totalPositiveTaps > 0 && (
                      <>
                        <span>·</span>
                        <span>{item.totalPositiveTaps} gentle taps</span>
                      </>
                    )}
                  </div>
                </div>

                <div className="w-full h-2.5 rounded-full bg-stone-200/80 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${
                      idx === 0 ? 'bg-teal-700' : idx === 1 ? 'bg-amber-600' : 'bg-teal-600/70'
                    }`}
                    style={{ width: `${item.affinityScore}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          {analysis.tiringItem && (
            <p className="text-xs text-amber-950 bg-amber-50/80 border border-amber-200 rounded-lg px-3.5 py-2.5">
              <strong>Gentle Pacing Note:</strong> {analysis.tiringItem.name} had{' '}
              {analysis.tiringItem.fatigueCount} lower-energy check-in
              {analysis.tiringItem.fatigueCount === 1 ? '' : 's'}. Consider shorter sessions or
              offering it during {profile.displayName}&apos;s peak {analysis.peakHourLabel} window.
            </p>
          )}
        </>
      )}
    </section>
  );
};
