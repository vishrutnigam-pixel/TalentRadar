import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useAuth } from '@clerk/react';
import {
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  Tooltip,
} from 'recharts';
import {
  IconSliders,
  IconCalendar,
  IconClipboard,
  IconActivity,
  IconCopy,
  IconCheck,
  IconPlus,
  IconX,
} from '../components/Icons';
import { apiRequest } from '../lib/api';

const SPORT_ATTRIBUTES = {
  Football: ['Pace', 'Shooting', 'Passing', 'Dribbling', 'Defense'],
  Cricket: ['Batting', 'Bowling', 'Fielding', 'Fitness', 'Stamina'],
  Hockey: ['Pace', 'Stickwork', 'Passing', 'Interception', 'Physical'],
  Badminton: ['Smash', 'Agility', 'Endurance', 'NetPlay', 'Reflexes'],
};

const WEIGHT_PROFILES = {
  Football: { Pace: 0.22, Shooting: 0.22, Passing: 0.2, Dribbling: 0.2, Defense: 0.16 },
  Cricket: { Batting: 0.28, Bowling: 0.26, Fielding: 0.18, Fitness: 0.14, Stamina: 0.14 },
  Hockey: { Pace: 0.22, Stickwork: 0.24, Passing: 0.22, Interception: 0.16, Physical: 0.16 },
  Badminton: { Smash: 0.22, Agility: 0.24, Endurance: 0.2, NetPlay: 0.18, Reflexes: 0.16 },
};

const TIERS = [
  {
    min: 86,
    label: 'State / National Watch',
    desc: 'Ready for state-association camps and national junior circuits.',
    badge: 'bg-[#E8F3EC] text-[#0B3D25] border-[#0F5132]/30',
  },
  {
    min: 78,
    label: 'Academy Ready',
    desc: 'Strong enough across core traits to trial for residential academies.',
    badge: 'bg-[#E8F3EC] text-[#0B3D25] border-[#0F5132]/25',
  },
  {
    min: 68,
    label: 'District Prospect',
    desc: 'Competitive in local leagues; usually 1–2 weaker areas hold the score back.',
    badge: 'bg-[#FEF3E2] text-[#92400E] border-[#B45309]/30',
  },
  {
    min: 0,
    label: 'Development Track',
    desc: 'Still building fundamentals. Re-rate after 8–10 weeks of match play.',
    badge: 'bg-[#EEEDE7] text-[#14171A] border-[#C9C6BC]',
  },
];

const DEFAULT_CHECKLIST = [
  { id: 'c1', text: 'Verify government ID / birth certificate for age cutoff', done: false },
  { id: 'c2', text: 'Confirm highlight clip is under 4 minutes', done: false },
  { id: 'c3', text: 'Log dominant foot / hand and exact position', done: false },
  { id: 'c4', text: 'Record coach phone number and academy name', done: false },
  { id: 'c5', text: 'Capture match-day fitness and sprint notes', done: false },
];

const CHECKLIST_STORAGE_KEY = 'talentradar_trial_checklist_v1';
const NOTES_STORAGE_KEY = 'talentradar_scout_notes_v1';

const TOOL_TABS = [
  { id: 'rating', label: 'Rating Calculator', icon: IconSliders },
  { id: 'eligibility', label: 'Age Cutoff', icon: IconCalendar },
  { id: 'conditioning', label: 'Fitness Zones', icon: IconActivity },
  { id: 'checklist', label: 'Trial Checklist', icon: IconClipboard },
];

export default function Tools() {
  const { isSignedIn, getToken } = useAuth();
  const [activeTool, setActiveTool] = useState('rating');

  const [sport, setSport] = useState('Football');
  const [scores, setScores] = useState([82, 78, 74, 80, 62]);
  const [copiedRating, setCopiedRating] = useState(false);

  const attrs = SPORT_ATTRIBUTES[sport];
  const weights = WEIGHT_PROFILES[sport];

  const weightedOvr = useMemo(() => {
    const total = attrs.reduce((sum, attr, idx) => sum + scores[idx] * weights[attr], 0);
    return Math.round(total);
  }, [attrs, scores, weights]);

  const radarData = useMemo(
    () => attrs.map((attr, idx) => ({ attribute: attr, value: scores[idx] })),
    [attrs, scores]
  );

  const tierInfo = useMemo(() => {
    const idx = TIERS.findIndex((t) => weightedOvr >= t.min);
    const current = TIERS[idx] || TIERS[TIERS.length - 1];
    const nextTier = idx > 0 ? TIERS[idx - 1] : null;
    const pointsToNext = nextTier ? nextTier.min - weightedOvr : 0;
    const span = nextTier ? nextTier.min - current.min : 100 - current.min;
    const progressPct = nextTier
      ? Math.max(0, Math.min(100, Math.round(((weightedOvr - current.min) / span) * 100)))
      : 100;

    return { current, nextTier, pointsToNext, progressPct };
  }, [weightedOvr]);

  const lowestTrait = useMemo(() => {
    let minIdx = 0;
    scores.forEach((v, i) => {
      if (v < scores[minIdx]) minIdx = i;
    });
    return { name: attrs[minIdx], value: scores[minIdx] };
  }, [attrs, scores]);

  const handleCopyRating = async () => {
    const lines = [
      `TalentRadar — ${sport} Scout Sheet`,
      `Overall: ${weightedOvr} (${tierInfo.current.label})`,
      ...attrs.map((attr, idx) => `${attr}: ${scores[idx]}`),
      `Priority focus: ${lowestTrait.name} (${lowestTrait.value})`,
    ];
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopiedRating(true);
      setTimeout(() => setCopiedRating(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  const [dob, setDob] = useState('2008-05-14');
  const [seasonYear, setSeasonYear] = useState(2027);

  const eligibility = useMemo(() => {
    if (!dob) return null;
    const birth = new Date(`${dob}T00:00:00`);
    if (Number.isNaN(birth.getTime())) return null;
    const cutoff = new Date(`${seasonYear}-01-01T00:00:00`);
    let age = cutoff.getFullYear() - birth.getFullYear();
    const m = cutoff.getMonth() - birth.getMonth();
    if (m < 0 || (m === 0 && cutoff.getDate() < birth.getDate())) age -= 1;

    const categories = [
      { name: 'Under-15', limit: 15 },
      { name: 'Under-17', limit: 17 },
      { name: 'Under-19', limit: 19 },
      { name: 'Under-21', limit: 21 },
      { name: 'Senior Open', limit: 99 },
    ];

    return {
      ageOnCutoff: age,
      cutoffLabel: `1 Jan ${seasonYear}`,
      categories: categories.map((cat) => ({
        ...cat,
        eligible: age >= 0 && age < cat.limit,
      })),
    };
  }, [dob, seasonYear]);

  const [heightCm, setHeightCm] = useState(176);
  const [weightKg, setWeightKg] = useState(68);
  const [athleteAge, setAthleteAge] = useState(18);
  const [restingHr, setRestingHr] = useState(58);

  const fitnessMetrics = useMemo(() => {
    const hM = Math.max(1.2, heightCm / 100);
    const bmi = weightKg / (hM * hM);
    let bmiLabel = 'Healthy range';
    if (bmi < 18.5) bmiLabel = 'Underweight';
    else if (bmi >= 25 && bmi < 30) bmiLabel = 'Above typical range';
    else if (bmi >= 30) bmiLabel = 'High BMI — check lean mass';

    const maxHr = Math.max(140, 220 - athleteAge);
    const reserve = Math.max(40, maxHr - restingHr);
    const zones = [
      { name: 'Zone 2 — Aerobic Base', low: Math.round(restingHr + reserve * 0.6), high: Math.round(restingHr + reserve * 0.7), pct: 65, desc: 'Easy recovery runs & base stamina' },
      { name: 'Zone 3 — Tempo', low: Math.round(restingHr + reserve * 0.7), high: Math.round(restingHr + reserve * 0.8), pct: 75, desc: 'Sustained match-speed work' },
      { name: 'Zone 4 — Threshold', low: Math.round(restingHr + reserve * 0.8), high: Math.round(restingHr + reserve * 0.9), pct: 85, desc: 'Hard intervals & repeat sprints' },
      { name: 'Zone 5 — Peak / Sprint', low: Math.round(restingHr + reserve * 0.9), high: maxHr, pct: 96, desc: 'Short bursts & top-end acceleration' },
    ];

    return { bmi: bmi.toFixed(1), bmiLabel, maxHr, zones };
  }, [heightCm, weightKg, athleteAge, restingHr]);

  const [checklist, setChecklist] = useState(() => {
    try {
      const saved = localStorage.getItem(CHECKLIST_STORAGE_KEY);
      return saved ? JSON.parse(saved) : DEFAULT_CHECKLIST;
    } catch {
      return DEFAULT_CHECKLIST;
    }
  });
  const [notes, setNotes] = useState(() => {
    try {
      return localStorage.getItem(NOTES_STORAGE_KEY) || '';
    } catch {
      return '';
    }
  });
  const [newTask, setNewTask] = useState('');
  const [syncLabel, setSyncLabel] = useState('Saved on this device');
  const hydratedFromDb = useRef(false);

  useEffect(() => {
    if (!isSignedIn) {
      hydratedFromDb.current = false;
      setSyncLabel('Saved on this device');
      return;
    }
    const loadWorkspace = async () => {
      try {
        const token = await getToken();
        const data = await apiRequest('/api/workspace', { token });
        if (Array.isArray(data?.checklist) && data.checklist.length > 0) {
          setChecklist(data.checklist);
        }
        if (typeof data?.notes === 'string') {
          setNotes(data.notes);
        }
        hydratedFromDb.current = true;
        setSyncLabel('Synced to your account');
      } catch {
        setSyncLabel('Saved on this device');
      }
    };
    loadWorkspace();
  }, [isSignedIn, getToken]);

  useEffect(() => {
    try {
      localStorage.setItem(CHECKLIST_STORAGE_KEY, JSON.stringify(checklist));
      localStorage.setItem(NOTES_STORAGE_KEY, notes);
    } catch {
      // ignore storage quota
    }
    if (!isSignedIn || !hydratedFromDb.current) return;

    const timer = setTimeout(async () => {
      try {
        setSyncLabel('Saving...');
        const token = await getToken();
        await apiRequest('/api/workspace', {
          method: 'PUT',
          body: { checklist, notes },
          token,
        });
        setSyncLabel('Synced to your account');
      } catch {
        setSyncLabel('Offline — saved locally');
      }
    }, 600);

    return () => clearTimeout(timer);
  }, [checklist, notes, isSignedIn, getToken]);

  const completedCount = checklist.filter((i) => i.done).length;

  const handleAddTask = (e) => {
    e.preventDefault();
    if (!newTask.trim()) return;
    setChecklist((prev) => [...prev, { id: `t-${Date.now()}`, text: newTask.trim(), done: false }]);
    setNewTask('');
  };

  const toggleTask = (id) => {
    setChecklist((prev) => prev.map((item) => (item.id === id ? { ...item, done: !item.done } : item)));
  };

  const removeTask = (id) => {
    setChecklist((prev) => prev.filter((item) => item.id !== id));
  };

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-4 mb-5 border-b-2 border-[#14171A]">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[#14171A] uppercase tracking-tight leading-none">
            Scout Bench Tools
          </h1>
          <p className="text-sm text-[#3F454D] mt-1">
            Rate a player, check their age group, and get ready for trial day.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {TOOL_TABS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setActiveTool(id)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs font-semibold uppercase tracking-wide border transition-colors cursor-pointer ${
                activeTool === id
                  ? 'bg-[#0B3D25] text-white border-[#0B3D25]'
                  : 'bg-white text-[#14171A] border-[#C9C6BC] hover:bg-[#EEEDE7]'
              }`}
            >
              <Icon size={14} />
              {label}
            </button>
          ))}
        </div>
      </header>

      {activeTool === 'rating' && (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          <div className="lg:col-span-6 bg-white border border-[#C9C6BC] rounded-lg p-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-3 pb-3 mb-4 border-b border-[#E2E0D8]">
                <h2 className="font-display text-2xl font-bold uppercase tracking-tight text-[#14171A]">
                  {sport} Rating Sheet
                </h2>
                <select
                  value={sport}
                  onChange={(e) => {
                    setSport(e.target.value);
                    setScores([80, 76, 74, 78, 70]);
                  }}
                  className="bg-[#F6F5F1] border border-[#C9C6BC] rounded-md px-3 py-1.5 text-sm font-semibold text-[#14171A] outline-none focus:border-[#0B3D25] cursor-pointer"
                >
                  {Object.keys(SPORT_ATTRIBUTES).map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-4">
                {attrs.map((attr, idx) => (
                  <div key={attr}>
                    <div className="flex items-baseline justify-between mb-1">
                      <span className="text-sm font-semibold text-[#14171A]">
                        {attr}{' '}
                        <span className="text-xs font-medium text-[#3F454D]">
                          ({Math.round(weights[attr] * 100)}% weight)
                        </span>
                      </span>
                      <span className="font-display text-2xl font-bold text-[#14171A] leading-none tabular-nums">
                        {scores[idx]}
                      </span>
                    </div>
                    <input
                      type="range"
                      min="20"
                      max="99"
                      value={scores[idx]}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        setScores((prev) => prev.map((item, i) => (i === idx ? val : item)));
                      }}
                      className="w-full accent-[#0B3D25] cursor-pointer"
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-5 pt-3 border-t border-[#E2E0D8] flex items-center justify-between text-xs text-[#3F454D]">
              <span>Lowest trait right now:</span>
              <span className="font-semibold text-[#14171A]">
                {lowestTrait.name} ({lowestTrait.value})
              </span>
            </div>
          </div>

          <div className="lg:col-span-6 bg-white border border-[#C9C6BC] rounded-lg overflow-hidden flex flex-col">
            <div className="bg-[#0B3D25] text-white px-5 py-4 border-b-4 border-[#B45309]">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="text-[11px] font-semibold uppercase tracking-widest text-white/80">
                    Overall Match Rating
                  </div>
                  <div className="font-display text-6xl font-extrabold leading-none mt-1 tabular-nums">
                    {weightedOvr}
                  </div>
                </div>
                <span
                  className={`text-xs font-bold uppercase tracking-wide px-3 py-1 rounded border ${tierInfo.current.badge}`}
                >
                  {tierInfo.current.label}
                </span>
              </div>

              <p className="text-xs text-white/90 mt-2.5 leading-relaxed">
                {tierInfo.current.desc}
              </p>

              <div className="mt-3 pt-3 border-t border-white/15">
                <div className="flex items-center justify-between text-xs font-medium text-white/90 mb-1.5">
                  {tierInfo.nextTier ? (
                    <>
                      <span>Next tier: {tierInfo.nextTier.label} ({tierInfo.nextTier.min}+)</span>
                      <span className="tabular-nums font-bold">{tierInfo.pointsToNext} pts away</span>
                    </>
                  ) : (
                    <>
                      <span>Top scouting band reached</span>
                      <span className="font-bold">86+</span>
                    </>
                  )}
                </div>
                <div className="h-2 bg-white/20 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#F59E0B] rounded-full transition-all duration-300"
                    style={{ width: `${tierInfo.progressPct}%` }}
                  />
                </div>
              </div>
            </div>

            <div className="p-4 flex-1 flex flex-col justify-between">
              <div className="h-60 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart
                    data={radarData}
                    outerRadius="66%"
                    margin={{ top: 18, right: 28, bottom: 18, left: 28 }}
                  >
                    <PolarGrid stroke="#C9C6BC" />
                    <PolarAngleAxis
                      dataKey="attribute"
                      tick={{ fill: '#14171A', fontSize: 12, fontWeight: 600 }}
                    />
                    <PolarRadiusAxis
                      domain={[0, 100]}
                      tick={false}
                      axisLine={false}
                    />
                    <Radar
                      name={sport}
                      dataKey="value"
                      stroke="#0B3D25"
                      fill="#0B3D25"
                      fillOpacity={0.22}
                      strokeWidth={2.5}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#FFFFFF',
                        borderColor: '#C9C6BC',
                        borderRadius: '6px',
                        fontSize: '12px',
                        color: '#14171A',
                        fontWeight: 600,
                      }}
                    />
                  </RadarChart>
                </ResponsiveContainer>
              </div>

              <button
                onClick={handleCopyRating}
                className="mt-2 w-full inline-flex items-center justify-center gap-2 bg-[#14171A] hover:bg-[#0B3D25] text-white text-sm font-semibold py-2.5 rounded-md transition-colors cursor-pointer"
              >
                {copiedRating ? (
                  <>
                    <IconCheck size={15} /> Copied Scout Summary
                  </>
                ) : (
                  <>
                    <IconCopy size={15} /> Copy Scout Summary
                  </>
                )}
              </button>
            </div>
          </div>
        </section>
      )}

      {activeTool === 'eligibility' && (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-5 bg-white border border-[#C9C6BC] rounded-lg p-5 space-y-4">
            <div>
              <h2 className="font-display text-2xl font-bold uppercase tracking-tight text-[#14171A]">
                Age Cutoff Checker
              </h2>
              <p className="text-xs text-[#3F454D] mt-1">
                Uses the standard 1 January season cutoff. Confirm against the tournament circular
                before trials.
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#14171A] mb-1">
                Date of Birth
              </label>
              <input
                type="date"
                value={dob}
                onChange={(e) => setDob(e.target.value)}
                className="w-full bg-[#F6F5F1] border border-[#C9C6BC] rounded-md px-3 py-2 text-sm font-medium text-[#14171A] outline-none focus:border-[#0B3D25]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#14171A] mb-1">
                Season Year
              </label>
              <select
                value={seasonYear}
                onChange={(e) => setSeasonYear(Number(e.target.value))}
                className="w-full bg-[#F6F5F1] border border-[#C9C6BC] rounded-md px-3 py-2 text-sm font-medium text-[#14171A] outline-none focus:border-[#0B3D25] cursor-pointer"
              >
                {[2026, 2027, 2028].map((y) => (
                  <option key={y} value={y}>
                    {y} Season (cutoff 1 Jan {y})
                  </option>
                ))}
              </select>
            </div>

            {eligibility && (
              <div className="pt-4 border-t border-[#E2E0D8]">
                <div className="text-xs font-medium text-[#3F454D]">Age on {eligibility.cutoffLabel}</div>
                <div className="font-display text-4xl font-bold text-[#0B3D25] tabular-nums mt-0.5">
                  {eligibility.ageOnCutoff} years
                </div>
              </div>
            )}
          </div>

          <div className="lg:col-span-7 bg-white border border-[#C9C6BC] rounded-lg p-5">
            <h3 className="font-display text-xl font-bold uppercase tracking-tight text-[#14171A] mb-3">
              Eligible Brackets
            </h3>
            {eligibility ? (
              <div className="divide-y divide-[#E2E0D8]">
                {eligibility.categories.map((cat) => (
                  <div key={cat.name} className="py-3 flex items-center justify-between gap-4">
                    <div>
                      <div className="font-semibold text-sm text-[#14171A]">{cat.name}</div>
                      <div className="text-xs text-[#3F454D]">
                        {cat.limit === 99
                          ? 'Open age bracket'
                          : `Must be under ${cat.limit} on ${eligibility.cutoffLabel}`}
                      </div>
                    </div>
                    <span
                      className={`text-xs font-bold uppercase tracking-wide px-3 py-1 rounded border ${
                        cat.eligible
                          ? 'bg-[#E8F3EC] text-[#0B3D25] border-[#0F5132]/30'
                          : 'bg-[#EEEDE7] text-[#525860] border-[#C9C6BC]'
                      }`}
                    >
                      {cat.eligible ? 'Eligible' : 'Over age'}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-[#3F454D]">Enter a valid date of birth to see brackets.</p>
            )}
          </div>
        </section>
      )}

      {activeTool === 'conditioning' && (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-5 bg-white border border-[#C9C6BC] rounded-lg p-5 space-y-4">
            <div>
              <h2 className="font-display text-2xl font-bold uppercase tracking-tight text-[#14171A]">
                Fitness & Heart-Rate Zones
              </h2>
              <p className="text-xs text-[#3F454D] mt-1">
                Estimates Karvonen training zones and BMI for session planning. Not medical advice.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#14171A] mb-1">Height (cm)</label>
                <input
                  type="number"
                  min="120"
                  max="220"
                  value={heightCm}
                  onChange={(e) => setHeightCm(Number(e.target.value) || 170)}
                  className="w-full bg-[#F6F5F1] border border-[#C9C6BC] rounded-md px-3 py-2 text-sm tabular-nums outline-none focus:border-[#0B3D25]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#14171A] mb-1">Weight (kg)</label>
                <input
                  type="number"
                  min="30"
                  max="140"
                  value={weightKg}
                  onChange={(e) => setWeightKg(Number(e.target.value) || 65)}
                  className="w-full bg-[#F6F5F1] border border-[#C9C6BC] rounded-md px-3 py-2 text-sm tabular-nums outline-none focus:border-[#0B3D25]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#14171A] mb-1">Age (yrs)</label>
                <input
                  type="number"
                  min="12"
                  max="45"
                  value={athleteAge}
                  onChange={(e) => setAthleteAge(Number(e.target.value) || 18)}
                  className="w-full bg-[#F6F5F1] border border-[#C9C6BC] rounded-md px-3 py-2 text-sm tabular-nums outline-none focus:border-[#0B3D25]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#14171A] mb-1">Resting HR</label>
                <input
                  type="number"
                  min="35"
                  max="110"
                  value={restingHr}
                  onChange={(e) => setRestingHr(Number(e.target.value) || 60)}
                  className="w-full bg-[#F6F5F1] border border-[#C9C6BC] rounded-md px-3 py-2 text-sm tabular-nums outline-none focus:border-[#0B3D25]"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-3 border-t border-[#E2E0D8]">
              <div className="bg-[#0B3D25] text-white rounded-md p-3.5">
                <div className="text-[11px] uppercase tracking-wider text-white/80">BMI</div>
                <div className="font-display text-3xl font-bold tabular-nums">{fitnessMetrics.bmi}</div>
                <div className="text-xs text-white/85 mt-0.5">{fitnessMetrics.bmiLabel}</div>
              </div>
              <div className="bg-[#14171A] text-white rounded-md p-3.5">
                <div className="text-[11px] uppercase tracking-wider text-white/80">Est. Max HR</div>
                <div className="font-display text-3xl font-bold tabular-nums">
                  {fitnessMetrics.maxHr} <span className="text-sm font-sans font-normal">bpm</span>
                </div>
                <div className="text-xs text-white/85 mt-0.5">220 − age formula</div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 bg-white border border-[#C9C6BC] rounded-lg p-5">
            <h3 className="font-display text-xl font-bold uppercase tracking-tight text-[#14171A] mb-4">
              Training Heart-Rate Zones
            </h3>
            <div className="space-y-4">
              {fitnessMetrics.zones.map((z) => (
                <div key={z.name}>
                  <div className="flex items-baseline justify-between gap-3 mb-1">
                    <span className="text-sm font-semibold text-[#14171A]">{z.name}</span>
                    <span className="text-sm font-bold text-[#0B3D25] tabular-nums">
                      {z.low} – {z.high} bpm
                    </span>
                  </div>
                  <div className="h-2.5 bg-[#E2E0D8] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#0B3D25] rounded-full transition-all duration-300"
                      style={{ width: `${z.pct}%` }}
                    />
                  </div>
                  <p className="text-xs text-[#3F454D] mt-1">{z.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {activeTool === 'checklist' && (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-7 bg-white border border-[#C9C6BC] rounded-lg p-5">
            <div className="flex items-center justify-between gap-3 pb-3 mb-4 border-b border-[#E2E0D8]">
              <div>
                <h2 className="font-display text-2xl font-bold uppercase tracking-tight text-[#14171A]">
                  Trial-Day Checklist
                </h2>
                <p className="text-xs font-medium text-[#3F454D]">{syncLabel}</p>
              </div>
              <span className="text-xs font-bold bg-[#E8F3EC] text-[#0B3D25] border border-[#0F5132]/30 px-2.5 py-1 rounded tabular-nums">
                {completedCount} / {checklist.length} done
              </span>
            </div>

            <form onSubmit={handleAddTask} className="flex gap-2 mb-4">
              <input
                type="text"
                value={newTask}
                onChange={(e) => setNewTask(e.target.value)}
                placeholder="Add a custom checklist item..."
                className="flex-1 bg-[#F6F5F1] border border-[#C9C6BC] rounded-md px-3.5 py-2 text-sm outline-none focus:border-[#0B3D25]"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 bg-[#0B3D25] hover:bg-[#14171A] text-white text-xs font-semibold uppercase tracking-wide px-4 py-2 rounded-md cursor-pointer transition-colors"
              >
                <IconPlus size={14} /> Add
              </button>
            </form>

            <ul className="divide-y divide-[#E2E0D8]">
              {checklist.map((item) => (
                <li key={item.id} className="py-3 flex items-center justify-between gap-3">
                  <label className="flex items-center gap-3 cursor-pointer select-none min-w-0">
                    <input
                      type="checkbox"
                      checked={item.done}
                      onChange={() => toggleTask(item.id)}
                      className="accent-[#0B3D25] w-4 h-4 rounded cursor-pointer shrink-0"
                    />
                    <span
                      className={`text-sm font-medium ${
                        item.done ? 'line-through text-[#6B7280]' : 'text-[#14171A]'
                      }`}
                    >
                      {item.text}
                    </span>
                  </label>
                  <button
                    onClick={() => removeTask(item.id)}
                    className="p-1 text-[#525860] hover:text-red-700 cursor-pointer shrink-0"
                    aria-label="Remove item"
                  >
                    <IconX size={14} />
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-5 bg-white border border-[#C9C6BC] rounded-lg p-5 flex flex-col">
            <h3 className="font-display text-2xl font-bold uppercase tracking-tight text-[#14171A]">
              Field Notes
            </h3>
            <p className="text-xs text-[#3F454D] mt-1 mb-3">
              Log jersey numbers, weak-foot observations, and coach callbacks.
            </p>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={10}
              placeholder="e.g. #11 left winger — strong first touch, pressed well in 2nd half..."
              className="flex-1 w-full bg-[#F6F5F1] border border-[#C9C6BC] rounded-md p-3.5 text-sm text-[#14171A] outline-none focus:border-[#0B3D25] resize-none leading-relaxed"
            />
            <div className="text-xs text-[#3F454D] mt-2 text-right tabular-nums">
              {notes.length} characters • {syncLabel}
            </div>
          </div>
        </section>
      )}
    </main>
  );
}


