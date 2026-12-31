import React, { useEffect, useRef } from 'react';

const supportsScrollTimeline = () =>
  typeof window !== 'undefined' &&
  typeof CSS !== 'undefined' &&
  CSS.supports?.('animation-timeline: scroll()');

/**
 * Hairline pitch-green to amber scroll progress bar.
 * Runs on the compositor via CSS `animation-timeline: scroll()` where supported,
 * with a rAF-throttled passive listener fallback for older browsers.
 */
export default function ScrollProgressBar() {
  const fillRef = useRef(null);

  useEffect(() => {
    if (supportsScrollTimeline()) return undefined;

    let rafId = 0;
    const update = () => {
      rafId = 0;
      const el = fillRef.current;
      if (!el) return;
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      const progress = maxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 0;
      el.style.setProperty('--scroll-progress', progress.toFixed(4));
    };

    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  return (
    <div className="tr-scroll-rail" aria-hidden="true">
      <div ref={fillRef} className="tr-scroll-rail-fill" />
    </div>
  );
}
