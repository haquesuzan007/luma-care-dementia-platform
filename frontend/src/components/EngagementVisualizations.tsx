import React, { useMemo } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ACTIVITY_CATEGORIES } from '../data/activities';
import { TRANSLATIONS } from '../data/translations';
import { ActivityCategoryId, EngagementSession, ParticipantProfile } from '../types';

interface EngagementVisualizationsProps {
  profile: ParticipantProfile;
  sessions: EngagementSession[];
  audience: 'caregiver' | 'doctor';
}

const CATEGORY_COLORS: Record<ActivityCategoryId, string> = {
  music_rhythm: '#0F766E',
  reminiscence: '#D97706',
  word_association: '#14B8A6',
  visual_matching: '#B45309',
  daily_sequencing: '#0369A1',
  mindful_breathing: '#65A30D',
};

const COMFORT_LEVEL_LABELS: Record<number, string> = {
  1: 'Tired',
  2: 'Unsettled',
  3: 'Calm',
  4: 'Settled',
  5: 'Joyful',
};

export function derivePreComfort(session: EngagementSession): number {
  if (typeof session.preComfortScore === 'number') {
    return Math.min(5, Math.max(1, session.preComfortScore));
  }
  if (
    session.caregiverComfort === 'too_tiring' ||
    session.participantMood === 'tired' ||
    session.participantMood === 'low_sad' ||
    session.participantMood === 'not_good'
  ) {
    return 2;
  }
  return 3;
}

export function derivePostComfort(session: EngagementSession): number {
  if (typeof session.postComfortScore === 'number') {
    return Math.min(5, Math.max(1, session.postComfortScore));
  }
  if (
    session.caregiverComfort === 'enjoyed' ||
    session.participantMood === 'happy' ||
    session.participantMood === 'joyful'
  ) {
    return 5;
  }
  if (
    session.participantMood === 'calm' ||
    session.participantMood === 'peaceful' ||
    session.participantMood === 'curious'
  ) {
    return 4;
  }
  if (session.caregiverComfort === 'neutral' || session.caregiverComfort === 'needed_support') {
    return 3;
  }
  if (session.participantMood === 'not_good') return 1;
  if (
    session.caregiverComfort === 'too_tiring' ||
    session.participantMood === 'tired' ||
    session.participantMood === 'low_sad'
  ) {
    return 2;
  }
  return 4;
}

export const EngagementVisualizations: React.FC<EngagementVisualizationsProps> = ({
  profile,
  sessions,
  audience,
}) => {
  const tEn = TRANSLATIONS.en;

  const profileSessions = useMemo(
    () =>
      sessions
        .filter((s) => s.profileId === profile.id)
        .sort((a, b) => new Date(a.startedAt).getTime() - new Date(b.startedAt).getTime()),
    [sessions, profile.id]
  );

  // 1. 30-Day Engagement Consistency (Bar Chart of daily active minutes)
  const thirtyDayData = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const dayBuckets = new Map<string, { minutes: number; count: number }>();
    for (const s of profileSessions) {
      const d = new Date(s.startedAt);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
        d.getDate()
      ).padStart(2, '0')}`;
      const prev = dayBuckets.get(key) ?? { minutes: 0, count: 0 };
      dayBuckets.set(key, {
        minutes: prev.minutes + Math.max(1, Math.round(s.durationSeconds / 60)),
        count: prev.count + 1,
      });
    }

    const rows: {
      dayKey: string;
      shortDate: string;
      minutes: number;
      sessions: number;
    }[] = [];

    for (let offset = 29; offset >= 0; offset--) {
      const d = new Date(today);
      d.setDate(today.getDate() - offset);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
        d.getDate()
      ).padStart(2, '0')}`;
      const bucket = dayBuckets.get(key);
      rows.push({
        dayKey: key,
        shortDate: d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }),
        minutes: bucket?.minutes ?? 0,
        sessions: bucket?.count ?? 0,
      });
    }
    return rows;
  }, [profileSessions]);

  const activeDaysCount = useMemo(
    () => thirtyDayData.filter((d) => d.minutes > 0).length,
    [thirtyDayData]
  );
  const total30DayMinutes = useMemo(
    () => thirtyDayData.reduce((sum, d) => sum + d.minutes, 0),
    [thirtyDayData]
  );

  // 2. Activity Category Affinity (Donut Chart across all 6 cognitive categories)
  const affinityData = useMemo(() => {
    const counts = new Map<ActivityCategoryId, { sessions: number; minutes: number }>();
    for (const cat of ACTIVITY_CATEGORIES) {
      counts.set(cat.id, { sessions: 0, minutes: 0 });
    }
    for (const s of profileSessions) {
      const existing = counts.get(s.categoryId) ?? { sessions: 0, minutes: 0 };
      counts.set(s.categoryId, {
        sessions: existing.sessions + 1,
        minutes: existing.minutes + Math.max(1, Math.round(s.durationSeconds / 60)),
      });
    }

    const totalSessionsCount = profileSessions.length;
    return ACTIVITY_CATEGORIES.map((cat) => {
      const entry = counts.get(cat.id) ?? { sessions: 0, minutes: 0 };
      return {
        categoryId: cat.id,
        name: tEn.categoryNames[cat.id],
        sessions: entry.sessions,
        minutes: entry.minutes,
        value: entry.minutes > 0 ? entry.minutes : 0,
        percent:
          totalSessionsCount > 0
            ? Math.round((entry.sessions / totalSessionsCount) * 100)
            : 0,
        color: CATEGORY_COLORS[cat.id],
      };
    });
  }, [profileSessions, tEn]);

  const hasPieData = affinityData.some((item) => item.value > 0);

  // 3. Mood & Comfort Trend (Line Chart of pre/post session comfort levels)
  const comfortTrendData = useMemo(() => {
    return profileSessions.slice(-14).map((s, idx) => {
      const d = new Date(s.startedAt);
      const pre = derivePreComfort(s);
      const post = derivePostComfort(s);
      return {
        idx: idx + 1,
        dateLabel: d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }),
        activity: tEn.categoryNames[s.categoryId] ?? s.activityTitle,
        preComfort: pre,
        postComfort: post,
      };
    });
  }, [profileSessions, tEn]);

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <h2 className="text-lg font-display font-semibold text-stone-900">
            Engagement &amp; Comfort Trends
          </h2>
          <p className="text-xs text-stone-600">
            {audience === 'doctor'
              ? `Read-only consented visualizations for ${profile.displayName} · Non-diagnostic daily comfort & participation only`
              : `Visual summary of ${profile.displayName}'s engagement rhythm and caregiver-logged comfort · Strictly non-diagnostic`}
          </p>
        </div>
        <span className="text-xs font-medium text-teal-800 tabular-nums">
          {activeDaysCount} active days / 30d · {total30DayMinutes} min total
        </span>
      </div>

      {profileSessions.length === 0 ? (
        <div className="bg-white border border-stone-200 rounded-xl p-8 text-center text-sm text-stone-600">
          No engagement sessions logged yet for {profile.displayName}. Charts will populate automatically once an activity session is completed.
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Chart 1: 30-Day Engagement Consistency */}
          <div className="lg:col-span-6 bg-white border border-stone-200 rounded-xl p-5 flex flex-col justify-between gap-3">
            <div className="flex items-baseline justify-between gap-2 border-b border-stone-200/70 pb-2.5">
              <div>
                <h3 className="text-sm font-display font-semibold text-stone-900">
                  30-Day Engagement Consistency
                </h3>
                <p className="text-xs text-stone-500">
                  Daily active minutes (non-diagnostic participation rhythm)
                </p>
              </div>
              <span className="text-xs font-mono tabular-nums text-teal-800 font-semibold">
                {total30DayMinutes} min
              </span>
            </div>

            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={thirtyDayData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E7E5E4" vertical={false} />
                  <XAxis
                    dataKey="shortDate"
                    tick={{ fontSize: 11, fill: '#57534E' }}
                    interval={4}
                    axisLine={{ stroke: '#D6D3D1' }}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fontSize: 11, fill: '#57534E' }}
                    axisLine={false}
                    tickLine={false}
                    unit="m"
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#FFFDF9',
                      borderColor: '#D6D3D1',
                      borderRadius: '8px',
                      fontSize: '12px',
                    }}
                    formatter={(value, _name, item) => {
                      const mins = Number(value ?? 0);
                      const row = item?.payload as { sessions?: number } | undefined;
                      const count = row?.sessions ?? 0;
                      return [
                        `${mins} min (${count} session${count === 1 ? '' : 's'})`,
                        'Active Time',
                      ];
                    }}
                  />
                  <Bar
                    dataKey="minutes"
                    name="Active Minutes"
                    fill="#0F766E"
                    radius={[4, 4, 0, 0]}
                    maxBarSize={18}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Chart 2: Mood & Comfort Trend (Pre vs Post) */}
          <div className="lg:col-span-6 bg-white border border-stone-200 rounded-xl p-5 flex flex-col justify-between gap-3">
            <div className="flex items-baseline justify-between gap-2 border-b border-stone-200/70 pb-2.5">
              <div>
                <h3 className="text-sm font-display font-semibold text-stone-900">
                  Mood &amp; Comfort Trend
                </h3>
                <p className="text-xs text-stone-500">
                  Caregiver-logged pre-session vs post-session comfort (1–5 scale)
                </p>
              </div>
              <span className="text-xs text-stone-500">Higher = more settled &amp; joyful</span>
            </div>

            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={comfortTrendData} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E7E5E4" vertical={false} />
                  <XAxis
                    dataKey="dateLabel"
                    tick={{ fontSize: 11, fill: '#57534E' }}
                    axisLine={{ stroke: '#D6D3D1' }}
                    tickLine={false}
                  />
                  <YAxis
                    domain={[1, 5]}
                    ticks={[1, 2, 3, 4, 5]}
                    tickFormatter={(v) => COMFORT_LEVEL_LABELS[v] ?? String(v)}
                    tick={{ fontSize: 10, fill: '#57534E' }}
                    axisLine={false}
                    tickLine={false}
                    width={58}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#FFFDF9',
                      borderColor: '#D6D3D1',
                      borderRadius: '8px',
                      fontSize: '12px',
                    }}
                    formatter={(value, name) => {
                      const score = Number(value ?? 0);
                      return [
                        `${score}/5 (${COMFORT_LEVEL_LABELS[score] ?? ''})`,
                        String(name ?? ''),
                      ];
                    }}
                    labelFormatter={(_label, payload) => {
                      const row = payload?.[0]?.payload as { dateLabel?: string; activity?: string } | undefined;
                      return row ? `${row.dateLabel} · ${row.activity}` : '';
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  <Line
                    type="monotone"
                    dataKey="preComfort"
                    name="Pre-Session Comfort"
                    stroke="#D97706"
                    strokeWidth={2}
                    strokeDasharray="4 4"
                    dot={{ r: 3, fill: '#D97706' }}
                  />
                  <Line
                    type="monotone"
                    dataKey="postComfort"
                    name="Post-Session Comfort"
                    stroke="#0F766E"
                    strokeWidth={2.5}
                    dot={{ r: 4, fill: '#0F766E' }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Chart 3: Activity Category Affinity (Donut across 6 categories) */}
          <div className="lg:col-span-12 bg-white border border-stone-200 rounded-xl p-5 space-y-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-stone-200/70 pb-2.5">
              <div>
                <h3 className="text-sm font-display font-semibold text-stone-900">
                  Activity Category Affinity (All 6 Cognitive Spaces)
                </h3>
                <p className="text-xs text-stone-500">
                  Share of time and sessions enjoyed across Words, Memories, Music, Visual Matching, Daily Steps, and Breathing
                </p>
              </div>
              <span className="text-xs font-mono tabular-nums text-stone-600">
                {profileSessions.length} total sessions
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
              <div className="md:col-span-5 h-56 w-full">
                {hasPieData ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={affinityData.filter((d) => d.value > 0)}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        innerRadius={52}
                        outerRadius={82}
                        paddingAngle={2}
                      >
                        {affinityData
                          .filter((d) => d.value > 0)
                          .map((entry) => (
                            <Cell key={entry.categoryId} fill={entry.color} />
                          ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#FFFDF9',
                          borderColor: '#D6D3D1',
                          borderRadius: '8px',
                          fontSize: '12px',
                        }}
                        formatter={(value, name, item) => {
                          const mins = Number(value ?? 0);
                          const row = item?.payload as { sessions?: number; percent?: number } | undefined;
                          return [
                            `${mins} min · ${row?.sessions ?? 0} session(s) (${row?.percent ?? 0}%)`,
                            String(name ?? ''),
                          ];
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-full flex items-center justify-center text-xs text-stone-500">
                    No category minutes logged yet.
                  </div>
                )}
              </div>

              <div className="md:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3">
                {affinityData.map((item) => (
                  <div
                    key={item.categoryId}
                    className="border border-stone-200/80 bg-[#FAF7F2]/60 rounded-lg px-3.5 py-2.5 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className="w-3 h-3 rounded-sm shrink-0"
                        style={{ backgroundColor: item.color }}
                        aria-hidden="true"
                      />
                      <span className="text-xs font-medium text-stone-800 truncate">
                        {item.name}
                      </span>
                    </div>
                    <span className="text-xs font-mono tabular-nums text-stone-700 shrink-0">
                      {item.minutes}m · {item.percent}%
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
