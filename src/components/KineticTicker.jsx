import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { IconArrowRight, IconCalendar, IconMapPin, IconX } from './Icons';

const DEFAULT_UPDATES = [
  {
    tag: 'Football',
    title: 'East Zone U-17 Open Selection Trial',
    meta: 'Kolkata, WB • 18 Jan 2027',
    detail: 'Free entry open combine at Salt Lake Practice Ground B.',
    to: '/trials',
  },
  {
    tag: 'Cricket',
    title: 'District Pace & All-Rounder Camp',
    meta: 'Kanpur, UP • 24 Jan 2027',
    detail: 'Limited slots at Green Park Outer Nets — ₹250 kit fee.',
    to: '/trials',
  },
  {
    tag: 'Hockey',
    title: 'Haryana Turf Midfielders Assessment',
    meta: 'Sonipat, HR • 2 Feb 2027',
    detail: 'Walk-in with ID at District AstroTurf Complex.',
    to: '/trials',
  },
  {
    tag: 'Toolkit',
    title: 'New Scout Bench Rating Calculator',
    meta: 'Live Now • Zero setup',
    detail: 'Weighted sliders, fixed radar chart, and next-tier tracker.',
    to: '/tools',
  },
];

/**
 * Modern "What's brewing" trigger bar + graceful animated dialog box.
 * Replaces the old marquee ticker with an on-demand interactive modal.
 */
export default function KineticTicker({ items = DEFAULT_UPDATES }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return undefined;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  return (
    <>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-4 mb-2">
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="tr-tap w-full sm:w-auto inline-flex items-center justify-between sm:justify-start gap-3 bg-[#0B3D25] hover:bg-[#0F5132] text-white border border-[#0B3D25] border-b-[3px] border-b-[#F59E0B] rounded-xl px-4 py-2.5 shadow-sm cursor-pointer group"
          aria-haspopup="dialog"
          aria-expanded={open}
        >
          <span className="inline-flex items-center gap-2">
            <span className="relative flex h-2 w-2">
              <span className="tr-live-ping absolute inline-flex h-full w-full rounded-full bg-[#F59E0B] opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-[#F59E0B]" />
            </span>
            <span className="font-display text-lg font-bold uppercase tracking-wide leading-none">
              What&apos;s Brewing
            </span>
          </span>

          <span className="hidden sm:inline-block h-4 w-px bg-white/20" aria-hidden="true" />

          <span className="text-xs text-white/90 font-medium truncate">
            {items.length} regional updates &amp; open trials
          </span>

          <IconArrowRight
            size={15}
            className="text-[#F59E0B] shrink-0 transition-transform duration-200 group-hover:translate-x-0.5"
          />
        </button>
      </div>

      {open && (
        <div
          className="tr-dialog-backdrop fixed inset-0 z-50 bg-[#14171A]/55 backdrop-blur-[3px] flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={() => setOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="tr-brewing-title"
        >
          <div
            className="tr-dialog-panel w-full sm:max-w-xl bg-white border border-[#E2E0D8] sm:rounded-2xl rounded-t-2xl overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-[#0B3D25] border-b-[3px] border-[#F59E0B] px-6 py-4 flex items-center justify-between gap-4">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#F59E0B]">
                  Live Grassroots Pulse
                </p>
                <h2
                  id="tr-brewing-title"
                  className="font-display text-3xl font-bold text-white leading-none mt-0.5"
                >
                  What&apos;s brewing
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="tr-tap p-2 rounded-lg text-white/80 hover:text-white hover:bg-white/10 cursor-pointer"
                aria-label="Close updates dialog"
              >
                <IconX size={18} />
              </button>
            </div>

            <div className="p-5 sm:p-6 space-y-3 max-h-[65vh] overflow-y-auto">
              {items.map((item, idx) => (
                <Link
                  key={item.title}
                  to={item.to}
                  onClick={() => setOpen(false)}
                  style={{ '--item-delay': `${idx * 45}ms` }}
                  className="tr-dialog-item tr-card-lift block rounded-xl border border-[#E2E0D8] bg-[#FAF9F6] hover:bg-white hover:border-[#0F5132] p-4"
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="text-[11px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded bg-[#E8F3EC] text-[#0F5132]">
                      {item.tag}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#3F454D] tabular-nums">
                      {item.tag === 'Toolkit' ? (
                        <IconCalendar size={12} className="text-[#0F5132]" />
                      ) : (
                        <IconMapPin size={12} className="text-[#0F5132]" />
                      )}
                      {item.meta}
                    </span>
                  </div>
                  <div className="font-display text-2xl font-bold text-[#14171A] leading-tight">
                    {item.title}
                  </div>
                  <p className="text-xs text-[#3F454D] mt-1 leading-relaxed">{item.detail}</p>
                </Link>
              ))}
            </div>

            <div className="px-6 py-4 bg-[#F6F5F1] border-t border-[#E2E0D8] flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs text-[#3F454D]">
                Press <kbd className="px-1.5 py-0.5 rounded bg-white border border-[#C9C6BC] text-[10px] font-semibold">Esc</kbd> anytime to close
              </span>
              <Link
                to="/trials"
                onClick={() => setOpen(false)}
                className="tr-tap inline-flex items-center gap-1.5 bg-[#0F5132] hover:bg-[#0B3D25] text-white text-xs font-semibold px-4 py-2 rounded-lg"
              >
                Open Trials Board <IconArrowRight size={14} />
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

