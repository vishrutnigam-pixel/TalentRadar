import React, { useState, useEffect } from 'react';
import { IconArrowUpRight } from '../components/Icons';

const NewsFeed = () => {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    const fetchSportsNews = async () => {
      try {
        const response = await fetch(
          'https://api.rss2json.com/v1/api.json?rss_url=http%3A%2F%2Ffeeds.bbci.co.uk%2Fsport%2Frss.xml'
        );
        const data = await response.json();
        if (data.items && data.items.length > 0) {
          setArticles(data.items);
        } else {
          setError(true);
        }
      } catch {
        setError(true);
      } finally {
        setLoading(false);
      }
    };

    fetchSportsNews();
  }, []);

  return (
    <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <header className="pb-6 mb-8 border-b border-[#E2E0D8] flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#0F5132] mb-2">
            Sports Wire
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-bold text-[#14171A] leading-none">
            Latest headlines
          </h1>
        </div>
        <span className="text-xs text-[#7A8087]">Source: BBC Sport RSS</span>
      </header>

      {loading && (
        <div className="py-16 text-center text-sm text-[#7A8087]">Loading headlines...</div>
      )}

      {!loading && error && (
        <div className="bg-white border border-[#E2E0D8] rounded-xl p-10 text-center text-sm text-[#525860]">
          Couldn't load the news feed right now. Check your connection and try refreshing.
        </div>
      )}

      {!loading && !error && (
        <div className="divide-y divide-[#E2E0D8] bg-white border border-[#E2E0D8] rounded-xl overflow-hidden">
          {articles.map((item, idx) => (
            <a
              key={idx}
              href={item.link}
              target="_blank"
              rel="noopener noreferrer"
              className="block p-5 sm:p-6 hover:bg-[#FAF9F6] transition-colors group"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <span className="text-xs text-[#7A8087] tabular-nums">
                    {new Date(item.pubDate).toLocaleDateString('en-IN', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                    })}
                  </span>
                  <h2 className="font-display text-2xl font-bold text-[#14171A] group-hover:text-[#0F5132] transition-colors leading-snug mt-1">
                    {item.title}
                  </h2>
                  <p className="text-sm text-[#525860] leading-relaxed mt-1.5 line-clamp-2">
                    {(item.description || '').replace(/<[^>]*>?/gm, '')}
                  </p>
                </div>
                <IconArrowUpRight
                  size={18}
                  className="text-[#7A8087] group-hover:text-[#0F5132] shrink-0 mt-1 transition-colors"
                />
              </div>
            </a>
          ))}
        </div>
      )}
    </main>
  );
};

export default NewsFeed;
