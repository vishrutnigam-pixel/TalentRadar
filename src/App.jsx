import React, { useState, useEffect, useMemo } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import { Show, SignInButton, UserButton, useAuth } from '@clerk/react';
import ScoutFeed from './components/ScoutFeed';
import ScrollProgressBar from './components/ScrollProgressBar';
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
} from './components/Icons';

const SPORT_META = {
  Football: {
    image:
      'https://images.unsplash.com/photo-1579952363873-27f3bade9f55?auto=format&fit=crop&q=80&w=1000',
    stats: ['Pace', 'Shooting', 'Passing', 'Dribbling', 'Defense'],
    career: ['Matches', 'Goals', 'Assists'],
    tagline: 'District strikers, midfielders, and academy keepers.',
  },
  Cricket: {
    image:
      'https://images.unsplash.com/photo-1531415074968-036ba1b575da?auto=format&fit=crop&q=80&w=1000',
    stats: ['Batting', 'Bowling', 'Fielding', 'Fitness', 'Stamina'],
    career: ['Matches', 'Runs', 'Wickets'],
    tagline: 'Club all-rounders, seamers, and top-order batters.',
  },
  Hockey: {
    image:
      'https://images.unsplash.com/photo-1580748141549-71748dbe0bdc?auto=format&fit=crop&q=80&w=1000',
    stats: ['Pace', 'Stickwork', 'Passing', 'Interception', 'Physical'],
    career: ['Matches', 'Goals', 'Assists'],
    tagline: 'Turf midfielders and forwards from state academies.',
  },
  Badminton: {
    image:
      'https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?auto=format&fit=crop&q=80&w=1000',
    stats: ['Smash', 'Agility', 'Endurance', 'NetPlay', 'Reflexes'],
    career: ['Tournaments', 'Wins', 'Losses'],
    tagline: 'Junior singles and doubles players on state circuits.',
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
    ratedBy: 'Coach R. Banerjee',
    lastMatch: '14 Dec 2026',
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
    ratedBy: 'Coach S. Tiwari',
    lastMatch: '19 Dec 2026',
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
    ratedBy: 'Coach H. Gill',
    lastMatch: '11 Dec 2026',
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
    ratedBy: 'Self-reported (pending check)',
    lastMatch: '08 Dec 2026',
    stats: { Smash: 92, Agility: 95, Endurance: 88, NetPlay: 84, Reflexes: 91, Tactical: 86 },
    scoutNotes:
      'Sharp court coverage and quick lateral recovery. Uses a steep down-the-line smash effectively to close out long rallies.',
    careerStats: { label1: 'Tournaments', val1: 15, label2: 'Wins', val2: 48, label3: 'Losses', val3: 11 },
    contact: { email: 'a.iyer@talentradar.io', phone: '+91 76543 21098' },
    videoUrl: '',
  },
];

const UPCOMING_TRIALS_PREVIEW = [
  { sport: 'Football', title: 'East Zone U-17 Open Selection Trial', city: 'Kolkata, WB', date: '18 JAN', fee: 'Free' },
  { sport: 'Cricket', title: 'District Pace & All-Rounder Camp', city: 'Kanpur, UP', date: '24 JAN', fee: '₹250' },
  { sport: 'Hockey', title: 'Haryana Turf Midfielders Assessment', city: 'Sonipat, HR', date: '02 FEB', fee: 'Free' },
];

const BENCH_TOOLS = [
  { code: '01', title: 'Player rating calculator', desc: 'Adjust weighted attributes and see what it takes to move up a tier.' },
  { code: '02', title: 'Age-group cutoff check', desc: 'Verify U-15, U-17, U-19, and U-21 eligibility from date of birth.' },
  { code: '03', title: 'Fitness & HR zones', desc: 'Quick BMI and heart-rate training bands for camp prep.' },
  { code: '04', title: 'Trial-day checklist', desc: 'Kit list, ID papers, and sideline notes saved to your account.' },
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
    <nav className="bg-[#14171A] text-white border-b-2 border-[#F59E0B] sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-2 shrink-0 tr-tap">
          <span className="font-display text-2xl font-extrabold uppercase tracking-tight leading-none text-white">
            Talent<span className="text-[#F59E0B]">Radar</span>
          </span>
        </Link>

        <div className="flex items-center gap-1 overflow-x-auto">
          {links.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              className={`tr-tap px-2.5 py-1 text-xs font-semibold uppercase tracking-wide whitespace-nowrap border-b-2 ${
                isActive(link.path)
                  ? 'border-[#F59E0B] text-white'
                  : 'border-transparent text-white/75 hover:text-white'
              }`}
            >
              {link.label}
            </Link>
          ))}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Show when="signed-out">
            <SignInButton mode="modal">
              <button className="tr-tap px-3 py-1.5 bg-[#F59E0B] hover:bg-[#D97706] text-[#14171A] text-xs font-bold uppercase tracking-wide cursor-pointer whitespace-nowrap">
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
  <footer className="border-t-2 border-[#14171A] bg-[#F6F5F1] mt-14">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
      <div>
        <div className="font-display text-2xl font-extrabold uppercase tracking-tight text-[#14171A]">
          Talent<span className="text-[#B45309]">Radar</span>
        </div>
        <p className="text-xs font-medium text-[#1F2428] mt-1">
          Local scouting sheets, open trial dates, and rating tools. Kanpur · India.
        </p>
      </div>
      <div className="flex flex-wrap gap-x-5 gap-y-2 text-xs font-bold uppercase tracking-wide text-[#1F2428]">
        <Link to="/" className="hover:text-[#0B3D25]">Directory</Link>
        <Link to="/trials" className="hover:text-[#0B3D25]">Trials</Link>
        <Link to="/tools" className="hover:text-[#0B3D25]">Tools</Link>
        <Link to="/news" className="hover:text-[#0B3D25]">News</Link>
        <Link to="/about" className="hover:text-[#0B3D25]">About</Link>
        <Link to="/contact" className="hover:text-[#0B3D25]">Contact</Link>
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
        // Keep default local roster visible when API is offline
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
      showToast('Sign in first to save a player.');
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
      showToast(`${savedRecord.name} added to the board.`);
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

  const featuredAttributes = Object.entries(featuredPlayer.stats || {}).slice(0, 4);
  const ratedByLine =
    featuredPlayer.ratedBy ||
    (featuredPlayer.isVerified ? 'District scout check' : 'Self-reported (pending check)');
  const lastMatchLine = featuredPlayer.lastMatch || 'Date pending';

  const topProspects = useMemo(
    () => [...talentPool].sort((a, b) => (b.overallScore || 0) - (a.overallScore || 0)).slice(0, 4),
    [talentPool]
  );

  return (
    <>
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 bg-[#14171A] text-white border-l-4 border-[#F59E0B] text-xs font-semibold px-4 py-3 shadow-lg">
          {toast}
        </div>
      )}

      {screen === 'landing' && (
        <>
          <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
              <div className="lg:col-span-7">
                <h1
                  className="tr-hero-in font-display text-5xl sm:text-7xl font-extrabold uppercase text-[#14171A] leading-[0.92] tracking-tight"
                  style={{ '--hero-delay': '30ms' }}
                >
                  Find players coaches actually miss.
                </h1>
                <p
                  className="tr-hero-in text-lg text-[#1F2428] mt-4 max-w-lg leading-snug font-medium"
                  style={{ '--hero-delay': '70ms' }}
                >
                  Trials, stats, and match records from district grounds.
                </p>

                <div className="tr-hero-in mt-6 border-b border-[#14171A]/30" style={{ '--hero-delay': '110ms' }}>
                  <div className="flex flex-wrap gap-6">
                    {Object.keys(SPORT_META).map((sport) => (
                      <button
                        key={sport}
                        onClick={() => setSelectedSport(sport)}
                        className={`tr-tap pb-2.5 text-sm font-bold uppercase tracking-wide border-b-[3px] -mb-px cursor-pointer ${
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
                <p className="text-xs font-semibold text-[#1F2428] mt-2.5">{activeMeta.tagline}</p>

                <div
                  className="tr-hero-in flex flex-wrap items-center gap-3 mt-6"
                  style={{ '--hero-delay': '150ms' }}
                >
                  <button
                    onClick={() => setScreen('scoutDashboard')}
                    className="tr-tap inline-flex items-center gap-2 bg-[#0B3D25] hover:bg-[#14171A] text-white font-bold uppercase tracking-wide text-xs px-5 py-3 cursor-pointer"
                  >
                    Open {selectedSport} Sheet <IconArrowRight size={15} />
                  </button>
                  <button
                    onClick={() => setScreen('playerForm')}
                    className="tr-tap inline-flex items-center gap-2 bg-white hover:bg-[#EEEDE7] text-[#14171A] border-2 border-[#14171A] font-bold uppercase tracking-wide text-xs px-5 py-2.5 cursor-pointer"
                  >
                    <IconPlus size={14} /> Add a Player
                  </button>
                </div>

                <p className="tr-hero-in text-xs font-medium text-[#1F2428] mt-4" style={{ '--hero-delay': '190ms' }}>
                  {UPCOMING_TRIALS_PREVIEW.length} open trials listed this month —{' '}
                  <Link to="/trials" className="font-bold text-[#0B3D25] underline underline-offset-2 hover:text-[#14171A]">
                    see dates in Trials
                  </Link>
                  .
                </p>
              </div>

              <div className="lg:col-span-5 tr-hero-in" style={{ '--hero-delay': '90ms' }}>
                <article className="bg-white border-2 border-[#14171A] shadow-[6px_6px_0px_#0B3D25]">
                  <div className="h-44 sm:h-48 w-full overflow-hidden border-b-2 border-[#14171A] bg-[#14171A]">
                    <img
                      src={activeMeta.image}
                      alt={`${selectedSport} action from match ground`}
                      className="w-full h-full object-cover object-center"
                    />
                  </div>

                  <div className="bg-[#0B3D25] text-white px-5 py-3 border-b-2 border-[#F59E0B] flex items-center justify-between gap-3">
                    <div>
                      <div className="text-[11px] font-bold uppercase tracking-wider text-[#F59E0B]">
                        Scout Sheet · {selectedSport}
                      </div>
                      <h2 className="font-display text-3xl font-extrabold uppercase leading-none mt-0.5">
                        {featuredPlayer.name}
                      </h2>
                    </div>
                    <div className="text-right">
                      <div className="font-display text-5xl font-extrabold leading-none tabular-nums text-white">
                        {featuredPlayer.overallScore || 82}
                      </div>
                      <div className="text-[10px] font-bold uppercase tracking-wider text-white/90">
                        OVR
                      </div>
                    </div>
                  </div>

                  <div className="p-5 space-y-4">
                    <div className="space-y-1 pb-3 border-b border-[#C9C6BC]">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-[#14171A]">
                        <span>{featuredPlayer.position} · {featuredPlayer.club}</span>
                        <span className="inline-flex items-center gap-1">
                          <IconMapPin size={12} className="text-[#0B3D25]" />
                          {featuredPlayer.location}
                          {featuredPlayer.isVerified && (
                            <IconCheckBadge size={13} className="text-[#0B3D25] ml-1" />
                          )}
                        </span>
                      </div>
                      <p className="text-xs font-medium text-[#1F2428]">
                        {ratedByLine} · Last match {lastMatchLine}
                      </p>
                    </div>

                    <div className="space-y-2.5">
                      {featuredAttributes.map(([label, val]) => (
                        <div key={label} className="grid grid-cols-12 items-center gap-2">
                          <span className="col-span-4 text-xs font-bold text-[#14171A] uppercase tracking-wide">
                            {label}
                          </span>
                          <div className="col-span-6 h-2 bg-[#E2E0D8] overflow-hidden">
                            <div
                              className="h-full bg-[#0B3D25]"
                              style={{ width: `${Math.min(100, Number(val) || 0)}%` }}
                            />
                          </div>
                          <span className="col-span-2 text-right font-display text-lg font-extrabold text-[#14171A] tabular-nums leading-none">
                            {val}
                          </span>
                        </div>
                      ))}
                    </div>

                    <div className="grid grid-cols-3 border-t-2 border-[#14171A] pt-3">
                      {[
                        { label: featuredPlayer.careerStats?.label1 || 'Matches', val: featuredPlayer.careerStats?.val1 ?? 0 },
                        { label: featuredPlayer.careerStats?.label2 || 'Goals', val: featuredPlayer.careerStats?.val2 ?? 0 },
                        { label: featuredPlayer.careerStats?.label3 || 'Assists', val: featuredPlayer.careerStats?.val3 ?? 0 },
                      ].map((s, idx) => (
                        <div
                          key={s.label}
                          className={`text-center ${idx > 0 ? 'border-l border-[#C9C6BC]' : ''}`}
                        >
                          <div className="font-display text-2xl font-extrabold text-[#14171A] leading-none tabular-nums">
                            {s.val}
                          </div>
                          <div className="text-[11px] font-bold uppercase tracking-wide text-[#1F2428] mt-0.5">
                            {s.label}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </article>
              </div>
            </div>
          </section>

          <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
            <StorySection as="section" delay={0}>
              <div className="flex items-end justify-between gap-4 border-b-2 border-[#14171A] pb-2 mb-0">
                <h2 className="font-display text-3xl sm:text-4xl font-extrabold uppercase text-[#14171A] leading-none">
                  Top on the board
                </h2>
                <button
                  onClick={() => setScreen('scoutDashboard')}
                  className="tr-tap inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wide text-[#0B3D25] hover:underline cursor-pointer"
                >
                  Full roster <IconArrowRight size={14} />
                </button>
              </div>

              <div className="divide-y divide-[#C9C6BC] border-b border-[#C9C6BC] bg-white">
                {topProspects.map((player, idx) => (
                  <button
                    key={player.id}
                    onClick={() => {
                      setSelectedSport(player.sport);
                      setScreen('scoutDashboard');
                    }}
                    className="tr-tap w-full text-left px-4 sm:px-5 py-4 hover:bg-[#FAF9F6] grid grid-cols-12 items-center gap-3 cursor-pointer"
                  >
                    <span className="col-span-1 font-display text-xl font-bold text-[#1F2428] tabular-nums">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <div className="col-span-6 sm:col-span-5">
                      <div className="font-display text-2xl font-extrabold text-[#14171A] leading-none flex items-center gap-1.5">
                        {player.name}
                        {player.isVerified && <IconCheckBadge size={14} className="text-[#0B3D25]" />}
                      </div>
                      <div className="text-xs font-medium text-[#1F2428] mt-0.5">{player.position}</div>
                    </div>
                    <span className="hidden sm:block sm:col-span-2 text-xs font-bold uppercase tracking-wide text-[#0B3D25]">
                      {player.sport}
                    </span>
                    <span className="col-span-3 sm:col-span-2 text-xs font-semibold text-[#1F2428] truncate">
                      {player.location}
                    </span>
                    <span className="col-span-2 text-right font-display text-3xl font-extrabold text-[#14171A] tabular-nums leading-none">
                      {player.overallScore}
                    </span>
                  </button>
                ))}
              </div>
            </StorySection>

            <StorySection as="section" delay={40} className="grid grid-cols-1 lg:grid-cols-12 gap-10">
              <div className="lg:col-span-6">
                <div className="flex items-end justify-between gap-4 border-b-2 border-[#14171A] pb-2">
                  <h2 className="font-display text-3xl font-extrabold uppercase text-[#14171A] leading-none">
                    Next open trials
                  </h2>
                  <Link
                    to="/trials"
                    className="tr-tap inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wide text-[#0B3D25] hover:underline"
                  >
                    All dates <IconArrowRight size={14} />
                  </Link>
                </div>

                <div className="divide-y divide-[#C9C6BC] border-b border-[#C9C6BC]">
                  {UPCOMING_TRIALS_PREVIEW.map((t) => (
                    <Link
                      key={t.title}
                      to="/trials"
                      className="tr-tap py-4 flex items-start justify-between gap-4 hover:bg-white/70 px-2"
                    >
                      <div className="flex items-start gap-4">
                        <div className="w-14 shrink-0 text-center bg-[#0B3D25] text-white py-1.5 font-display font-bold text-lg leading-none tabular-nums">
                          {t.date}
                        </div>
                        <div>
                          <div className="text-[11px] font-bold uppercase tracking-wider text-[#B45309]">
                            {t.sport} · {t.city}
                          </div>
                          <div className="font-display text-2xl font-bold text-[#14171A] leading-tight">
                            {t.title}
                          </div>
                        </div>
                      </div>
                      <span className="text-xs font-bold text-[#14171A] shrink-0 pt-1">
                        {t.fee}
                      </span>
                    </Link>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-6">
                <div className="flex items-end justify-between gap-4 border-b-2 border-[#14171A] pb-2">
                  <h2 className="font-display text-3xl font-extrabold uppercase text-[#14171A] leading-none">
                    Tools for the ground
                  </h2>
                  <Link
                    to="/tools"
                    className="tr-tap inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wide text-[#0B3D25] hover:underline"
                  >
                    Open bench <IconArrowRight size={14} />
                  </Link>
                </div>

                <div className="divide-y divide-[#C9C6BC] border-b border-[#C9C6BC]">
                  {BENCH_TOOLS.map((tool) => (
                    <Link
                      key={tool.code}
                      to="/tools"
                      className="tr-tap py-3.5 px-2 flex items-start gap-4 hover:bg-white/70"
                    >
                      <span className="font-display text-2xl font-extrabold text-[#B45309] tabular-nums leading-none pt-0.5">
                        {tool.code}
                      </span>
                      <div>
                        <h3 className="text-sm font-bold text-[#14171A]">{tool.title}</h3>
                        <p className="text-xs font-medium text-[#1F2428] mt-0.5">{tool.desc}</p>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            </StorySection>
          </main>
        </>
      )}

      {screen === 'playerForm' && (
        <main className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
          <button
            onClick={() => setScreen('landing')}
            className="tr-tap inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-[#1F2428] hover:text-[#14171A] mb-6 cursor-pointer"
          >
            <IconArrowLeft size={14} /> Back to sheet
          </button>

          <div className="bg-white border-2 border-[#14171A] p-6 sm:p-8 shadow-[6px_6px_0px_#0B3D25]">
            <div className="border-b-2 border-[#14171A] pb-4 mb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <div>
                <h1 className="font-display text-4xl font-extrabold uppercase text-[#14171A] leading-none">
                  Add {selectedSport} Player
                </h1>
                <p className="text-xs font-medium text-[#1F2428] mt-1.5">
                  Profiles go straight onto the roster after you sign in.
                </p>
              </div>
              <select
                value={selectedSport}
                onChange={(e) => setSelectedSport(e.target.value)}
                className="bg-[#F6F5F1] border border-[#14171A] px-3 py-2 text-xs font-bold uppercase text-[#14171A] outline-none cursor-pointer"
              >
                {Object.keys(SPORT_META).map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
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

            <form onSubmit={handlePlayerSubmit} className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wide text-[#1F2428] mb-1.5">
                    Full Name
                  </label>
                  <input
                    required
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    className="w-full bg-[#FAF9F6] border border-[#C9C6BC] px-3.5 py-2.5 text-sm text-[#14171A] outline-none focus:border-[#0B3D25]"
                    placeholder="e.g. Rohan Verma"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wide text-[#1F2428] mb-1.5">Age</label>
                  <input
                    required
                    type="number"
                    min="12"
                    max="40"
                    name="age"
                    value={formData.age}
                    onChange={handleInputChange}
                    className="w-full bg-[#FAF9F6] border border-[#C9C6BC] px-3.5 py-2.5 text-sm text-[#14171A] outline-none focus:border-[#0B3D25] tabular-nums"
                    placeholder="18"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wide text-[#1F2428] mb-1.5">
                    Position / Role
                  </label>
                  <input
                    required
                    type="text"
                    name="position"
                    value={formData.position}
                    onChange={handleInputChange}
                    className="w-full bg-[#FAF9F6] border border-[#C9C6BC] px-3.5 py-2.5 text-sm text-[#14171A] outline-none focus:border-[#0B3D25]"
                    placeholder="e.g. Forward / Striker"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wide text-[#1F2428] mb-1.5">
                    Preferred Foot / Hand
                  </label>
                  <input
                    required
                    type="text"
                    name="preferredFoot"
                    value={formData.preferredFoot}
                    onChange={handleInputChange}
                    className="w-full bg-[#FAF9F6] border border-[#C9C6BC] px-3.5 py-2.5 text-sm text-[#14171A] outline-none focus:border-[#0B3D25]"
                    placeholder="Right Foot"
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
                    value={formData.height}
                    onChange={handleInputChange}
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
                    value={formData.weight}
                    onChange={handleInputChange}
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
                    value={formData.location}
                    onChange={handleInputChange}
                    className="w-full bg-[#FAF9F6] border border-[#C9C6BC] px-3.5 py-2.5 text-sm text-[#14171A] outline-none focus:border-[#0B3D25]"
                    placeholder="Kanpur, IN"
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
                    value={formData.club}
                    onChange={handleInputChange}
                    className="w-full bg-[#FAF9F6] border border-[#C9C6BC] px-3.5 py-2.5 text-sm text-[#14171A] outline-none focus:border-[#0B3D25]"
                    placeholder="Free Agent"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wide text-[#1F2428] mb-1.5">
                    Highlight Video (YouTube URL)
                  </label>
                  <input
                    type="url"
                    name="videoUrl"
                    value={formData.videoUrl}
                    onChange={handleInputChange}
                    className="w-full bg-[#FAF9F6] border border-[#C9C6BC] px-3.5 py-2.5 text-sm text-[#14171A] outline-none focus:border-[#0B3D25]"
                    placeholder="https://youtube.com/watch?v=..."
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-[#E2E0D8]">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#0B3D25] mb-3">
                  Season Numbers
                </h3>
                <div className="grid grid-cols-3 gap-4">
                  {activeMeta.career.map((label, idx) => (
                    <div key={label}>
                      <label className="block text-xs font-semibold text-[#1F2428] mb-1.5">
                        {label}
                      </label>
                      <input
                        type="number"
                        min="0"
                        name={`cStat${idx + 1}`}
                        value={formData[`cStat${idx + 1}`]}
                        onChange={handleInputChange}
                        className="w-full bg-[#FAF9F6] border border-[#C9C6BC] px-3 py-2 text-sm text-[#14171A] outline-none focus:border-[#0B3D25] tabular-nums"
                        placeholder="0"
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-[#E2E0D8]">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#0B3D25] mb-3">
                  Self-Assessed Ratings (20 – 99)
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4">
                  {activeMeta.stats.map((label, idx) => {
                    const key = `stat${idx + 1}`;
                    return (
                      <div key={label}>
                        <div className="flex justify-between text-xs mb-1">
                          <span className="font-semibold text-[#14171A]">{label}</span>
                          <span className="font-bold text-[#0B3D25] tabular-nums">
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
                          className="w-full accent-[#0B3D25] cursor-pointer"
                        />
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="pt-4 border-t border-[#E2E0D8] grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wide text-[#1F2428] mb-1.5">
                    Contact Email
                  </label>
                  <input
                    required
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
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
                    value={formData.phone}
                    onChange={handleInputChange}
                    className="w-full bg-[#FAF9F6] border border-[#C9C6BC] px-3.5 py-2.5 text-sm text-[#14171A] outline-none focus:border-[#0B3D25] tabular-nums"
                    placeholder="+91 98765 43210"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="tr-tap w-full bg-[#0B3D25] hover:bg-[#14171A] disabled:opacity-60 text-white font-bold uppercase tracking-wide py-3 text-xs cursor-pointer"
              >
                {submitting ? 'Saving...' : 'Save Player to Board'}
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





