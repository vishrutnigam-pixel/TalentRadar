import React, { useEffect, useRef, useState } from 'react';

const supportsViewTimeline = () =>
  typeof window !== 'undefined' &&
  typeof CSS !== 'undefined' &&
  CSS.supports?.('animation-timeline: view()');

/**
 * INP-aware scroll-telling wrapper.
 * Uses native CSS `animation-timeline: view()` when available (zero JS observer),
 * and falls back to a one-shot IntersectionObserver that disconnects immediately
 * once revealed so scrolling never triggers repeated layout work.
 */
export default function StorySection({
  children,
  className = '',
  delay = 0,
  as: Tag = 'div',
}) {
  const ref = useRef(null);
  const useCssTimeline = supportsViewTimeline();
  const [revealed, setRevealed] = useState(useCssTimeline);

  useEffect(() => {
    if (useCssTimeline || revealed) return undefined;
    const node = ref.current;
    if (!node) return undefined;

    if (typeof IntersectionObserver === 'undefined') {
      setRevealed(true);
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setRevealed(true);
          observer.disconnect();
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -32px 0px' }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [useCssTimeline, revealed]);

  return (
    <Tag
      ref={ref}
      data-revealed={revealed ? 'true' : 'false'}
      style={{ '--reveal-delay': `${delay}ms` }}
      className={`tr-story-reveal ${useCssTimeline ? 'tr-story-css' : ''} ${className}`.trim()}
    >
      {children}
    </Tag>
  );
}
