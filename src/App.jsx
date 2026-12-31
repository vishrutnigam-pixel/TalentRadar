import React, { useState, useEffect, useMemo } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import { Show, SignInButton, UserButton, useAuth } from '@clerk/react';
import ScoutFeed from './components/ScoutFeed';
import ScrollProgressBar from './components/ScrollProgressBar';
import KineticTicker from './components/KineticTicker';
import StorySection from './components/StorySection';
import About from './pages/About';
import Testimonials from './pages/Testimonials';
import Contact from './pages/Contact';
import NewsFeed from './pages/NewsFeed';
import Tools from './pages/Tools';
import Trials from './pages/Trials';
import { apiRequest } from './lib/api';
import {
  IconArrowLeft,
  IconArrowRight,
  IconPlus,
  IconMapPin,
  IconCheckBadge,
  IconCalendar,
  IconSliders,
  IconClipboard,
  IconActivity,
} from './components/Icons';

const SPORT_META = {
  Football: {
    image:
      'https://images.unsplash.com/photo-1579952363873-27f3bade9f55?auto=format&fit=crop&q=80&w=1000',
    stats: ['Pace', 'Shooting', 'Passing', 'Dribbling', 'Defense'],
    career: ['Matches', 'Goals', 'Assists'],
    tagline: 'Strikers, midfielders, and academy keepers across district leagues.',
  },
  Cricket: {
    image:
      'https://images.unsplash.com/photo-1531415074968-036ba1b575da?auto=format&fit=crop&q=80&w=1000',
    stats: ['Batting', 'Bowling', 'Fielding', 'Fitness', 'Stamina'],
    career: ['Matches', 'Runs', 'Wickets'],
    tagline: 'All-rounders, pace bowlers, and top-order batters from regional clubs.',
  },
  Hockey: {
    image:
      'https://images.unsplash.com/photo-1580748141549-71748dbe0bdc?auto=format&fit=crop&q=80&w=1000',
    stats: ['Pace', 'Stickwork', 'Passing', 'Interception', 'Physical'],
    career: ['Matches', 'Goals', 'Assists'],
    tagline: 'Field hockey prospects tracked from state academies and turf camps.',
  },
  Badminton: {
    image:
      'https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?auto=format&fit=crop&q=80&w=1000',
    stats: ['Smash', 'Agility', 'Endurance', 'NetPlay', 'Reflexes'],
    career: ['Tournaments', 'Wins', 'Losses'],
    tagline: 'Junior singles and doubles specialists competing in state circuits.',
  },
};

const MULTI_SPORT_DATA = [
  {
    id: 1,
    sport: 'Football',
    name: 'Arjun Das',
    age: 17,
    position: 'Forward / Striker',
    preferredFoot: 'Right Foot',
    height: 182,
    weight: 74,
    location: 'Kolkata, IN',
    club: 'East Bengal Youth Academy',
    marketValue: '₹4.5 L',
    isVerified: true,
    overallScore: 84,
    stats: { Pace: 91, Shooting: 85, Passing: 72, Dribbling: 78, Defense: 35, Physical: 76 },
    scoutNotes:
      'Clinical finisher inside the penalty area with strong acceleration in transition. Needs further development in link-up play with deeper midfielders.',
    careerStats: { label1: 'Matches', val1: 24, label2: 'Goals', val2: 19, label3: 'Assists', val3: 4 },
    contact: { email: 'a.das@talentradar.io', phone: '+91 98765 43210' },
    videoUrl: '',
  },
  {
    id: 2,
    sport: 'Cricket',
    name: 'Vikram Singh',
    age: 19,
    position: 'All-Rounder',
    preferredFoot: 'Right Hand',
    height: 178,
    weight: 70,
    location: 'Kanpur, IN',
    club: 'Kanpur Cricket Club',
    marketValue: '₹5.0 L',
    isVerified: true,
    overallScore: 82,
    stats: { Batting: 88, Bowling: 74, Fielding: 85, Fitness: 80, Stamina: 78, Reflexes: 81 },
    scoutNotes:
      'Clean striker through mid-on and cover. Consistently clocks 135+ km/h with disciplined seam presentation in the powerplay.',
    careerStats: { label1: 'Matches', val1: 42, label2: 'Runs', val2: 1420, label3: 'Wickets', val3: 38 },
    contact: { email: 'v.singh@talentradar.io', phone: '+91 87654 32109' },
    videoUrl: '',
  },
  {
    id: 3,
    sport: 'Hockey',
    name: 'Rajbir Singh',
    age: 18,
    position: 'Midfielder',
    preferredFoot: 'Right Hand',
    height: 176,
    weight: 69,
    location: 'Sonipat, IN',
    club: 'Haryana State Academy',
    marketValue: '₹2.8 L',
    isVerified: true,
    overallScore: 81,
    stats: { Pace: 89, Stickwork: 91, Passing: 84, Interception: 76, Physical: 82, Vision: 88 },
    scoutNotes:
      'High-volume distributor with reliable spatial awareness in crowded midfield channels. Effective on penalty-corner variations.',
    careerStats: { label1: 'Matches', val1: 29, label2: 'Goals', val2: 11, label3: 'Assists', val3: 16 },
    contact: { email: 'r.singh@talentradar.io', phone: '+91 65432 10987' },
    videoUrl: '',
  },
  {
    id: 4,
    sport: 'Badminton',
    name: 'Ananya Iyer',
    age: 16,
    position: 'Singles Specialist',
    preferredFoot: 'Left Hand',
    height: 168,
    weight: 58,
    location: 'Hyderabad, IN',
    club: 'Gopichand Academy',
    marketValue: 'Open Tier',
    isVerified: false,
    overallScore: 87,
    stats: { Smash: 92, Agility: 95, Endurance: 88, NetPlay: 84, Reflexes: 91, Tactical: 86 },
    scoutNotes:
      'Sharp court coverage and quick lateral recovery. Uses a steep down-the-line smash effectively to close out long rallies.',
    careerStats: { label1: 'Tournaments', val1: 15, label2: 'Wins', val2: 48, label3: 'Losses', val3: 11 },
    contact: { email: 'a.iyer@talentradar.io', phone: '+91 76543 21098' },
    videoUrl: '',
  },
];

const UPCOMING_TRIALS_PREVIEW = [
  { sport: 'Football', title: 'East Zone U-17 Open Selection Trial', city: 'Kolkata, WB', date: '18 Jan 2027', fee: 'Free entry' },
  { sport: 'Cricket', title: 'District Pace & All-Rounder Camp', city: 'Kanpur, UP', date: '24 Jan 2027', fee: '₹250 kit fee' },
  { sport: 'Hockey', title: 'Haryana Turf Midfielders Assessment', city: 'Sonipat, HR', date: '2 Feb 2027', fee: 'Free entry' },
];

const TOOLKIT_CARDS = [
  { title: 'Weighted Rating Calculator', desc: 'Score 5 sport-specific attributes and inspect a live radar chart.', icon: IconSliders },
  { title: 'Age-Group Cutoff Checker', desc: 'Verify U-15, U-17, U-19, and U-21 eligibility from date of birth.', icon: IconCalendar },
  { title: 'Fitness & HR Zones', desc: 'Calculate BMI, estimated max heart rate, and training zones.', icon: IconActivity },
  { title: 'Trial-Day Checklist', desc: 'Check off documents and save match-day notes locally.', icon: IconClipboard },
];

const NavigationHeader = () => {
  const location = useLocation();
  const isActive = (path) => location.pathname === path;

  const links = [
    { path: '/', label: 'Directory' },
    { path: '/trials', label: 'Trials' },
    { path: '/tools', label: 'Tools' },
    { path: '/news', label: 'News' },
    { path: '/about', label: 'About' },
    { path: '/testimonials', label: 'Reviews' },
    { path: '/contact', label: 'Contact' },
  ];

  return (
    <nav className="bg-white border-b border-[#E2E0D8] sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-2.5 shrink-0 tr-tap">
          <div className="w-8 h-8 rounded-md bg-[#0F5132] text-white font-display font-bold text-lg flex items-center justify-center leading-none">
            TR
          </div>
          <span className="font-display text-2xl font-bold text-[#14171A] tracking-tight leading-none">
            TalentRadar
          </span>
        </Link>

        <div className="flex items-center gap-1 overflow-x-auto">
          {links.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              className={`tr-tap px-3 py-1.5 rounded-md text-sm font-medium whitespace-nowrap ${
                isActive(link.path)
                  ? 'bg-[#E8F3EC] text-[#0F5132]'
                  : 'text-[#525860] hover:text-[#14171A] hover:bg-[#F6F5F1]'
              }`}
            >
              {link.label}
            </Link>
          ))}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Show when="signed-out">
            <SignInButton mode="modal">
              <button className="tr-tap px-3.5 py-1.5 rounded-md bg-[#0F5132] hover:bg-[#0B3D25] text-white text-xs font-semibold cursor-pointer whitespace-nowrap">
                Sign In
              </button>
            </SignInButton>
          </Show>
          <Show when="signed-in">
            <UserButton afterSignOutUrl="/" />
          </Show>
        </div>
      </div>
    </nav>
  );
};

const SiteFooter = () => (
  <footer className="border-t border-[#E2E0D8] bg-white mt-16">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
      <div>
        <div className="font-display text-2xl font-bold text-[#14171A]">TalentRadar</div>
        <p className="text-xs text-[#7A8087] mt-1">
          Grassroots multi-sport scouting directory, trials board, and coach toolkit.
        </p>
      </div>
      <div className="flex flex-wrap gap-x-5 gap-y-2 text-xs font-medium text-[#525860]">
        <Link to="/" className="hover:text-[#0F5132]">Directory</Link>
        <Link to="/trials" className="hover:text-[#0F5132]">Trials</Link>
        <Link to="/tools" className="hover:text-[#0F5132]">Tools</Link>
        <Link to="/news" className="hover:text-[#0F5132]">News</Link>
        <Link to="/about" className="hover:text-[#0F5132]">About</Link>
        <Link to="/contact" className="hover:text-[#0F5132]">Contact</Link>
      </div>
    </div>
  </footer>
);

function MainPortalApp() {
  const { isSignedIn, getToken } = useAuth();
  const [screen, setScreen] = useState('landing');
  const [selectedSport, setSelectedSport] = useState('Football');
  const [talentPool, setTalentPool] = useState(MULTI_SPORT_DATA);
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2800);
  };

  useEffect(() => {
    const fetchPlayers = async () => {
      try {
        const data = await apiRequest('/api/players');
        if (Array.isArray(data) && data.length > 0) {
          setTalentPool(data);
        }
      } catch {
        // Keep seed dataset visible if backend isn't reachable
      }
    };
    fetchPlayers();
  }, []);

  const [formData, setFormData] = useState({
    name: '',
    age: '',
    position: '',
    preferredFoot: '',
    height: '',
    weight: '',
    location: '',
    videoUrl: '',
    club: '',
    email: '',
    phone: '',
    stat1: 75,
    stat2: 72,
    stat3: 70,
    stat4: 74,
    stat5: 68,
    cStat1: '',
    cStat2: '',
    cStat3: '',
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const resetForm = () => {
    setFormData({
      name: '',
      age: '',
      position: '',
      preferredFoot: '',
      height: '',
      weight: '',
      location: '',
      videoUrl: '',
      club: '',
      email: '',
      phone: '',
      stat1: 75,
      stat2: 72,
      stat3: 70,
      stat4: 74,
      stat5: 68,
      cStat1: '',
      cStat2: '',
      cStat3: '',
    });
  };

  const handlePlayerSubmit = async (e) => {
    e.preventDefault();
    if (!isSignedIn) {
      showToast('Please sign in first to register an athlete.');
      return;
    }

    const meta = SPORT_META[selectedSport];
    const statsObject = {
      [meta.stats[0]]: parseInt(formData.stat1, 10),
      [meta.stats[1]]: parseInt(formData.stat2, 10),
      [meta.stats[2]]: parseInt(formData.stat3, 10),
      [meta.stats[3]]: parseInt(formData.stat4, 10),
      [meta.stats[4]]: parseInt(formData.stat5, 10),
    };

    const careerLabels = {
      label1: meta.career[0],
      val1: parseInt(formData.cStat1, 10) || 0,
      label2: meta.career[1],
      val2: parseInt(formData.cStat2, 10) || 0,
      label3: meta.career[2],
      val3: parseInt(formData.cStat3, 10) || 0,
    };

    const ovr = Math.round(
      Object.values(statsObject).reduce((sum, v) => sum + v, 0) / Object.keys(statsObject).length
    );

    const newProfile = {
      sport: selectedSport,
      name: formData.name.trim(),
      age: parseInt(formData.age, 10) || 18,
      position: formData.position.trim() || 'Prospect',
      preferredFoot: formData.preferredFoot.trim() || 'Right',
      height: parseInt(formData.height, 10) || 175,
      weight: parseInt(formData.weight, 10) || 70,
      location: formData.location.trim(),
      videoUrl: formData.videoUrl.trim(),
      overallScore: ovr,
      club: formData.club.trim() || 'Free Agent',
      marketValue: 'Open Tier',
      stats: statsObject,
      scoutNotes: `Self-registered ${selectedSport} athlete profile pending academy review.`,
      careerStats: careerLabels,
      contact: {
        email: formData.email.trim(),
        phone: formData.phone.trim(),
      },
    };

    setSubmitting(true);
    try {
      const token = await getToken();
      const savedRecord = await apiRequest('/api/players', {
        method: 'POST',
        body: newProfile,
        token,
      });
      setTalentPool((prev) => [savedRecord, ...prev]);
      resetForm();
      showToast(`${savedRecord.name} saved to Neon database.`);
      setScreen('scoutDashboard');
    } catch (err) {
      showToast(err.message || 'Could not save athlete profile.');
    } finally {
      setSubmitting(false);
    }
  };

  const activeMeta = SPORT_META[selectedSport];
  const featuredPlayer =
    talentPool.find((p) => p.sport === selectedSport) || MULTI_SPORT_DATA[0];

  const topProspects = useMemo(
    () => [...talentPool].sort((a, b) => (b.overallScore || 0) - (a.overallScore || 0)).slice(0, 4),
    [talentPool]
  );

  return (
    <>
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 bg-[#14171A] text-white text-xs font-medium px-4 py-3 rounded-lg shadow-lg">
          {toast}
        </div>
      )}

      {screen === 'landing' && (
        <>
          <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
              <div className="lg:col-span-7">
                <p
                  className="tr-hero-in text-xs font-semibold uppercase tracking-wider text-[#0F5132] mb-3"
                  style={{ '--hero-delay': '0ms' }}
                >
                  Grassroots Sports Scouting • India
                </p>
                <h1
                  className="tr-hero-in font-display text-5xl sm:text-6xl font-extrabold text-[#14171A] leading-[0.98] tracking-tight"
                  style={{ '--hero-delay': '60ms' }}
                >
                  Real scouting data for players outside the metro spotlight.
                </h1>
                <p
                  className="tr-hero-in text-base text-[#3F454D] mt-5 max-w-xl leading-relaxed"
                  style={{ '--hero-delay': '120ms' }}
                >
                  TalentRadar gives coaches and academies across tier-2 and tier-3 cities one place to
                  register athletes, review structured ratings, track open trials, and compare prospects
                  side by side.
                </p>

                <div className="tr-hero-in mt-8" style={{ '--hero-delay': '170ms' }}>
                  <div className="text-xs font-semibold uppercase tracking-wider text-[#646B73] mb-2.5">
                    Choose a sport
                  </div>
                  <div className="inline-flex flex-wrap gap-2">
                    {Object.keys(SPORT_META).map((sport) => (
                      <button
                        key={sport}
                        onClick={() => setSelectedSport(sport)}
                        className={`tr-tap px-4 py-2 rounded-lg text-sm font-medium border cursor-pointer ${
                          selectedSport === sport
                            ? 'bg-[#14171A] text-white border-[#14171A]'
                            : 'bg-white text-[#3F454D] border-[#E2E0D8] hover:border-[#C9C6BC] hover:text-[#14171A]'
                        }`}
                      >
                        {sport}
                      </button>
                    ))}
                  </div>
                  <p className="text-xs text-[#646B73] mt-2.5">{activeMeta.tagline}</p>
                </div>

                <div
                  className="tr-hero-in flex flex-wrap items-center gap-3 mt-8"
                  style={{ '--hero-delay': '220ms' }}
                >
                  <button
                    onClick={() => setScreen('scoutDashboard')}
                    className="tr-tap inline-flex items-center gap-2 bg-[#0F5132] hover:bg-[#0B3D25] text-white font-semibold text-sm px-6 py-3 rounded-lg cursor-pointer"
                  >
                    Browse {selectedSport} Directory <IconArrowRight size={16} />
                  </button>
                  <button
                    onClick={() => setScreen('playerForm')}
                    className="tr-tap inline-flex items-center gap-2 bg-white hover:bg-[#FAF9F6] text-[#14171A] border border-[#E2E0D8] hover:border-[#C9C6BC] font-semibold text-sm px-6 py-3 rounded-lg cursor-pointer"
                  >
                    <IconPlus size={16} /> Register Athlete
                  </button>
                </div>

                <div
                  className="tr-hero-in grid grid-cols-3 gap-6 mt-12 pt-8 border-t border-[#E2E0D8] max-w-lg"
                  style={{ '--hero-delay': '260ms' }}
                >
                  <div>
                    <div className="font-display text-3xl font-bold text-[#14171A] leading-none tabular-nums">
                      4
                    </div>
                    <div className="text-xs text-[#646B73] mt-1">Core sports covered</div>
                  </div>
                  <div>
                    <div className="font-display text-3xl font-bold text-[#14171A] leading-none tabular-nums">
                      {talentPool.length}
                    </div>
                    <div className="text-xs text-[#646B73] mt-1">Active athlete profiles</div>
                  </div>
                  <div>
                    <div className="font-display text-3xl font-bold text-[#14171A] leading-none tabular-nums">
                      {new Set(talentPool.map((p) => p.location)).size}
                    </div>
                    <div className="text-xs text-[#646B73] mt-1">Regional hubs listed</div>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-5 tr-hero-in" style={{ '--hero-delay': '140ms' }}>
                <div className="tr-card-lift bg-white border border-[#E2E0D8] rounded-xl overflow-hidden shadow-xs">
                  <div className="relative h-64 sm:h-72 bg-[#14171A] overflow-hidden">
                    <img
                      src={activeMeta.image}
                      alt={`${selectedSport} match`}
                      className="w-full h-full object-cover transition-opacity duration-300"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/15 to-transparent" />
                    <div className="absolute bottom-4 left-4 right-4 text-white">
                      <span className="inline-block text-[11px] font-semibold uppercase tracking-wider bg-white/20 backdrop-blur-xs px-2.5 py-0.5 rounded">
                        Featured {selectedSport} Profile
                      </span>
                      <div className="flex items-end justify-between mt-2">
                        <div>
                          <div className="font-display text-3xl font-bold leading-none">
                            {featuredPlayer.name}
                          </div>
                          <div className="text-xs text-white/85 mt-1 flex items-center gap-1.5">
                            <span>{featuredPlayer.position}</span>
                            <span>•</span>
                            <span className="inline-flex items-center gap-1">
                              <IconMapPin size={12} /> {featuredPlayer.location}
                            </span>
                          </div>
                        </div>
                        <div className="w-12 h-12 rounded-lg bg-white text-[#0F5132] font-display font-bold text-2xl flex items-center justify-center tabular-nums">
                          {featuredPlayer.overallScore || 82}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="p-5">
                    <div className="flex items-center justify-between text-xs mb-3">
                      <span className="text-[#3F454D] font-medium">{featuredPlayer.club}</span>
                      {featuredPlayer.isVerified && (
                        <span className="inline-flex items-center gap-1 text-[#0F5132] font-semibold">
                          <IconCheckBadge size={13} /> Verified
                        </span>
                      )}
                    </div>
                    <div className="grid grid-cols-3 divide-x divide-[#EEEDE7] border border-[#E2E0D8] rounded-lg bg-[#FAF9F6]">
                      {[
                        { label: featuredPlayer.careerStats?.label1 || 'Matches', val: featuredPlayer.careerStats?.val1 ?? 0 },
                        { label: featuredPlayer.careerStats?.label2 || 'Goals', val: featuredPlayer.careerStats?.val2 ?? 0 },
                        { label: featuredPlayer.careerStats?.label3 || 'Assists', val: featuredPlayer.careerStats?.val3 ?? 0 },
                      ].map((s) => (
                        <div key={s.label} className="py-2.5 text-center">
                          <div className="font-display text-xl font-bold text-[#14171A] leading-none tabular-nums">
                            {s.val}
                          </div>
                          <div className="text-[11px] text-[#646B73] mt-0.5">{s.label}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          <KineticTicker />

          <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-16">
            <StorySection as="section" delay={0}>
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#0F5132] mb-1">
                    Watchlist Leaderboard
                  </p>
                  <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#14171A] leading-none">
                    Highest-rated prospects
                  </h2>
                </div>
                <button
                  onClick={() => setScreen('scoutDashboard')}
                  className="tr-tap inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F5132] hover:underline cursor-pointer"
                >
                  Open full directory <IconArrowRight size={15} />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {topProspects.map((player) => (
                  <button
                    key={player.id}
                    onClick={() => {
                      setSelectedSport(player.sport);
                      setScreen('scoutDashboard');
                    }}
                    className="tr-card-lift text-left bg-white border border-[#E2E0D8] rounded-xl p-5 hover:border-[#0F5132] cursor-pointer"
                  >
                    <div className="flex items-start justify-between gap-2 mb-3">
                      <span className="text-[11px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded bg-[#EEEDE7] text-[#3F454D]">
                        {player.sport}
                      </span>
                      <span className="font-display text-2xl font-bold text-[#0F5132] leading-none tabular-nums">
                        {player.overallScore}
                      </span>
                    </div>
                    <div className="font-display text-2xl font-bold text-[#14171A] leading-tight">
                      {player.name}
                    </div>
                    <div className="text-xs text-[#3F454D] mt-0.5">{player.position}</div>
                    <div className="text-xs text-[#646B73] mt-3 pt-3 border-t border-[#EEEDE7] flex items-center justify-between gap-2">
                      <span className="truncate">{player.location}</span>
                      {player.isVerified && <IconCheckBadge size={13} className="text-[#0F5132] shrink-0" />}
                    </div>
                  </button>
                ))}
              </div>
            </StorySection>

            <StorySection as="section" delay={60} className="pt-10 border-t border-[#E2E0D8]">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#0F5132] mb-1">
                    Coach & Player Tools
                  </p>
                  <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#14171A] leading-none">
                    Built-in scouting utilities
                  </h2>
                </div>
                <Link
                  to="/tools"
                  className="tr-tap inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F5132] hover:underline"
                >
                  Open toolkit <IconArrowRight size={15} />
                </Link>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {TOOLKIT_CARDS.map(({ title, desc, icon: Icon }) => (
                  <Link
                    key={title}
                    to="/tools"
                    className="tr-card-lift bg-white border border-[#E2E0D8] rounded-xl p-5 hover:border-[#C9C6BC] flex flex-col justify-between"
                  >
                    <div>
                      <div className="w-9 h-9 rounded-lg bg-[#E8F3EC] text-[#0F5132] flex items-center justify-center mb-4">
                        <Icon size={18} />
                      </div>
                      <h3 className="font-semibold text-sm text-[#14171A]">{title}</h3>
                      <p className="text-xs text-[#3F454D] mt-1.5 leading-relaxed">{desc}</p>
                    </div>
                  </Link>
                ))}
              </div>
            </StorySection>

            <StorySection
              as="section"
              delay={100}
              className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-10 border-t border-[#E2E0D8]"
            >
              <div className="lg:col-span-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#0F5132] mb-1">
                  Trials Calendar
                </p>
                <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#14171A] leading-none">
                  Upcoming open trials
                </h2>
                <p className="text-sm text-[#3F454D] mt-3 leading-relaxed">
                  Track sample selection camps across regional hubs, bookmark dates to your account, or
                  download an `.ics` reminder for your calendar.
                </p>
                <Link
                  to="/trials"
                  className="tr-tap inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F5132] hover:underline mt-4"
                >
                  View all trials <IconArrowRight size={15} />
                </Link>
              </div>

              <div className="lg:col-span-8 bg-white border border-[#E2E0D8] rounded-xl divide-y divide-[#EEEDE7] overflow-hidden">
                {UPCOMING_TRIALS_PREVIEW.map((t) => (
                  <Link
                    key={t.title}
                    to="/trials"
                    className="tr-tap p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-[#FAF9F6]"
                  >
                    <div>
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-[#0F5132]">
                        {t.sport} • {t.date}
                      </span>
                      <div className="font-display text-2xl font-bold text-[#14171A] leading-tight mt-0.5">
                        {t.title}
                      </div>
                      <div className="text-xs text-[#646B73] mt-0.5">{t.city}</div>
                    </div>
                    <span className="text-xs font-medium text-[#3F454D] bg-[#FAF9F6] border border-[#E2E0D8] px-3 py-1 rounded-full shrink-0 self-start sm:self-center">
                      {t.fee}
                    </span>
                  </Link>
                ))}
              </div>
            </StorySection>
          </main>
        </>
      )}

      {screen === 'playerForm' && (
        <main className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
          <button
            onClick={() => setScreen('landing')}
            className="tr-tap inline-flex items-center gap-1.5 text-xs font-medium text-[#525860] hover:text-[#14171A] mb-6 cursor-pointer"
          >
            <IconArrowLeft size={14} /> Back to home
          </button>

          <div className="bg-white border border-[#E2E0D8] rounded-xl p-6 sm:p-8">
            <div className="border-b border-[#EEEDE7] pb-5 mb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <div>
                <h1 className="font-display text-3xl font-bold text-[#14171A] leading-none">
                  Register {selectedSport} Athlete
                </h1>
                <p className="text-sm text-[#525860] mt-1.5">
                  Profiles are saved to Neon PostgreSQL and appear immediately in the directory.
                </p>
              </div>
              <select
                value={selectedSport}
                onChange={(e) => setSelectedSport(e.target.value)}
                className="bg-[#FAF9F6] border border-[#E2E0D8] rounded-lg px-3 py-2 text-sm font-medium text-[#14171A] outline-none focus:border-[#0F5132] cursor-pointer"
              >
                {Object.keys(SPORT_META).map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            {!isSignedIn && (
              <div className="mb-6 p-4 rounded-lg bg-[#FEF3E2] border border-[#B45309]/25 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <p className="text-xs font-medium text-[#B45309]">
                  Sign in with Clerk before submitting so this profile is linked to your account.
                </p>
                <SignInButton mode="modal">
                  <button className="tr-tap px-3.5 py-1.5 rounded-md bg-[#14171A] text-white text-xs font-semibold cursor-pointer shrink-0">
                    Sign In
                  </button>
                </SignInButton>
              </div>
            )}

            <form onSubmit={handlePlayerSubmit} className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#525860] mb-1.5">
                    Full Name
                  </label>
                  <input
                    required
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    className="w-full bg-[#FAF9F6] border border-[#E2E0D8] rounded-lg px-3.5 py-2.5 text-sm text-[#14171A] outline-none focus:border-[#0F5132]"
                    placeholder="e.g. Rohan Verma"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#525860] mb-1.5">Age</label>
                  <input
                    required
                    type="number"
                    min="12"
                    max="40"
                    name="age"
                    value={formData.age}
                    onChange={handleInputChange}
                    className="w-full bg-[#FAF9F6] border border-[#E2E0D8] rounded-lg px-3.5 py-2.5 text-sm text-[#14171A] outline-none focus:border-[#0F5132] tabular-nums"
                    placeholder="18"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#525860] mb-1.5">
                    Position / Role
                  </label>
                  <input
                    required
                    type="text"
                    name="position"
                    value={formData.position}
                    onChange={handleInputChange}
                    className="w-full bg-[#FAF9F6] border border-[#E2E0D8] rounded-lg px-3.5 py-2.5 text-sm text-[#14171A] outline-none focus:border-[#0F5132]"
                    placeholder="e.g. Forward / Striker"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#525860] mb-1.5">
                    Preferred Foot / Hand
                  </label>
                  <input
                    required
                    type="text"
                    name="preferredFoot"
                    value={formData.preferredFoot}
                    onChange={handleInputChange}
                    className="w-full bg-[#FAF9F6] border border-[#E2E0D8] rounded-lg px-3.5 py-2.5 text-sm text-[#14171A] outline-none focus:border-[#0F5132]"
                    placeholder="Right Foot"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#525860] mb-1.5">
                    Height (cm)
                  </label>
                  <input
                    required
                    type="number"
                    name="height"
                    value={formData.height}
                    onChange={handleInputChange}
                    className="w-full bg-[#FAF9F6] border border-[#E2E0D8] rounded-lg px-3.5 py-2.5 text-sm text-[#14171A] outline-none focus:border-[#0F5132] tabular-nums"
                    placeholder="178"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#525860] mb-1.5">
                    Weight (kg)
                  </label>
                  <input
                    required
                    type="number"
                    name="weight"
                    value={formData.weight}
                    onChange={handleInputChange}
                    className="w-full bg-[#FAF9F6] border border-[#E2E0D8] rounded-lg px-3.5 py-2.5 text-sm text-[#14171A] outline-none focus:border-[#0F5132] tabular-nums"
                    placeholder="70"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#525860] mb-1.5">
                    City / State
                  </label>
                  <input
                    required
                    type="text"
                    name="location"
                    value={formData.location}
                    onChange={handleInputChange}
                    className="w-full bg-[#FAF9F6] border border-[#E2E0D8] rounded-lg px-3.5 py-2.5 text-sm text-[#14171A] outline-none focus:border-[#0F5132]"
                    placeholder="Kanpur, IN"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#525860] mb-1.5">
                    Current Club / Academy
                  </label>
                  <input
                    type="text"
                    name="club"
                    value={formData.club}
                    onChange={handleInputChange}
                    className="w-full bg-[#FAF9F6] border border-[#E2E0D8] rounded-lg px-3.5 py-2.5 text-sm text-[#14171A] outline-none focus:border-[#0F5132]"
                    placeholder="Free Agent"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#525860] mb-1.5">
                    Highlight Video (YouTube URL)
                  </label>
                  <input
                    type="url"
                    name="videoUrl"
                    value={formData.videoUrl}
                    onChange={handleInputChange}
                    className="w-full bg-[#FAF9F6] border border-[#E2E0D8] rounded-lg px-3.5 py-2.5 text-sm text-[#14171A] outline-none focus:border-[#0F5132]"
                    placeholder="https://youtube.com/watch?v=..."
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-[#EEEDE7]">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#7A8087] mb-3">
                  Season Numbers
                </h3>
                <div className="grid grid-cols-3 gap-4">
                  {activeMeta.career.map((label, idx) => (
                    <div key={label}>
                      <label className="block text-xs font-medium text-[#525860] mb-1.5">
                        {label}
                      </label>
                      <input
                        type="number"
                        min="0"
                        name={`cStat${idx + 1}`}
                        value={formData[`cStat${idx + 1}`]}
                        onChange={handleInputChange}
                        className="w-full bg-[#FAF9F6] border border-[#E2E0D8] rounded-lg px-3 py-2 text-sm text-[#14171A] outline-none focus:border-[#0F5132] tabular-nums"
                        placeholder="0"
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-[#EEEDE7]">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#7A8087] mb-3">
                  Self-Assessed Ratings (0 – 100)
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4">
                  {activeMeta.stats.map((label, idx) => {
                    const key = `stat${idx + 1}`;
                    return (
                      <div key={label}>
                        <div className="flex justify-between text-xs mb-1">
                          <span className="font-medium text-[#525860]">{label}</span>
                          <span className="font-semibold text-[#14171A] tabular-nums">
                            {formData[key]}
                          </span>
                        </div>
                        <input
                          type="range"
                          min="20"
                          max="99"
                          name={key}
                          value={formData[key]}
                          onChange={handleInputChange}
                          className="w-full accent-[#0F5132] cursor-pointer"
                        />
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="pt-4 border-t border-[#EEEDE7] grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#525860] mb-1.5">
                    Contact Email
                  </label>
                  <input
                    required
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    className="w-full bg-[#FAF9F6] border border-[#E2E0D8] rounded-lg px-3.5 py-2.5 text-sm text-[#14171A] outline-none focus:border-[#0F5132]"
                    placeholder="athlete@example.com"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#525860] mb-1.5">
                    Phone Number
                  </label>
                  <input
                    required
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    className="w-full bg-[#FAF9F6] border border-[#E2E0D8] rounded-lg px-3.5 py-2.5 text-sm text-[#14171A] outline-none focus:border-[#0F5132] tabular-nums"
                    placeholder="+91 98765 43210"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="tr-tap w-full bg-[#0F5132] hover:bg-[#0B3D25] disabled:opacity-60 text-white font-semibold py-3 rounded-lg text-sm cursor-pointer"
              >
                {submitting ? 'Saving to Neon...' : 'Save Athlete Profile'}
              </button>
            </form>
          </div>
        </main>
      )}

      {screen === 'scoutDashboard' && (
        <ScoutFeed
          talentData={talentPool}
          onBackToGate={() => setScreen('landing')}
          selectedSport={selectedSport}
          setSelectedSport={setSelectedSport}
        />
      )}
    </>
  );
}

export default function App() {
  return (
    <Router>
      <div className="min-h-screen bg-[#F6F5F1] text-[#14171A] flex flex-col">
        <ScrollProgressBar />
        <NavigationHeader />
        <div className="flex-1">
          <Routes>
            <Route path="/" element={<MainPortalApp />} />
            <Route path="/trials" element={<Trials />} />
            <Route path="/tools" element={<Tools />} />
            <Route path="/news" element={<NewsFeed />} />
            <Route path="/about" element={<About />} />
            <Route path="/testimonials" element={<Testimonials />} />
            <Route path="/contact" element={<Contact />} />
          </Routes>
        </div>
        <SiteFooter />
      </div>
    </Router>
  );
}



