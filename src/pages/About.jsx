import React from 'react';

const About = () => {
  const pillars = [
    {
      title: 'Beyond big cities',
      text: 'Good players don’t only grow up in Delhi, Mumbai, or Bengaluru. TalentRadar makes it easy to spot kids performing in district leagues and small-town clubs.',
    },
    {
      title: 'Same sheet for every sport',
      text: 'Whether it’s Football, Cricket, Hockey, or Badminton, every player gets vitals, season totals, ratings, and a spot for match clips.',
    },
    {
      title: 'Skip the back-and-forth',
      text: 'Shortlist a few names, compare them side by side, and call or email the player or coach straight from their card.',
    },
  ];

  return (
    <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 animate-enter">
      <header className="pb-8 mb-10 border-b border-[#E2E0D8]">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#0F5132] mb-2">
          About
        </p>
        <h1 className="font-display text-4xl sm:text-5xl font-bold text-[#14171A] leading-none">
          Why we built TalentRadar
        </h1>
        <p className="text-base text-[#525860] mt-3 max-w-2xl leading-relaxed">
          Too many solid players never get a trial simply because their stats sit in a coach’s
          notebook or buried in a WhatsApp chat. TalentRadar puts them in one clean, searchable place.
        </p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {pillars.map((item, idx) => (
          <section
            key={item.title}
            className="bg-white border border-[#E2E0D8] rounded-xl p-6 hover:border-[#C9C6BC] hover:shadow-sm transition-all animate-card"
            style={{ animationDelay: `${idx * 70}ms` }}
          >
            <h2 className="font-display text-2xl font-bold text-[#14171A] mb-2">{item.title}</h2>
            <p className="text-sm text-[#525860] leading-relaxed">{item.text}</p>
          </section>
        ))}
      </div>
    </main>
  );
};

export default About;

