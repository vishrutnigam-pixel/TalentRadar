import React from 'react';

const base = (props) => ({
  width: props.size || 16,
  height: props.size || 16,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: props.strokeWidth || 1.75,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  className: props.className || '',
  'aria-hidden': 'true',
});

export const IconSearch = (props) => (
  <svg {...base(props)}>
    <circle cx="11" cy="11" r="7" />
    <path d="m20 20-3.5-3.5" />
  </svg>
);

export const IconMapPin = (props) => (
  <svg {...base(props)}>
    <path d="M20 10c0 5-8 12-8 12s-8-7-8-12a8 8 0 0 1 16 0Z" />
    <circle cx="12" cy="10" r="2.5" />
  </svg>
);

export const IconBookmark = ({ filled, ...props }) => (
  <svg {...base(props)} fill={filled ? 'currentColor' : 'none'}>
    <path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z" />
  </svg>
);

export const IconCheckBadge = (props) => (
  <svg {...base(props)}>
    <path d="M12 3l2.4 1.9 3 .3.8 2.9 2.3 1.9-1.1 2.8.2 3-2.9.9-1.6 2.5-3-.6-2.9.9-1.9-2.3-2.9-.7-.2-3-1.6-2.5 2-2.2.5-3 2.9-.7L12 3z" />
    <path d="m9 12 2 2 4-4" />
  </svg>
);

export const IconPlay = (props) => (
  <svg {...base(props)} fill="currentColor" stroke="none">
    <path d="M8 5v14l11-7z" />
  </svg>
);

export const IconX = (props) => (
  <svg {...base(props)}>
    <path d="M18 6 6 18M6 6l12 12" />
  </svg>
);

export const IconArrowRight = (props) => (
  <svg {...base(props)}>
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
);

export const IconArrowLeft = (props) => (
  <svg {...base(props)}>
    <path d="M19 12H5M11 18l-6-6 6-6" />
  </svg>
);

export const IconArrowUpRight = (props) => (
  <svg {...base(props)}>
    <path d="M7 17 17 7M7 7h10v10" />
  </svg>
);

export const IconMail = (props) => (
  <svg {...base(props)}>
    <rect width="20" height="16" x="2" y="4" rx="2" />
    <path d="m22 7-10 6L2 7" />
  </svg>
);

export const IconPhone = (props) => (
  <svg {...base(props)}>
    <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.4 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7A2 2 0 0 1 22 16.9z" />
  </svg>
);

export const IconPrinter = (props) => (
  <svg {...base(props)}>
    <path d="M6 9V2h12v7" />
    <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
    <rect width="12" height="8" x="6" y="14" />
  </svg>
);

export const IconScale = (props) => (
  <svg {...base(props)}>
    <path d="M12 3v18M5 8h14" />
    <path d="m5 8-3 7h6l-3-7zM19 8l-3 7h6l-3-7z" />
    <path d="M8 21h8" />
  </svg>
);

export const IconPlus = (props) => (
  <svg {...base(props)}>
    <path d="M12 5v14M5 12h14" />
  </svg>
);

export const IconCopy = (props) => (
  <svg {...base(props)}>
    <rect width="14" height="14" x="8" y="8" rx="2" />
    <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
  </svg>
);

export const IconCheck = (props) => (
  <svg {...base(props)}>
    <path d="M20 6 9 17l-5-5" />
  </svg>
);

export const IconCalendar = (props) => (
  <svg {...base(props)}>
    <rect width="18" height="18" x="3" y="4" rx="2" />
    <path d="M16 2v4M8 2v4M3 10h18" />
  </svg>
);

export const IconSliders = (props) => (
  <svg {...base(props)}>
    <path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6" />
  </svg>
);

export const IconClipboard = (props) => (
  <svg {...base(props)}>
    <rect width="8" height="4" x="8" y="2" rx="1" />
    <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
    <path d="m9 14 2 2 4-4" />
  </svg>
);

export const IconActivity = (props) => (
  <svg {...base(props)}>
    <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
  </svg>
);

export const IconDownload = (props) => (
  <svg {...base(props)}>
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3" />
  </svg>
);
