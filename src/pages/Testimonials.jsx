import React from 'react';

const Testimonials = () => {
  const reviews = [
    {
      name: 'Rajesh Sharma',
      role: 'Head Scout, Kolkata Football Academy',
      comment:
        'TalentRadar let our scouting team shortlist prospects from hubs like Kanpur before spending on travel for open trials.',
    },
    {
      name: 'Priya Nair',
      role: 'Badminton Coach & Former National Player',
      comment:
        'Having ratings, match counts, and court notes on one clean sheet is far easier to work with than scattered spreadsheets.',
    },
    {
      name: 'Amit Patel',
      role: 'U-19 Cricket Recruiter',
      comment:
        'Comparing bowling numbers and fitness profiles side by side cut down our pre-trial screening time significantly.',
    },
  ];

  return (
    <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <header className="pb-6 mb-8 border-b border-[#E2E0D8]">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#0F5132] mb-2">
          Reviews
        </p>
        <h1 className="font-display text-4xl sm:text-5xl font-bold text-[#14171A] leading-none">
          What scouts and coaches say
        </h1>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {reviews.map((r) => (
          <figure
            key={r.name}
            className="bg-white border border-[#E2E0D8] rounded-xl p-6 flex flex-col justify-between"
          >
            <blockquote className="text-sm text-[#14171A] leading-relaxed mb-5">
              "{r.comment}"
            </blockquote>
            <figcaption className="pt-4 border-t border-[#EEEDE7]">
              <div className="font-semibold text-sm text-[#14171A]">{r.name}</div>
              <div className="text-xs text-[#7A8087] mt-0.5">{r.role}</div>
            </figcaption>
          </figure>
        ))}
      </div>
    </main>
  );
};

export default Testimonials;
