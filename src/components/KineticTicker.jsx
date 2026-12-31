import React from 'react';

const DEFAULT_ITEMS = [
  'Football • U-17 Trials Open',
  'Kanpur • Cricket Pace Camp',
  'Sonipat • Turf Midfielders',
  'Hyderabad • Junior Singles',
  'Kolkata • East Zone Combine',
  'Live Neon DB Sync',
  'Free .ics Trial Reminders',
];

/**
 * Horizontal kinetic type strip in scoreboard Barlow Condensed.
 * Pure CSS transform animation; pauses automatically on hover/focus.
 */
export default function KineticTicker({ items = DEFAULT_ITEMS }) {
  const repeated = [...items, ...items];

  return (
    <section
      className="tr-kinetic-strip select-none"
      aria-label="Live grassroots scouting highlights"
    >
      <div className="tr-kinetic-track">
        {repeated.map((label, idx) => (
          <span
            key={`${label}-${idx}`}
            className="font-display text-lg sm:text-xl font-bold uppercase tracking-wider whitespace-nowrap inline-flex items-center gap-6"
            aria-hidden={idx >= items.length}
          >
            <span>{label}</span>
            <span className="w-1.5 h-1.5 rounded-full bg-[#F59E0B] inline-block" />
          </span>
        ))}
      </div>
    </section>
  );
}
