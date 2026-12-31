import React, { useState } from 'react';
import { SignInButton } from '@clerk/react';

const SPORTS = ['Football', 'Cricket', 'Hockey', 'Badminton'];

const SPORT_CONFIG = {
  Football: {
    label: 'Football',
    accentNote: 'Pitch profile — foot, position, weak foot & match level.',
    dominantLabel: 'Preferred Foot',
    dominantOptions: ['Right Foot', 'Left Foot', 'Both Feet'],
    positionLabel: 'Primary Position',
    positionOptions: [
      'Goalkeeper (GK)',
      'Centre Back (CB)',
      'Fullback / Wingback (LB/RB)',
      'Defensive Midfielder (CDM)',
      'Central Midfielder (CM)',
      'Attacking Midfielder (CAM)',
      'Winger (LW/RW)',
      'Forward / Striker (ST)',
    ],
    stats: ['Pace', 'Shooting', 'Passing', 'Dribbling', 'Defense'],
    career: ['Matches', 'Goals', 'Assists'],
    specificFields: [
      { key: 'secondaryPosition', label: 'Secondary Position', type: 'text', placeholder: 'e.g. Right Winger' },
      { key: 'weakFoot', label: 'Weak Foot Rating', type: 'select', options: ['1 / 5', '2 / 5', '3 / 5', '4 / 5', '5 / 5'] },
      { key: 'jerseyNumber', label: 'Jersey No.', type: 'number', placeholder: '9' },
      {
        key: 'competitionLevel',
        label: 'League / Competition Level',
        type: 'select',
        options: ['School / College', 'District League', 'State Youth League', 'Academy Elite'],
      },
    ],
  },
  Cricket: {
    label: 'Cricket',
    accentNote: 'Match profile — batting hand, bowling style, speed & format.',
    dominantLabel: 'Batting Hand',
    dominantOptions: ['Right Hand', 'Left Hand'],
    positionLabel: 'Primary Role',
    positionOptions: [
      'Opening Batter',
      'Top-Order Batter',
      'Middle-Order Batter',
      'Wicketkeeper-Batter',
      'Fast / Pace Bowler',
      'Medium-Pace Bowler',
      'Spin Bowler',
      'Batting All-Rounder',
      'Bowling All-Rounder',
    ],
    stats: ['Batting', 'Bowling', 'Fielding', 'Fitness', 'Stamina'],
    career: ['Matches', 'Runs', 'Wickets'],
    specificFields: [
      {
        key: 'bowlingStyle',
        label: 'Bowling Style',
        type: 'select',
        options: [
          'Right-arm Fast',
          'Right-arm Medium',
          'Left-arm Fast',
          'Left-arm Medium',
          'Off-Spin (Right-arm)',
          'Leg-Spin (Right-arm)',
          'Left-arm Orthodox',
          'Wrist Spin (Left-arm)',
          'Does not bowl',
        ],
      },
      { key: 'topSpeedOrSR', label: 'Top Speed (km/h) or Strike Rate', type: 'text', placeholder: 'e.g. 134 km/h or SR 128' },
      {
        key: 'bestFormat',
        label: 'Preferred Format',
        type: 'select',
        options: ['T20 / White-ball', 'One-Day (50 overs)', 'Multi-day / Red-ball', 'All formats'],
      },
      { key: 'highScoreOrFigures', label: 'Best Score / Bowling Figures', type: 'text', placeholder: 'e.g. 88* or 4/22' },
    ],
  },
  Hockey: {
    label: 'Hockey',
    accentNote: 'Turf profile — position, penalty-corner role & surface.',
    dominantLabel: 'Stick Grip / Side',
    dominantOptions: ['Right Hand (Standard)', 'Left-side Specialist', 'Both Channels'],
    positionLabel: 'Field Position',
    positionOptions: [
      'Goalkeeper',
      'Fullback / Defender',
      'Half / Midfielder',
      'Inside Forward',
      'Winger',
      'Centre Forward / Striker',
    ],
    stats: ['Pace', 'Stickwork', 'Passing', 'Interception', 'Physical'],
    career: ['Matches', 'Goals', 'Assists'],
    specificFields: [
      {
        key: 'pcSpecialist',
        label: 'Penalty Corner Role',
        type: 'select',
        options: ['Drag-Flicker', 'Injector', 'Stopper', 'First Rusher', 'Open-play only'],
      },
      {
        key: 'preferredSurface',
        label: 'Primary Surface',
        type: 'select',
        options: ['AstroTurf (Water-based)', 'AstroTurf (Sand-filled)', 'Grass / Ground', 'Both Turf & Grass'],
      },
      { key: 'preferredFlank', label: 'Preferred Channel', type: 'select', options: ['Left Channel', 'Centre', 'Right Channel', 'Flexible'] },
      { key: 'tournamentLevel', label: 'Highest Level Played', type: 'select', options: ['School / District', 'State Camp', 'Sub-Junior / Junior Nationals', 'Senior Club'] },
    ],
  },
  Badminton: {
    label: 'Badminton',
    accentNote: 'Court profile — discipline, play style, ranking & racket setup.',
    dominantLabel: 'Playing Hand',
    dominantOptions: ['Right Hand', 'Left Hand'],
    positionLabel: 'Primary Discipline',
    positionOptions: ['Singles', 'Doubles', 'Mixed Doubles', 'Singles & Doubles'],
    stats: ['Smash', 'Agility', 'Endurance', 'NetPlay', 'Reflexes'],
    career: ['Tournaments', 'Wins', 'Losses'],
    specificFields: [
      {
        key: 'playStyle',
        label: 'Court Play Style',
        type: 'select',
        options: ['Attacking / Heavy Smash', 'All-Court / Balanced', 'Rally / Counter-Punch', 'Fast Net Specialist'],
      },
      { key: 'stringTension', label: 'Preferred String Tension (lbs)', type: 'number', placeholder: '26' },
      { key: 'currentRanking', label: 'District / State Ranking (if any)', type: 'text', placeholder: 'e.g. UP State U-17 #14' },
      {
        key: 'circuitLevel',
        label: 'Circuit Level',
        type: 'select',
        options: ['Local / District', 'State Ranking', 'National Junior', 'BAI Approved Events'],
      },
    ],
  },
};

export default function SportPlayerForm({
  selectedSport,
  setSelectedSport,
  isSignedIn,
  submitting,
  onSubmitProfile,
}) {
  const config = SPORT_CONFIG[selectedSport] || SPORT_CONFIG.Football;

  const [common, setCommon] = useState({
    name: '',
    age: '',
    position: config.positionOptions[0],
    dominant: config.dominantOptions[0],
    height: '',
    weight: '',
    location: '',
    club: '',
    videoUrl: '',
    email: '',
    phone: '',
    lastMatchDate: '',
    ratedBy: '',
    notes: '',
    stat1: 75,
    stat2: 72,
    stat3: 70,
    stat4: 74,
    stat5: 68,
    cStat1: '',
    cStat2: '',
    cStat3: '',
  });

  const [sportDetails, setSportDetails] = useState({});

  const handleSportChange = (nextSport) => {
    const nextCfg = SPORT_CONFIG[nextSport];
    setSelectedSport(nextSport);
    setCommon((prev) => ({
      ...prev,
      position: nextCfg.positionOptions[0],
      dominant: nextCfg.dominantOptions[0],
    }));
    setSportDetails({});
  };

  const handleCommonChange = (e) => {
    const { name, value } = e.target;
    setCommon((prev) => ({ ...prev, [name]: value }));
  };

  const handleSpecificChange = (key, value) => {
    setSportDetails((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const statsObject = {
      [config.stats[0]]: parseInt(common.stat1, 10),
      [config.stats[1]]: parseInt(common.stat2, 10),
      [config.stats[2]]: parseInt(common.stat3, 10),
      [config.stats[3]]: parseInt(common.stat4, 10),
      [config.stats[4]]: parseInt(common.stat5, 10),
    };

    const careerLabels = {
      label1: config.career[0],
      val1: parseInt(common.cStat1, 10) || 0,
      label2: config.career[1],
      val2: parseInt(common.cStat2, 10) || 0,
      label3: config.career[2],
      val3: parseInt(common.cStat3, 10) || 0,
    };

    const ovr = Math.round(
      Object.values(statsObject).reduce((sum, v) => sum + v, 0) / Object.keys(statsObject).length
    );

    const specLines = config.specificFields
      .map((field) => {
        const val = sportDetails[field.key] || (field.type === 'select' ? field.options[0] : '');
        return val ? `${field.label}: ${val}` : null;
      })
      .filter(Boolean);

    const provenanceParts = [];
    if (common.ratedBy.trim()) provenanceParts.push(`Rated by: ${common.ratedBy.trim()}`);
    if (common.lastMatchDate) provenanceParts.push(`Last match: ${common.lastMatchDate}`);

    const combinedNotes = [
      common.notes.trim() || `Self-registered ${selectedSport} player profile.`,
      specLines.length > 0 ? `${selectedSport} Details — ${specLines.join(' | ')}` : '',
      provenanceParts.length > 0 ? provenanceParts.join(' · ') : '',
    ]
      .filter(Boolean)
      .join('\n');

    await onSubmitProfile({
      sport: selectedSport,
      name: common.name.trim(),
      age: parseInt(common.age, 10) || 18,
      position: common.position,
      preferredFoot: common.dominant,
      height: parseInt(common.height, 10) || 175,
      weight: parseInt(common.weight, 10) || 70,
      location: common.location.trim(),
      videoUrl: common.videoUrl.trim(),
      overallScore: ovr,
      club: common.club.trim() || 'Free Agent',
      marketValue: 'Open Tier',
      stats: statsObject,
      scoutNotes: combinedNotes,
      careerStats: careerLabels,
      contact: {
        email: common.email.trim(),
        phone: common.phone.trim(),
      },
    });
  };

  return (
    <div className="bg-white border-2 border-[#14171A] p-6 sm:p-8 shadow-[6px_6px_0px_#0B3D25]">
      <div className="border-b-2 border-[#14171A] pb-4 mb-6">
        <h1 className="font-display text-4xl font-extrabold uppercase text-[#14171A] leading-none">
          Add {selectedSport} Player
        </h1>
        <p className="text-xs font-medium text-[#1F2428] mt-1.5">{config.accentNote}</p>

        <div className="flex flex-wrap gap-5 mt-5 border-b border-[#C9C6BC]">
          {SPORTS.map((sport) => (
            <button
              key={sport}
              type="button"
              onClick={() => handleSportChange(sport)}
              className={`tr-tap pb-2 text-xs font-bold uppercase tracking-wide border-b-[3px] -mb-px cursor-pointer ${
                selectedSport === sport
                  ? 'border-[#0B3D25] text-[#0B3D25]'
                  : 'border-transparent text-[#2B3137] hover:text-[#14171A]'
              }`}
            >
              {sport}
            </button>
          ))}
        </div>
      </div>

      {!isSignedIn && (
        <div className="mb-6 p-4 bg-[#FEF3E2] border-l-4 border-[#B45309] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <p className="text-xs font-semibold text-[#92400E]">
            Sign in before submitting so this profile is tied to your account.
          </p>
          <SignInButton mode="modal">
            <button className="tr-tap px-3.5 py-1.5 bg-[#14171A] text-white text-xs font-bold uppercase cursor-pointer shrink-0">
              Sign In
            </button>
          </SignInButton>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-7">
        {/* Section 1: Identity */}
        <section className="space-y-4">
          <h2 className="text-xs font-bold uppercase tracking-wider text-[#0B3D25]">
            01 · Player Info
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wide text-[#1F2428] mb-1.5">
                Full Name
              </label>
              <input
                required
                type="text"
                name="name"
                value={common.name}
                onChange={handleCommonChange}
                className="w-full bg-[#FAF9F6] border border-[#C9C6BC] px-3.5 py-2.5 text-sm text-[#14171A] outline-none focus:border-[#0B3D25]"
                placeholder="e.g. Rohan Verma"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wide text-[#1F2428] mb-1.5">
                Age
              </label>
              <input
                required
                type="number"
                min="10"
                max="40"
                name="age"
                value={common.age}
                onChange={handleCommonChange}
                className="w-full bg-[#FAF9F6] border border-[#C9C6BC] px-3.5 py-2.5 text-sm text-[#14171A] outline-none focus:border-[#0B3D25] tabular-nums"
                placeholder="18"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wide text-[#1F2428] mb-1.5">
                Height (cm)
              </label>
              <input
                required
                type="number"
                name="height"
                value={common.height}
                onChange={handleCommonChange}
                className="w-full bg-[#FAF9F6] border border-[#C9C6BC] px-3.5 py-2.5 text-sm text-[#14171A] outline-none focus:border-[#0B3D25] tabular-nums"
                placeholder="178"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wide text-[#1F2428] mb-1.5">
                Weight (kg)
              </label>
              <input
                required
                type="number"
                name="weight"
                value={common.weight}
                onChange={handleCommonChange}
                className="w-full bg-[#FAF9F6] border border-[#C9C6BC] px-3.5 py-2.5 text-sm text-[#14171A] outline-none focus:border-[#0B3D25] tabular-nums"
                placeholder="70"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wide text-[#1F2428] mb-1.5">
                City / State
              </label>
              <input
                required
                type="text"
                name="location"
                value={common.location}
                onChange={handleCommonChange}
                className="w-full bg-[#FAF9F6] border border-[#C9C6BC] px-3.5 py-2.5 text-sm text-[#14171A] outline-none focus:border-[#0B3D25]"
                placeholder="Kanpur, UP"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wide text-[#1F2428] mb-1.5">
                Current Club / Academy
              </label>
              <input
                type="text"
                name="club"
                value={common.club}
                onChange={handleCommonChange}
                className="w-full bg-[#FAF9F6] border border-[#C9C6BC] px-3.5 py-2.5 text-sm text-[#14171A] outline-none focus:border-[#0B3D25]"
                placeholder="Free Agent"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wide text-[#1F2428] mb-1.5">
                Match / Highlight Video URL
              </label>
              <input
                type="url"
                name="videoUrl"
                value={common.videoUrl}
                onChange={handleCommonChange}
                className="w-full bg-[#FAF9F6] border border-[#C9C6BC] px-3.5 py-2.5 text-sm text-[#14171A] outline-none focus:border-[#0B3D25]"
                placeholder="https://youtube.com/watch?v=..."
              />
            </div>
          </div>
        </section>

        {/* Section 2: Sport-Specific Info Block */}
        <section className="p-4 sm:p-5 bg-[#F6F5F1] border-2 border-[#0B3D25] space-y-4">
          <div className="flex items-center justify-between border-b border-[#C9C6BC] pb-2">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#0B3D25]">
              02 · {selectedSport} Specifics
            </h2>
            <span className="text-[11px] font-bold uppercase text-[#B45309]">Custom Block</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wide text-[#1F2428] mb-1.5">
                {config.positionLabel}
              </label>
              <select
                name="position"
                value={common.position}
                onChange={handleCommonChange}
                className="w-full bg-white border border-[#C9C6BC] px-3 py-2.5 text-sm text-[#14171A] outline-none focus:border-[#0B3D25]"
              >
                {config.positionOptions.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wide text-[#1F2428] mb-1.5">
                {config.dominantLabel}
              </label>
              <select
                name="dominant"
                value={common.dominant}
                onChange={handleCommonChange}
                className="w-full bg-white border border-[#C9C6BC] px-3 py-2.5 text-sm text-[#14171A] outline-none focus:border-[#0B3D25]"
              >
                {config.dominantOptions.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {config.specificFields.map((field) => (
              <div key={field.key}>
                <label className="block text-xs font-bold uppercase tracking-wide text-[#1F2428] mb-1.5">
                  {field.label}
                </label>
                {field.type === 'select' ? (
                  <select
                    value={sportDetails[field.key] || field.options[0]}
                    onChange={(e) => handleSpecificChange(field.key, e.target.value)}
                    className="w-full bg-white border border-[#C9C6BC] px-3 py-2.5 text-sm text-[#14171A] outline-none focus:border-[#0B3D25]"
                  >
                    {field.options.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    type={field.type}
                    value={sportDetails[field.key] || ''}
                    onChange={(e) => handleSpecificChange(field.key, e.target.value)}
                    placeholder={field.placeholder}
                    className="w-full bg-white border border-[#C9C6BC] px-3.5 py-2.5 text-sm text-[#14171A] outline-none focus:border-[#0B3D25] tabular-nums"
                  />
                )}
              </div>
            ))}
          </div>
        </section>

        {/* Section 3: Season Numbers */}
        <section className="pt-2 border-t border-[#E2E0D8] space-y-3">
          <h2 className="text-xs font-bold uppercase tracking-wider text-[#0B3D25]">
            03 · {selectedSport} Season Numbers
          </h2>
          <div className="grid grid-cols-3 gap-4">
            {config.career.map((label, idx) => (
              <div key={label}>
                <label className="block text-xs font-bold text-[#1F2428] mb-1.5">{label}</label>
                <input
                  type="number"
                  min="0"
                  name={`cStat${idx + 1}`}
                  value={common[`cStat${idx + 1}`]}
                  onChange={handleCommonChange}
                  className="w-full bg-[#FAF9F6] border border-[#C9C6BC] px-3 py-2 text-sm text-[#14171A] outline-none focus:border-[#0B3D25] tabular-nums"
                  placeholder="0"
                />
              </div>
            ))}
          </div>
        </section>

        {/* Section 4: Ratings */}
        <section className="pt-2 border-t border-[#E2E0D8] space-y-3">
          <h2 className="text-xs font-bold uppercase tracking-wider text-[#0B3D25]">
            04 · Ratings (20 – 99)
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4">
            {config.stats.map((label, idx) => {
              const key = `stat${idx + 1}`;
              return (
                <div key={label}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="font-bold text-[#14171A]">{label}</span>
                    <span className="font-bold text-[#0B3D25] tabular-nums">{common[key]}</span>
                  </div>
                  <input
                    type="range"
                    min="20"
                    max="99"
                    name={key}
                    value={common[key]}
                    onChange={handleCommonChange}
                    className="w-full accent-[#0B3D25] cursor-pointer"
                  />
                </div>
              );
            })}
          </div>
        </section>

        {/* Section 5: Verification / Source + Contact */}
        <section className="pt-2 border-t border-[#E2E0D8] space-y-4">
          <h2 className="text-xs font-bold uppercase tracking-wider text-[#0B3D25]">
            05 · Match Record Source & Contact
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wide text-[#1F2428] mb-1.5">
                Rated By (Coach / Self)
              </label>
              <input
                type="text"
                name="ratedBy"
                value={common.ratedBy}
                onChange={handleCommonChange}
                className="w-full bg-[#FAF9F6] border border-[#C9C6BC] px-3.5 py-2.5 text-sm text-[#14171A] outline-none focus:border-[#0B3D25]"
                placeholder="e.g. Coach A. Sharma"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wide text-[#1F2428] mb-1.5">
                Last Match Date
              </label>
              <input
                type="date"
                name="lastMatchDate"
                value={common.lastMatchDate}
                onChange={handleCommonChange}
                className="w-full bg-[#FAF9F6] border border-[#C9C6BC] px-3.5 py-2.5 text-sm text-[#14171A] outline-none focus:border-[#0B3D25] tabular-nums"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wide text-[#1F2428] mb-1.5">
                Contact Email
              </label>
              <input
                required
                type="email"
                name="email"
                value={common.email}
                onChange={handleCommonChange}
                className="w-full bg-[#FAF9F6] border border-[#C9C6BC] px-3.5 py-2.5 text-sm text-[#14171A] outline-none focus:border-[#0B3D25]"
                placeholder="athlete@example.com"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wide text-[#1F2428] mb-1.5">
                Phone Number
              </label>
              <input
                required
                type="tel"
                name="phone"
                value={common.phone}
                onChange={handleCommonChange}
                className="w-full bg-[#FAF9F6] border border-[#C9C6BC] px-3.5 py-2.5 text-sm text-[#14171A] outline-none focus:border-[#0B3D25] tabular-nums"
                placeholder="+91 98765 43210"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wide text-[#1F2428] mb-1.5">
              Coach / Scout Notes
            </label>
            <textarea
              rows={3}
              name="notes"
              value={common.notes}
              onChange={handleCommonChange}
              className="w-full bg-[#FAF9F6] border border-[#C9C6BC] px-3.5 py-2.5 text-sm text-[#14171A] outline-none focus:border-[#0B3D25] resize-y"
              placeholder={`Strengths, recent ${selectedSport} match performance, or trial notes...`}
            />
          </div>
        </section>

        <button
          type="submit"
          disabled={submitting}
          className="tr-tap w-full bg-[#0B3D25] hover:bg-[#14171A] disabled:opacity-60 text-white font-bold uppercase tracking-wide py-3 text-xs cursor-pointer"
        >
          {submitting ? 'Saving...' : `Save ${selectedSport} Player to Board`}
        </button>
      </form>
    </div>
  );
}
