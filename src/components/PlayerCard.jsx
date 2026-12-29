import React, { useState, useEffect } from 'react';
import { ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, Radar } from 'recharts';
import PlayerProfileModal from './PlayerProfileModal';
import {
  IconMapPin,
  IconBookmark,
  IconCheckBadge,
  IconPlay,
  IconX,
  IconMail,
  IconPhone,
  IconArrowUpRight,
  IconCopy,
  IconCheck,
} from './Icons';

const PlayerCard = ({
  player,
  onAddToCompare,
  isComparing,
  onToggleWatchlist,
  isWatchlisted,
  onNotify,
}) => {
  const {
    name,
    age,
    position,
    location,
    videoUrl,
    isVerified,
    club,
    overallScore,
    stats,
    careerStats,
    sport,
    contact,
  } = player;

  const [showContactModal, setShowContactModal] = useState(false);
  const [showVideoModal, setShowVideoModal] = useState(false);
  const [showFullDashboard, setShowFullDashboard] = useState(false);
  const [copiedField, setCopiedField] = useState(null);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (showVideoModal) setShowVideoModal(false);
        if (showContactModal) setShowContactModal(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showVideoModal, showContactModal]);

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

  const rating =
    overallScore ||
    (statEntries.length > 0
      ? Math.round(statEntries.reduce((sum, [, v]) => sum + (Number(v) || 0), 0) / statEntries.length)
      : 0);

  const getYoutubeId = (url) => {
    if (!url) return null;
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
    const match = url.match(regExp);
    return match && match[2].length === 11 ? match[2] : null;
  };

  const ytId = getYoutubeId(videoUrl);
  const thumbnailUrl = ytId ? `https://img.youtube.com/vi/${ytId}/hqdefault.jpg` : null;
  const embedUrl = ytId ? `https://www.youtube.com/embed/${ytId}?autoplay=1` : null;

  return (
    <>
      {showFullDashboard && (
        <PlayerProfileModal
          player={player}
          onClose={() => setShowFullDashboard(false)}
          onNotify={onNotify}
        />
      )}

      {showVideoModal && embedUrl && (
        <div
          className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4 animate-fade-in"
          onClick={() => setShowVideoModal(false)}
        >
          <div
            className="w-full max-w-4xl bg-white rounded-xl overflow-hidden shadow-2xl animate-modal-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center px-5 py-3.5 border-b border-[#E2E0D8]">
              <div>
                <h4 className="font-semibold text-sm text-[#14171A]">{name} — Clips</h4>
                <p className="text-xs text-[#7A8087]">
                  {sport} • {club}
                </p>
              </div>
              <button
                onClick={() => setShowVideoModal(false)}
                className="p-1.5 text-[#525860] hover:text-[#14171A] hover:bg-[#EEEDE7] rounded-lg cursor-pointer"
                aria-label="Close video"
              >
                <IconX size={18} />
              </button>
            </div>
            <div className="relative aspect-video bg-black w-full">
              <iframe
                title={`${name} highlight reel`}
                src={embedUrl}
                className="absolute inset-0 w-full h-full border-0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          </div>
        </div>
      )}

      <article className="bg-white border border-[#E2E0D8] rounded-xl overflow-hidden flex flex-col justify-between relative hover:border-[#C9C6BC] hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 h-full">
        {showContactModal && (
          <div className="absolute inset-0 bg-white z-20 p-5 flex flex-col justify-between animate-fade-in">
            <div>
              <div className="flex justify-between items-center pb-3 mb-4 border-b border-[#EEEDE7]">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#7A8087]">
                  Reach out
                </span>
                <button
                  onClick={() => setShowContactModal(false)}
                  className="p-1 text-[#525860] hover:text-[#14171A] rounded cursor-pointer"
                  aria-label="Close contact panel"
                >
                  <IconX size={16} />
                </button>
              </div>
              <h4 className="font-display text-2xl font-bold text-[#14171A] leading-tight">
                {name}
              </h4>
              <p className="text-xs text-[#525860] mt-1 mb-5">
                Message directly to ask about trials or extra match tape.
              </p>

              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2 p-3 bg-[#FAF9F6] border border-[#E2E0D8] rounded-lg">
                  <a
                    href={`mailto:${contact?.email || ''}?subject=Trial Inquiry — ${encodeURIComponent(name)}`}
                    className="flex items-center gap-2.5 min-w-0 flex-1 text-sm text-[#14171A] hover:text-[#0F5132]"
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

                <div className="flex items-center justify-between gap-2 p-3 bg-[#FAF9F6] border border-[#E2E0D8] rounded-lg">
                  <a
                    href={`tel:${contact?.phone || ''}`}
                    className="flex items-center gap-2.5 min-w-0 flex-1 text-sm text-[#14171A] hover:text-[#0F5132] tabular-nums"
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
            </div>

            <button
              onClick={() => setShowContactModal(false)}
              className="w-full py-2 text-xs font-medium text-[#525860] hover:text-[#14171A] border border-[#E2E0D8] rounded-lg cursor-pointer transition-colors"
            >
              Back
            </button>
          </div>
        )}

        <div className="p-5 pb-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3 min-w-0">
              <div className="w-11 h-11 rounded-lg bg-[#0F5132] text-white font-display font-bold text-xl flex items-center justify-center shrink-0 tabular-nums">
                {rating}
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <h3 className="font-display text-2xl font-bold text-[#14171A] leading-none truncate">
                    {name}
                  </h3>
                  {isVerified && (
                    <span title="Verified by club" className="text-[#0F5132] shrink-0">
                      <IconCheckBadge size={15} />
                    </span>
                  )}
                </div>
                <p className="text-xs text-[#525860] mt-1 truncate">
                  {position} • {age} yrs
                </p>
              </div>
            </div>

            <button
              onClick={() => onToggleWatchlist && onToggleWatchlist(player)}
              className={`p-2 rounded-lg border transition-all active:scale-90 cursor-pointer shrink-0 ${
                isWatchlisted
                  ? 'bg-[#FEF3E2] border-[#EAB676] text-[#B45309]'
                  : 'bg-white border-[#E2E0D8] text-[#7A8087] hover:text-[#14171A]'
              }`}
              title={isWatchlisted ? 'Remove from shortlist' : 'Save to shortlist'}
              aria-label={isWatchlisted ? 'Remove from shortlist' : 'Save to shortlist'}
            >
              <IconBookmark size={15} filled={isWatchlisted} />
            </button>
          </div>

          <div className="flex items-center gap-3 text-xs text-[#7A8087] mt-3">
            <span className="truncate font-medium text-[#525860]">{club || 'Unattached'}</span>
            <span className="text-[#D8D5CC]">|</span>
            <span className="inline-flex items-center gap-1 shrink-0">
              <IconMapPin size={12} /> {location}
            </span>
          </div>

          <div className="grid grid-cols-3 divide-x divide-[#EEEDE7] border border-[#E2E0D8] rounded-lg mt-4 bg-[#FAF9F6]">
            {[
              { label: careerStats?.label1 || 'Matches', value: careerStats?.val1 ?? 0 },
              { label: careerStats?.label2 || 'Goals', value: careerStats?.val2 ?? 0 },
              { label: careerStats?.label3 || 'Assists', value: careerStats?.val3 ?? 0 },
            ].map((s) => (
              <div key={s.label} className="py-2.5 text-center">
                <div className="font-display text-lg font-bold text-[#14171A] leading-none tabular-nums">
                  {s.value}
                </div>
                <div className="text-[11px] text-[#7A8087] mt-0.5">{s.label}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="px-4">
          <div className="w-full h-44 bg-[#FAF9F6] border border-[#EEEDE7] rounded-lg flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="68%" data={chartData}>
                <PolarGrid stroke="#DDDAD0" />
                <PolarAngleAxis
                  dataKey="subject"
                  tick={{ fill: '#525860', fontSize: 10, fontWeight: 500 }}
                />
                <Radar
                  name={name}
                  dataKey="value"
                  stroke="#0F5132"
                  strokeWidth={1.75}
                  fill="#0F5132"
                  fillOpacity={0.18}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="px-5 pt-3">
          {thumbnailUrl ? (
            <button
              onClick={() => setShowVideoModal(true)}
              className="w-full flex items-center gap-3 p-2 border border-[#E2E0D8] hover:border-[#0F5132] rounded-lg transition-colors text-left cursor-pointer group"
            >
              <div className="relative w-16 h-10 rounded overflow-hidden bg-black shrink-0">
                <img
                  src={thumbnailUrl}
                  alt={`${name} highlight`}
                  className="w-full h-full object-cover opacity-85 group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute inset-0 flex items-center justify-center text-white">
                  <IconPlay size={14} />
                </div>
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-xs font-semibold text-[#14171A] group-hover:text-[#0F5132] transition-colors">
                  Watch match clips
                </div>
                <div className="text-[11px] text-[#7A8087]">YouTube</div>
              </div>
              <IconArrowUpRight size={14} className="text-[#7A8087] group-hover:text-[#0F5132]" />
            </button>
          ) : (
            <div className="w-full py-2.5 px-3 border border-dashed border-[#E2E0D8] rounded-lg text-[11px] text-[#7A8087] text-center">
              No video link added
            </div>
          )}
        </div>

        <div className="p-5 pt-4 flex items-center gap-2">
          <button
            onClick={() => setShowFullDashboard(true)}
            className="flex-1 bg-[#0F5132] hover:bg-[#0B3D25] text-white text-xs font-semibold py-2.5 px-3 rounded-lg transition-all active:scale-[0.98] cursor-pointer"
          >
            Profile
          </button>
          <button
            onClick={() => onAddToCompare(player)}
            className={`py-2.5 px-3 text-xs font-medium rounded-lg border transition-all active:scale-[0.98] cursor-pointer ${
              isComparing
                ? 'bg-[#FEF3E2] text-[#B45309] border-[#EAB676]'
                : 'bg-white text-[#14171A] border-[#E2E0D8] hover:border-[#C9C6BC]'
            }`}
          >
            {isComparing ? 'Picked' : 'Compare'}
          </button>
          <button
            onClick={() => setShowContactModal(true)}
            className="py-2.5 px-3 text-xs font-medium bg-white text-[#14171A] border border-[#E2E0D8] hover:border-[#C9C6BC] rounded-lg transition-all active:scale-[0.98] cursor-pointer"
          >
            Contact
          </button>
        </div>
      </article>
    </>
  );
};

export default PlayerCard;

