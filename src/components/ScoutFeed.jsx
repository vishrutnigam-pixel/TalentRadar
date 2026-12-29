import React, { useState, useMemo, useEffect } from 'react';
import PlayerCard from './PlayerCard';
import {
  IconSearch,
  IconBookmark,
  IconX,
  IconArrowLeft,
  IconScale,
  IconPrinter,
} from './Icons';

const SPORTS = ['Football', 'Cricket', 'Hockey', 'Badminton'];
const WATCHLIST_KEY = 'talentradar_shortlist_v1';
const COMPARE_KEY = 'talentradar_compare_v1';

const ScoutFeed = ({ talentData = [], onBackToGate, selectedSport, setSelectedSport, onNotify }) => {
  const [activeTab, setActiveTab] = useState('directory');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('rating');

  const [compareIds, setCompareIds] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(COMPARE_KEY) || '[]');
    } catch {
      return [];
    }
  });

  const [watchlistIds, setWatchlistIds] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(WATCHLIST_KEY) || '[]');
    } catch {
      return [];
    }
  });

  const [showWatchlistDrawer, setShowWatchlistDrawer] = useState(false);

  const [maxAge, setMaxAge] = useState(35);
  const [onlyVerified, setOnlyVerified] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState('All');

  const [quickQuery, setQuickQuery] = useState('');

  const safeData = Array.isArray(talentData) ? talentData : [];

  useEffect(() => {
    localStorage.setItem(WATCHLIST_KEY, JSON.stringify(watchlistIds));
  }, [watchlistIds]);

  useEffect(() => {
    localStorage.setItem(COMPARE_KEY, JSON.stringify(compareIds));
  }, [compareIds]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && showWatchlistDrawer) setShowWatchlistDrawer(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showWatchlistDrawer]);

  const watchlist = useMemo(
    () => safeData.filter((p) => watchlistIds.includes(p.id)),
    [safeData, watchlistIds]
  );

  const compareList = useMemo(
    () => compareIds.map((id) => safeData.find((p) => p.id === id)).filter(Boolean),
    [safeData, compareIds]
  );

  const uniqueLocations = useMemo(() => {
    const locations = safeData.map((p) => p?.location).filter(Boolean);
    return ['All', ...Array.from(new Set(locations))];
  }, [safeData]);

  const handleQuickFilterSubmit = (e) => {
    e.preventDefault();
    if (!quickQuery.trim()) return;

    const queryLower = quickQuery.toLowerCase();
    let matchedAnything = false;

    const matchedSport = SPORTS.find(
      (s) =>
        queryLower.includes(s.toLowerCase()) ||
        (s === 'Football' && queryLower.includes('soccer'))
    );
    if (matchedSport) {
      setSelectedSport(matchedSport);
      matchedAnything = true;
    }

    const ageMatch =
      queryLower.match(/(under|below|less than|age)\s*(\d+)/) ||
      queryLower.match(/(\d+)\s*(years|yrs|yr)/);
    if (ageMatch) {
      const extractedAge = parseInt(ageMatch[2] || ageMatch[1], 10);
      if (!isNaN(extractedAge) && extractedAge >= 15 && extractedAge <= 40) {
        setMaxAge(extractedAge);
        matchedAnything = true;
      }
    }

    if (queryLower.includes('verified') || queryLower.includes('academy')) {
      setOnlyVerified(true);
      matchedAnything = true;
    }

    uniqueLocations.forEach((loc) => {
      if (loc !== 'All' && queryLower.includes(loc.split(',')[0].toLowerCase())) {
        setSelectedLocation(loc);
        matchedAnything = true;
      }
    });

    const positions = [
      'striker',
      'forward',
      'winger',
      'midfielder',
      'all-rounder',
      'opener',
      'singles',
      'defender',
      'goalkeeper',
    ];
    const matchedKeywords = positions.filter((word) => queryLower.includes(word));
    if (matchedKeywords.length > 0) {
      setSearchQuery(matchedKeywords.join(' '));
      matchedAnything = true;
    } else if (!matchedAnything) {
      setSearchQuery(quickQuery.trim());
    }

    onNotify?.('Filters updated');
  };

  const handleResetFilters = () => {
    setQuickQuery('');
    setMaxAge(35);
    setOnlyVerified(false);
    setSelectedLocation('All');
    setSearchQuery('');
  };

  const activeChips = useMemo(() => {
    const chips = [];
    if (searchQuery) chips.push({ label: `"${searchQuery}"`, onRemove: () => setSearchQuery('') });
    if (maxAge < 35) chips.push({ label: `Under ${maxAge}`, onRemove: () => setMaxAge(35) });
    if (selectedLocation !== 'All')
      chips.push({ label: selectedLocation, onRemove: () => setSelectedLocation('All') });
    if (onlyVerified) chips.push({ label: 'Verified only', onRemove: () => setOnlyVerified(false) });
    return chips;
  }, [searchQuery, maxAge, selectedLocation, onlyVerified]);

  const filteredTalent = useMemo(() => {
    const list = safeData.filter((player) => {
      if (!player) return false;
      const matchesSport = player.sport === selectedSport;
      const q = searchQuery.toLowerCase();
      const matchesSearch =
        !q ||
        (player.name || '').toLowerCase().includes(q) ||
        (player.location || '').toLowerCase().includes(q) ||
        (player.club || '').toLowerCase().includes(q) ||
        (player.position || '').toLowerCase().includes(q);
      const matchesAge = (player.age || 0) <= maxAge;
      const matchesVerified = !onlyVerified || Boolean(player.isVerified);
      const matchesLocation = selectedLocation === 'All' || player.location === selectedLocation;

      return matchesSport && matchesSearch && matchesAge && matchesVerified && matchesLocation;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'age') return (a.age || 99) - (b.age || 99);
      if (sortBy === 'name') return (a.name || '').localeCompare(b.name || '');
      if (sortBy === 'newest') return (b.id || 0) - (a.id || 0);
      return (b.overallScore || 0) - (a.overallScore || 0);
    });
  }, [safeData, selectedSport, searchQuery, maxAge, onlyVerified, selectedLocation, sortBy]);

  const handleComparisonToggle = (player) => {
    setCompareIds((prev) => {
      if (prev.includes(player.id)) {
        onNotify?.(`Removed ${player.name} from compare`);
        return prev.filter((id) => id !== player.id);
      }
      if (prev.length >= 2) {
        onNotify?.(`Swapped in ${player.name} for compare`);
        return [prev[1], player.id];
      }
      onNotify?.(`Added ${player.name} to compare`);
      return [...prev, player.id];
    });
  };

  const handleToggleWatchlist = (player) => {
    setWatchlistIds((prev) => {
      if (prev.includes(player.id)) {
        onNotify?.(`Removed ${player.name} from shortlist`);
        return prev.filter((id) => id !== player.id);
      }
      onNotify?.(`Saved ${player.name} to shortlist`);
      return [...prev, player.id];
    });
  };

  const compareKeys = useMemo(() => {
    if (compareList.length !== 2) return [];
    return Array.from(
      new Set([
        ...Object.keys(compareList[0]?.stats || {}),
        ...Object.keys(compareList[1]?.stats || {}),
      ])
    );
  }, [compareList]);

  return (
    <div className="min-h-screen bg-[#F6F5F1] text-[#14171A] pb-20 animate-enter">
      {/* Shortlist Drawer */}
      {showWatchlistDrawer && (
        <div
          className="fixed inset-0 z-50 bg-black/40 flex justify-end animate-fade-in"
          onClick={() => setShowWatchlistDrawer(false)}
        >
          <div
            className="w-full max-w-md bg-white border-l border-[#E2E0D8] h-full p-6 flex flex-col justify-between overflow-y-auto animate-slide-in-right"
            onClick={(e) => e.stopPropagation()}
          >
            <div>
              <div className="flex justify-between items-center pb-4 mb-5 border-b border-[#EEEDE7]">
                <div>
                  <h3 className="font-display text-2xl font-bold text-[#14171A]">
                    Shortlist ({watchlist.length})
                  </h3>
                  <p className="text-xs text-[#7A8087]">Saved right here in your browser</p>
                </div>
                <button
                  onClick={() => setShowWatchlistDrawer(false)}
                  className="p-1.5 text-[#525860] hover:text-[#14171A] hover:bg-[#EEEDE7] rounded-lg cursor-pointer transition-colors"
                  aria-label="Close shortlist"
                >
                  <IconX size={18} />
                </button>
              </div>

              {watchlist.length > 0 ? (
                <div className="space-y-2.5">
                  {watchlist.map((p) => (
                    <div
                      key={p.id}
                      className="p-3.5 rounded-lg border border-[#E2E0D8] bg-[#FAF9F6] flex items-center justify-between gap-3 hover:border-[#C9C6BC] transition-colors"
                    >
                      <div className="min-w-0">
                        <h4 className="font-semibold text-sm text-[#14171A] truncate">{p.name}</h4>
                        <p className="text-xs text-[#525860] truncate">
                          {p.sport} • {p.position} • {p.location}
                        </p>
                      </div>
                      <button
                        onClick={() => handleToggleWatchlist(p)}
                        className="text-xs font-medium text-[#7A8087] hover:text-red-700 cursor-pointer shrink-0 transition-colors"
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-16 text-[#7A8087] text-sm">
                  Nothing saved yet. Tap the bookmark icon on any player card to keep track of them.
                </div>
              )}
            </div>

            <div className="pt-5 border-t border-[#EEEDE7] space-y-2">
              {watchlist.length > 0 && (
                <button
                  onClick={() => {
                    setWatchlistIds([]);
                    onNotify?.('Shortlist cleared');
                  }}
                  className="w-full py-2 text-xs font-medium text-[#525860] hover:text-red-700 cursor-pointer transition-colors"
                >
                  Clear all
                </button>
              )}
              <button
                onClick={() => window.print()}
                className="w-full inline-flex items-center justify-center gap-2 bg-[#0F5132] hover:bg-[#0B3D25] text-white font-semibold py-2.5 rounded-lg text-sm cursor-pointer transition-all active:scale-[0.98]"
              >
                <IconPrinter size={15} /> Print Shortlist
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        <header className="mb-6 pb-6 border-b border-[#E2E0D8] flex flex-col md:flex-row md:items-end justify-between gap-5">
          <div>
            <button
              onClick={onBackToGate}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#525860] hover:text-[#14171A] mb-3 cursor-pointer"
            >
              <IconArrowLeft size={14} /> Back to home
            </button>
            <h1 className="font-display text-4xl font-bold text-[#14171A] leading-none">
              Players
            </h1>
            <p className="text-sm text-[#525860] mt-2">
              Filter by sport, age, or city, and compare any two players side by side.
            </p>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap">
            <div className="inline-flex bg-[#EEEDE7] p-1 rounded-lg">
              <button
                onClick={() => setActiveTab('directory')}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-all cursor-pointer ${
                  activeTab === 'directory'
                    ? 'bg-white text-[#14171A] shadow-xs'
                    : 'text-[#525860] hover:text-[#14171A]'
                }`}
              >
                List ({filteredTalent.length})
              </button>
              <button
                onClick={() => setActiveTab('compare')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-md transition-all cursor-pointer ${
                  activeTab === 'compare'
                    ? 'bg-white text-[#14171A] shadow-xs'
                    : 'text-[#525860] hover:text-[#14171A]'
                }`}
              >
                <IconScale size={13} /> Compare ({compareList.length})
              </button>
            </div>

            <button
              onClick={() => setShowWatchlistDrawer(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-white border border-[#E2E0D8] hover:border-[#C9C6BC] text-[#14171A] rounded-lg cursor-pointer transition-all active:scale-[0.98]"
            >
              <IconBookmark size={14} className="text-[#B45309]" filled={watchlist.length > 0} />
              Shortlist ({watchlist.length})
            </button>
          </div>
        </header>

        {activeTab === 'directory' && (
          <>
            <div className="flex items-center justify-between gap-3 flex-wrap mb-5">
              <div className="flex items-center gap-2 overflow-x-auto pb-1">
                {SPORTS.map((sport) => (
                  <button
                    key={sport}
                    onClick={() => setSelectedSport(sport)}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 cursor-pointer shrink-0 border active:scale-[0.97] ${
                      selectedSport === sport
                        ? 'bg-[#0F5132] text-white border-[#0F5132] shadow-xs'
                        : 'bg-white text-[#525860] border-[#E2E0D8] hover:border-[#C9C6BC] hover:text-[#14171A]'
                    }`}
                  >
                    {sport}
                  </button>
                ))}
              </div>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                aria-label="Sort players"
                className="bg-white border border-[#E2E0D8] rounded-lg px-3 py-2 text-xs font-medium text-[#14171A] outline-none focus:border-[#0F5132] cursor-pointer"
              >
                <option value="rating">Sort: Highest rated</option>
                <option value="age">Sort: Youngest first</option>
                <option value="newest">Sort: Recently added</option>
                <option value="name">Sort: Name (A–Z)</option>
              </select>
            </div>

            <div className="bg-white border border-[#E2E0D8] rounded-xl p-4 mb-6 space-y-4">
              <form onSubmit={handleQuickFilterSubmit} className="flex flex-col sm:flex-row gap-2">
                <div className="relative flex-1">
                  <IconSearch
                    size={15}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#7A8087]"
                  />
                  <input
                    type="text"
                    placeholder='Try "striker under 20 Kanpur" or "verified"'
                    value={quickQuery}
                    onChange={(e) => setQuickQuery(e.target.value)}
                    className="w-full bg-[#FAF9F6] border border-[#E2E0D8] rounded-lg pl-9 pr-3 py-2 text-sm text-[#14171A] placeholder:text-[#7A8087] outline-none focus:border-[#0F5132] transition-colors"
                  />
                </div>
                <button
                  type="submit"
                  className="bg-[#14171A] hover:bg-[#2A2E33] text-white text-xs font-semibold px-4 py-2 rounded-lg cursor-pointer transition-all active:scale-[0.98]"
                >
                  Filter
                </button>
                {activeChips.length > 0 && (
                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="text-xs font-medium text-[#525860] hover:text-[#14171A] px-3 py-2 cursor-pointer"
                  >
                    Clear all
                  </button>
                )}
              </form>

              {activeChips.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5">
                  {activeChips.map((chip) => (
                    <button
                      key={chip.label}
                      onClick={chip.onRemove}
                      className="inline-flex items-center gap-1 text-xs bg-[#E8F3EC] hover:bg-[#D5E9DC] text-[#0F5132] font-medium pl-2.5 pr-2 py-0.5 rounded-full transition-colors cursor-pointer"
                    >
                      {chip.label}
                      <IconX size={12} />
                    </button>
                  ))}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-3 border-t border-[#EEEDE7] items-end">
                <div>
                  <label className="block text-xs font-medium text-[#525860] mb-1">
                    Name, club, or position
                  </label>
                  <input
                    type="text"
                    placeholder={`Search ${selectedSport.toLowerCase()}...`}
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-[#FAF9F6] border border-[#E2E0D8] rounded-lg px-3 py-2 text-sm text-[#14171A] outline-none focus:border-[#0F5132] transition-colors"
                  />
                </div>

                <div>
                  <label className="flex justify-between text-xs font-medium text-[#525860] mb-2">
                    <span>Max age</span>
                    <span className="font-semibold text-[#14171A] tabular-nums">{maxAge} yrs</span>
                  </label>
                  <input
                    type="range"
                    min="15"
                    max="35"
                    value={maxAge}
                    onChange={(e) => setMaxAge(Number(e.target.value))}
                    className="w-full accent-[#0F5132] cursor-pointer"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#525860] mb-1">City</label>
                  <select
                    value={selectedLocation}
                    onChange={(e) => setSelectedLocation(e.target.value)}
                    className="w-full bg-[#FAF9F6] border border-[#E2E0D8] rounded-lg px-3 py-2 text-sm text-[#14171A] outline-none focus:border-[#0F5132] cursor-pointer"
                  >
                    {uniqueLocations.map((loc) => (
                      <option key={loc} value={loc}>
                        {loc}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="pb-1.5">
                  <label className="inline-flex items-center gap-2 text-sm text-[#14171A] cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={onlyVerified}
                      onChange={(e) => setOnlyVerified(e.target.checked)}
                      className="accent-[#0F5132] w-4 h-4 rounded cursor-pointer"
                    />
                    <span>Verified only</span>
                  </label>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredTalent.length > 0 ? (
                filteredTalent.map((player, index) => (
                  <div
                    key={player.id}
                    className="animate-card"
                    style={{ animationDelay: `${Math.min(index * 60, 300)}ms` }}
                  >
                    <PlayerCard
                      player={player}
                      onAddToCompare={handleComparisonToggle}
                      isComparing={compareIds.includes(player.id)}
                      onToggleWatchlist={handleToggleWatchlist}
                      isWatchlisted={watchlistIds.includes(player.id)}
                      onNotify={onNotify}
                    />
                  </div>
                ))
              ) : (
                <div className="col-span-full text-center py-16 bg-white border border-[#E2E0D8] border-dashed rounded-xl animate-fade-in">
                  <p className="text-sm font-medium text-[#14171A]">No players match right now</p>
                  <p className="text-xs text-[#7A8087] mt-1">
                    Bump the max age up or drop a filter to see more results.
                  </p>
                  <button
                    onClick={handleResetFilters}
                    className="mt-4 text-xs font-semibold text-[#0F5132] hover:underline cursor-pointer"
                  >
                    Reset filters
                  </button>
                </div>
              )}
            </div>
          </>
        )}

        {activeTab === 'compare' && (
          <section className="bg-white border border-[#E2E0D8] rounded-xl overflow-hidden animate-modal-in">
            <div className="px-6 py-4 border-b border-[#EEEDE7] flex items-center justify-between">
              <div>
                <h2 className="font-display text-2xl font-bold text-[#14171A]">
                  Side by Side
                </h2>
                <p className="text-xs text-[#525860]">
                  Pick two players from the list to compare their numbers.
                </p>
              </div>
              {compareList.length > 0 && (
                <button
                  onClick={() => setCompareIds([])}
                  className="text-xs font-medium text-[#525860] hover:text-[#14171A] cursor-pointer"
                >
                  Clear
                </button>
              )}
            </div>

            {compareList.length === 2 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-[#FAF9F6] border-b border-[#E2E0D8]">
                      <th className="text-left px-6 py-3.5 text-xs font-semibold uppercase tracking-wider text-[#7A8087]">
                        Stat
                      </th>
                      <th className="text-center px-6 py-3.5">
                        <div className="font-display text-xl font-bold text-[#14171A]">
                          {compareList[0].name}
                        </div>
                        <div className="text-xs font-normal text-[#525860]">
                          {compareList[0].position}
                        </div>
                      </th>
                      <th className="text-center px-6 py-3.5">
                        <div className="font-display text-xl font-bold text-[#14171A]">
                          {compareList[1].name}
                        </div>
                        <div className="text-xs font-normal text-[#525860]">
                          {compareList[1].position}
                        </div>
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EEEDE7]">
                    <tr>
                      <td className="px-6 py-3 text-[#525860]">Sport</td>
                      <td className="px-6 py-3 text-center font-medium">{compareList[0].sport}</td>
                      <td className="px-6 py-3 text-center font-medium">{compareList[1].sport}</td>
                    </tr>
                    <tr>
                      <td className="px-6 py-3 text-[#525860]">Age</td>
                      <td className="px-6 py-3 text-center tabular-nums">{compareList[0].age} yrs</td>
                      <td className="px-6 py-3 text-center tabular-nums">{compareList[1].age} yrs</td>
                    </tr>
                    <tr>
                      <td className="px-6 py-3 text-[#525860]">City</td>
                      <td className="px-6 py-3 text-center">{compareList[0].location}</td>
                      <td className="px-6 py-3 text-center">{compareList[1].location}</td>
                    </tr>
                    <tr>
                      <td className="px-6 py-3 text-[#525860]">Club</td>
                      <td className="px-6 py-3 text-center">{compareList[0].club}</td>
                      <td className="px-6 py-3 text-center">{compareList[1].club}</td>
                    </tr>
                    {compareKeys.map((key) => {
                      const v1 = compareList[0]?.stats?.[key] ?? '—';
                      const v2 = compareList[1]?.stats?.[key] ?? '—';
                      const n1 = Number(v1);
                      const n2 = Number(v2);
                      const lead1 = !isNaN(n1) && !isNaN(n2) && n1 > n2;
                      const lead2 = !isNaN(n1) && !isNaN(n2) && n2 > n1;
                      return (
                        <tr key={key}>
                          <td className="px-6 py-3 text-[#525860] font-medium">{key}</td>
                          <td
                            className={`px-6 py-3 text-center tabular-nums ${
                              lead1 ? 'font-bold text-[#0F5132] bg-[#E8F3EC]/60' : 'text-[#14171A]'
                            }`}
                          >
                            {v1}
                          </td>
                          <td
                            className={`px-6 py-3 text-center tabular-nums ${
                              lead2 ? 'font-bold text-[#0F5132] bg-[#E8F3EC]/60' : 'text-[#14171A]'
                            }`}
                          >
                            {v2}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center py-16 px-6 text-[#7A8087] text-sm">
                <p>
                  Select {2 - compareList.length} more player
                  {2 - compareList.length === 1 ? '' : 's'} from the list to compare them here.
                </p>
                <button
                  onClick={() => setActiveTab('directory')}
                  className="mt-3 text-xs font-semibold text-[#0F5132] hover:underline cursor-pointer"
                >
                  Back to list
                </button>
              </div>
            )}
          </section>
        )}
      </div>
    </div>
  );
};

export default ScoutFeed;

