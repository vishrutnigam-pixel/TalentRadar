import React, { useState, useEffect, useMemo } from 'react';
import { useAuth, SignInButton } from '@clerk/react';
import {
  IconMapPin,
  IconCalendar,
  IconBookmark,
  IconDownload,
  IconPlus,
  IconX,
} from '../components/Icons';
import { apiRequest } from '../lib/api';

const downloadIcs = (trial) => {
  const dt = trial.date.replace(/-/g, '');
  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//TalentRadar//Trials//EN',
    'BEGIN:VEVENT',
    `UID:${trial.id}@talentradar.local`,
    `DTSTART;VALUE=DATE:${dt}`,
    `SUMMARY:${trial.title} (${trial.sport})`,
    `LOCATION:${trial.venue}, ${trial.city}`,
    `DESCRIPTION:${trial.organizer} — ${trial.ageGroup} — ${trial.fee}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${trial.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.ics`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};

export default function Trials() {
  const { isSignedIn, getToken } = useAuth();
  const [trials, setTrials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [savedIds, setSavedIds] = useState([]);
  const [sportFilter, setSportFilter] = useState('All');
  const [onlySaved, setOnlySaved] = useState(false);
  const [showPostForm, setShowPostForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState('');

  const [form, setForm] = useState({
    sport: 'Football',
    title: '',
    organizer: '',
    city: '',
    venue: '',
    date: '2027-03-05',
    ageGroup: 'Under-19',
    fee: 'Free entry',
  });

  useEffect(() => {
    const loadTrials = async () => {
      try {
        const data = await apiRequest('/api/trials');
        setTrials(Array.isArray(data) ? data : []);
      } catch (err) {
        setNotice(err.message || 'Could not load trials from database.');
      } finally {
        setLoading(false);
      }
    };
    loadTrials();
  }, []);

  useEffect(() => {
    if (!isSignedIn) {
      setSavedIds([]);
      return;
    }
    const loadSaved = async () => {
      try {
        const token = await getToken();
        const ids = await apiRequest('/api/saved-trials', { token });
        setSavedIds(Array.isArray(ids) ? ids : []);
      } catch {
        // ignore
      }
    };
    loadSaved();
  }, [isSignedIn, getToken]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') setShowPostForm(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const filtered = useMemo(() => {
    return trials.filter((t) => {
      const matchesSport = sportFilter === 'All' || t.sport === sportFilter;
      const matchesSaved = !onlySaved || savedIds.includes(t.id);
      return matchesSport && matchesSaved;
    });
  }, [trials, sportFilter, onlySaved, savedIds]);

  const toggleSave = async (id) => {
    if (!isSignedIn) {
      setNotice('Sign in to bookmark trials to your account.');
      setTimeout(() => setNotice(''), 2500);
      return;
    }
    try {
      const token = await getToken();
      const res = await apiRequest(`/api/saved-trials/${id}`, { method: 'POST', token });
      setSavedIds((prev) =>
        res.saved ? Array.from(new Set([...prev, id])) : prev.filter((x) => x !== id)
      );
    } catch (err) {
      setNotice(err.message || 'Could not update bookmark.');
    }
  };

  const handleAddTrial = async (e) => {
    e.preventDefault();
    setSaving(true);
    setNotice('');
    try {
      const token = await getToken();
      const created = await apiRequest('/api/trials', {
        method: 'POST',
        body: form,
        token,
      });
      setTrials((prev) => [...prev, created].sort((a, b) => a.date.localeCompare(b.date)));
      setShowPostForm(false);
      setForm({
        sport: 'Football',
        title: '',
        organizer: '',
        city: '',
        venue: '',
        date: '2027-03-05',
        ageGroup: 'Under-19',
        fee: 'Free entry',
      });
    } catch (err) {
      setNotice(err.message || 'Failed to save trial.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
      <header className="pb-6 mb-8 border-b border-[#E2E0D8] flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#0F5132] mb-2">
            Trials & Combines Board
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-bold text-[#14171A] leading-none">
            Upcoming selection trials
          </h1>
          <p className="text-sm text-[#525860] mt-2 max-w-2xl">
            Synced live with Neon PostgreSQL. Sign in to bookmark dates or post a new trial.
          </p>
        </div>

        {isSignedIn ? (
          <button
            onClick={() => setShowPostForm(true)}
            className="inline-flex items-center gap-2 bg-[#0F5132] hover:bg-[#0B3D25] text-white text-sm font-semibold px-4 py-2.5 rounded-lg transition-colors cursor-pointer shrink-0"
          >
            <IconPlus size={15} /> Post a Trial
          </button>
        ) : (
          <SignInButton mode="modal">
            <button className="inline-flex items-center gap-2 bg-[#14171A] hover:bg-[#2A2E33] text-white text-sm font-semibold px-4 py-2.5 rounded-lg transition-colors cursor-pointer shrink-0">
              Sign in to Post a Trial
            </button>
          </SignInButton>
        )}
      </header>

      {notice && (
        <div className="mb-5 text-xs font-medium text-[#B45309] bg-[#FEF3E2] border border-[#B45309]/25 rounded-lg px-4 py-2.5">
          {notice}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div className="flex flex-wrap gap-2">
          {['All', 'Football', 'Cricket', 'Hockey', 'Badminton'].map((s) => (
            <button
              key={s}
              onClick={() => setSportFilter(s)}
              className={`px-3.5 py-1.5 rounded-lg text-sm font-medium border transition-colors cursor-pointer ${
                sportFilter === s
                  ? 'bg-[#14171A] text-white border-[#14171A]'
                  : 'bg-white text-[#525860] border-[#E2E0D8] hover:border-[#C9C6BC] hover:text-[#14171A]'
              }`}
            >
              {s}
            </button>
          ))}
        </div>

        <button
          onClick={() => setOnlySaved((v) => !v)}
          className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
            onlySaved
              ? 'bg-[#FEF3E2] border-[#B45309]/40 text-[#B45309]'
              : 'bg-white border-[#E2E0D8] text-[#525860] hover:text-[#14171A]'
          }`}
        >
          <IconBookmark size={13} filled={onlySaved} className={onlySaved ? 'text-[#B45309]' : ''} />
          Saved ({savedIds.length})
        </button>
      </div>

      {loading ? (
        <div className="py-16 text-center text-sm text-[#7A8087]">Loading trials from Neon...</div>
      ) : filtered.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((trial) => {
            const isSaved = savedIds.includes(trial.id);
            const displayDate = new Date(`${trial.date}T00:00:00`).toLocaleDateString('en-IN', {
              day: 'numeric',
              month: 'short',
              year: 'numeric',
            });

            return (
              <article
                key={trial.id}
                className="bg-white border border-[#E2E0D8] rounded-xl p-5 flex flex-col justify-between hover:border-[#C9C6BC] transition-all hover:-translate-y-0.5"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="text-[11px] font-semibold uppercase tracking-wider px-2.5 py-0.5 rounded bg-[#E8F3EC] text-[#0F5132]">
                      {trial.sport}
                    </span>
                    <button
                      onClick={() => toggleSave(trial.id)}
                      className="p-1.5 rounded-md text-[#7A8087] hover:text-[#B45309] hover:bg-[#FEF3E2] transition-colors cursor-pointer"
                      aria-label={isSaved ? 'Remove bookmark' : 'Save trial'}
                    >
                      <IconBookmark size={15} filled={isSaved} className={isSaved ? 'text-[#B45309]' : ''} />
                    </button>
                  </div>

                  <h2 className="font-display text-2xl font-bold text-[#14171A] leading-tight">
                    {trial.title}
                  </h2>
                  <p className="text-xs text-[#7A8087] mt-1">{trial.organizer}</p>

                  <div className="mt-4 space-y-2 text-xs text-[#525860]">
                    <div className="flex items-center gap-2">
                      <IconCalendar size={13} className="text-[#0F5132] shrink-0" />
                      <span className="font-medium text-[#14171A] tabular-nums">{displayDate}</span>
                      <span>• {trial.ageGroup}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <IconMapPin size={13} className="text-[#0F5132] shrink-0" />
                      <span>
                        {trial.venue}, {trial.city}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-5 pt-4 border-t border-[#EEEDE7] flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-[#525860]">{trial.fee}</span>
                  <button
                    onClick={() => downloadIcs(trial)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F5132] hover:underline cursor-pointer"
                  >
                    <IconDownload size={13} /> Add to Calendar
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="bg-white border border-dashed border-[#E2E0D8] rounded-xl py-16 text-center text-sm text-[#7A8087]">
          No trials match the current filter.
        </div>
      )}

      {showPostForm && (
        <div
          className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4"
          onClick={() => setShowPostForm(false)}
        >
          <div
            className="w-full max-w-lg bg-white border border-[#E2E0D8] rounded-xl p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-4 mb-5 border-b border-[#EEEDE7]">
              <h2 className="font-display text-2xl font-bold text-[#14171A]">Post a Local Trial</h2>
              <button
                onClick={() => setShowPostForm(false)}
                className="p-1.5 text-[#525860] hover:bg-[#EEEDE7] rounded-lg cursor-pointer"
                aria-label="Close modal"
              >
                <IconX size={18} />
              </button>
            </div>

            <form onSubmit={handleAddTrial} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#525860] mb-1">Sport</label>
                  <select
                    value={form.sport}
                    onChange={(e) => setForm((f) => ({ ...f, sport: e.target.value }))}
                    className="w-full bg-[#FAF9F6] border border-[#E2E0D8] rounded-lg px-3 py-2 text-sm outline-none focus:border-[#0F5132]"
                  >
                    <option>Football</option>
                    <option>Cricket</option>
                    <option>Hockey</option>
                    <option>Badminton</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#525860] mb-1">Age Group</label>
                  <select
                    value={form.ageGroup}
                    onChange={(e) => setForm((f) => ({ ...f, ageGroup: e.target.value }))}
                    className="w-full bg-[#FAF9F6] border border-[#E2E0D8] rounded-lg px-3 py-2 text-sm outline-none focus:border-[#0F5132]"
                  >
                    <option>Under-15</option>
                    <option>Under-17</option>
                    <option>Under-19</option>
                    <option>Under-21</option>
                    <option>Senior Open</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#525860] mb-1">Trial Title</label>
                <input
                  required
                  type="text"
                  value={form.title}
                  onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                  placeholder="e.g. Kanpur U-19 Fast Bowling Trial"
                  className="w-full bg-[#FAF9F6] border border-[#E2E0D8] rounded-lg px-3 py-2 text-sm outline-none focus:border-[#0F5132]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#525860] mb-1">City, State</label>
                  <input
                    required
                    type="text"
                    value={form.city}
                    onChange={(e) => setForm((f) => ({ ...f, city: e.target.value }))}
                    placeholder="Kanpur, UP"
                    className="w-full bg-[#FAF9F6] border border-[#E2E0D8] rounded-lg px-3 py-2 text-sm outline-none focus:border-[#0F5132]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#525860] mb-1">Date</label>
                  <input
                    required
                    type="date"
                    value={form.date}
                    onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))}
                    className="w-full bg-[#FAF9F6] border border-[#E2E0D8] rounded-lg px-3 py-2 text-sm outline-none focus:border-[#0F5132]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#525860] mb-1">Ground / Venue</label>
                  <input
                    type="text"
                    value={form.venue}
                    onChange={(e) => setForm((f) => ({ ...f, venue: e.target.value }))}
                    placeholder="Main Ground"
                    className="w-full bg-[#FAF9F6] border border-[#E2E0D8] rounded-lg px-3 py-2 text-sm outline-none focus:border-[#0F5132]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#525860] mb-1">Entry Fee</label>
                  <input
                    type="text"
                    value={form.fee}
                    onChange={(e) => setForm((f) => ({ ...f, fee: e.target.value }))}
                    placeholder="Free entry"
                    className="w-full bg-[#FAF9F6] border border-[#E2E0D8] rounded-lg px-3 py-2 text-sm outline-none focus:border-[#0F5132]"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={saving}
                className="w-full bg-[#0F5132] hover:bg-[#0B3D25] disabled:opacity-60 text-white font-semibold py-2.5 rounded-lg text-sm cursor-pointer transition-colors"
              >
                {saving ? 'Saving to Neon...' : 'Save Trial to Board'}
              </button>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}
