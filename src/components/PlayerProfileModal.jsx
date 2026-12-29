import React, { useEffect, useState } from 'react';
import { ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, Radar } from 'recharts';
import {
  IconX,
  IconMapPin,
  IconMail,
  IconPhone,
  IconPrinter,
  IconCheckBadge,
  IconCopy,
  IconCheck,
} from './Icons';

const PlayerProfileModal = ({ player, onClose, onNotify }) => {
  const [copiedField, setCopiedField] = useState(null);

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [onClose]);

  if (!player) return null;

  const {
    name,
    position,
    club,
    age,
    location,
    height,
    weight,
    preferredFoot,
    marketValue,
    overallScore,
    stats,
    scoutNotes,
    careerStats,
    contact,
    isVerified,
    sport,
  } = player;

  const handleCopy = async (value, field) => {
    if (!value) return;
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(field);
      onNotify?.(`Copied ${field}`);
      window.setTimeout(() => setCopiedField(null), 1600);
    } catch {
      onNotify?.('Could not copy');
    }
  };

  const statEntries = Object.entries(stats || {});
  const chartData = statEntries.map(([key, value]) => ({
    subject: key,
    value: Number(value) || 0,
    fullMark: 100,
  }));

  const computedOverall =
    overallScore ||
    (statEntries.length > 0
      ? Math.round(statEntries.reduce((acc, [, v]) => acc + (Number(v) || 0), 0) / statEntries.length)
      : 0);

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-center justify-center p-3 sm:p-6 overflow-y-auto animate-fade-in"
      onClick={onClose}
    >
      <div
        className="w-full max-w-5xl bg-white border border-[#E2E0D8] rounded-xl shadow-2xl overflow-hidden max-h-[92vh] flex flex-col animate-modal-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 px-6 py-5 border-b border-[#E2E0D8] bg-[#FAF9F6]">
          <div className="flex items-center gap-4 min-w-0">
            <div className="w-14 h-14 rounded-lg bg-[#0F5132] text-white font-display font-bold text-2xl flex items-center justify-center shrink-0 tabular-nums">
              {computedOverall}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="font-display text-3xl font-bold text-[#14171A] leading-none tracking-tight">
                  {name}
                </h2>
                {isVerified && (
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold bg-[#E8F3EC] text-[#0F5132] px-2 py-0.5 rounded">
                    <IconCheckBadge size={12} /> Verified
                  </span>
                )}
              </div>
              <p className="text-sm text-[#525860] mt-1.5 flex items-center gap-2 flex-wrap">
                <span className="font-medium text-[#14171A]">{sport}</span>
                <span className="text-[#C9C6BC]">•</span>
                <span>{position}</span>
                <span className="text-[#C9C6BC]">•</span>
                <span>{club || 'Unattached'}</span>
                <span className="text-[#C9C6BC]">•</span>
                <span className="inline-flex items-center gap-1">
                  <IconMapPin size={13} className="text-[#7A8087]" /> {location}
                </span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0 no-print">
            <button
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#14171A] bg-white border border-[#E2E0D8] hover:border-[#C9C6BC] rounded-lg transition-colors cursor-pointer"
            >
              <IconPrinter size={14} /> Print
            </button>
            <button
              onClick={onClose}
              className="p-2 text-[#525860] hover:text-[#14171A] hover:bg-[#EEEDE7] rounded-lg transition-colors cursor-pointer"
              aria-label="Close profile"
            >
              <IconX size={18} />
            </button>
          </div>
        </div>

        <div className="overflow-y-auto p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-4 space-y-5">
            <section>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#7A8087] mb-3">
                Basics
              </h3>
              <dl className="divide-y divide-[#EEEDE7] border border-[#E2E0D8] rounded-lg px-4 text-sm">
                <div className="flex justify-between py-2.5">
                  <dt className="text-[#525860]">Age</dt>
                  <dd className="font-medium text-[#14171A] tabular-nums">{age} yrs</dd>
                </div>
                <div className="flex justify-between py-2.5">
                  <dt className="text-[#525860]">Height</dt>
                  <dd className="font-medium text-[#14171A] tabular-nums">{height} cm</dd>
                </div>
                <div className="flex justify-between py-2.5">
                  <dt className="text-[#525860]">Weight</dt>
                  <dd className="font-medium text-[#14171A] tabular-nums">{weight} kg</dd>
                </div>
                <div className="flex justify-between py-2.5">
                  <dt className="text-[#525860]">Preferred side</dt>
                  <dd className="font-medium text-[#14171A]">{preferredFoot || 'Not listed'}</dd>
                </div>
                <div className="flex justify-between py-2.5">
                  <dt className="text-[#525860]">Est. value</dt>
                  <dd className="font-semibold text-[#0F5132] tabular-nums">
                    {marketValue || 'Open Tier'}
                  </dd>
                </div>
              </dl>
            </section>

            <section>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#7A8087] mb-3">
                Season Numbers
              </h3>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { label: careerStats?.label1 || 'Matches', val: careerStats?.val1 ?? 0 },
                  { label: careerStats?.label2 || 'Goals', val: careerStats?.val2 ?? 0 },
                  { label: careerStats?.label3 || 'Assists', val: careerStats?.val3 ?? 0 },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="border border-[#E2E0D8] rounded-lg p-3 text-center bg-[#FAF9F6]"
                  >
                    <div className="font-display text-2xl font-bold text-[#14171A] leading-none tabular-nums">
                      {item.val}
                    </div>
                    <div className="text-[11px] text-[#7A8087] mt-1">{item.label}</div>
                  </div>
                ))}
              </div>
            </section>

            <section className="no-print">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#7A8087] mb-3">
                Contact
              </h3>
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2 p-3 border border-[#E2E0D8] rounded-lg">
                  <a
                    href={`mailto:${contact?.email || ''}?subject=Trial Inquiry — ${encodeURIComponent(name)}`}
                    className="flex items-center gap-2.5 text-sm text-[#14171A] hover:text-[#0F5132] min-w-0 flex-1"
                  >
                    <IconMail size={15} className="text-[#0F5132] shrink-0" />
                    <span className="truncate">{contact?.email || 'Not listed'}</span>
                  </a>
                  {contact?.email && (
                    <button
                      onClick={() => handleCopy(contact.email, 'email')}
                      className="p-1 text-[#7A8087] hover:text-[#14171A] cursor-pointer"
                      aria-label="Copy email"
                    >
                      {copiedField === 'email' ? (
                        <IconCheck size={14} className="text-[#0F5132]" />
                      ) : (
                        <IconCopy size={14} />
                      )}
                    </button>
                  )}
                </div>

                <div className="flex items-center justify-between gap-2 p-3 border border-[#E2E0D8] rounded-lg">
                  <a
                    href={`tel:${contact?.phone || ''}`}
                    className="flex items-center gap-2.5 text-sm text-[#14171A] hover:text-[#0F5132] tabular-nums"
                  >
                    <IconPhone size={15} className="text-[#0F5132] shrink-0" />
                    <span>{contact?.phone || 'Not listed'}</span>
                  </a>
                  {contact?.phone && (
                    <button
                      onClick={() => handleCopy(contact.phone, 'phone')}
                      className="p-1 text-[#7A8087] hover:text-[#14171A] cursor-pointer"
                      aria-label="Copy phone"
                    >
                      {copiedField === 'phone' ? (
                        <IconCheck size={14} className="text-[#0F5132]" />
                      ) : (
                        <IconCopy size={14} />
                      )}
                    </button>
                  )}
                </div>
              </div>
            </section>
          </div>

          <div className="lg:col-span-8 space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <section className="border border-[#E2E0D8] rounded-lg p-4 bg-[#FAF9F6]">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#7A8087] mb-2">
                  Shape
                </h3>
                <div className="w-full h-56">
                  <ResponsiveContainer width="100%" height="100%">
                    <RadarChart cx="50%" cy="50%" outerRadius="72%" data={chartData}>
                      <PolarGrid stroke="#D8D5CC" />
                      <PolarAngleAxis
                        dataKey="subject"
                        tick={{ fill: '#525860', fontSize: 11, fontWeight: 500 }}
                      />
                      <Radar
                        name={name}
                        dataKey="value"
                        stroke="#0F5132"
                        strokeWidth={2}
                        fill="#0F5132"
                        fillOpacity={0.18}
                      />
                    </RadarChart>
                  </ResponsiveContainer>
                </div>
              </section>

              <section className="border border-[#E2E0D8] rounded-lg p-4 flex flex-col justify-between">
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-[#7A8087] mb-2">
                    Scout Note
                  </h3>
                  <p className="text-sm text-[#14171A] leading-relaxed">
                    {scoutNotes || 'No scout note added yet.'}
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-[#EEEDE7] flex items-center justify-between text-xs text-[#7A8087]">
                  <span>Status</span>
                  <span className={`font-semibold ${isVerified ? 'text-[#0F5132]' : 'text-[#B45309]'}`}>
                    {isVerified ? 'Club Verified' : 'Waiting for review'}
                  </span>
                </div>
              </section>
            </div>

            <section className="border border-[#E2E0D8] rounded-lg p-5">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#7A8087]">
                  Ratings Breakdown
                </h3>
                <span className="text-xs text-[#7A8087]">Out of 100</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4">
                {statEntries.map(([key, value], idx) => {
                  const num = Math.max(0, Math.min(100, Number(value) || 0));
                  return (
                    <div key={key}>
                      <div className="flex justify-between text-sm mb-1.5">
                        <span className="text-[#525860] font-medium">{key}</span>
                        <span className="font-semibold text-[#14171A] tabular-nums">{num}</span>
                      </div>
                      <div className="w-full h-2 bg-[#EEEDE7] rounded-full overflow-hidden">
                        <div
                          className="h-full bg-[#0F5132] rounded-full animate-bar-grow"
                          style={{
                            width: `${num}%`,
                            animationDelay: `${idx * 60}ms`,
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PlayerProfileModal;

