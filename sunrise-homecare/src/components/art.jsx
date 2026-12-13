import React, { useId } from 'react';

/* Illustrated avatar, ported from the original prototype. */
export function Avatar({ o, size = 96, className = '' }) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  if (!o) return null;
  const clip = `c${uid}`;
  const sk = o.skin;
  const h = o.hair;
  const hi = o.style;

  let back = null;
  let front = null;
  if (hi === 'hijab') {
    back = <path d="M20 70C16 30 34 12 50 12S84 30 80 70C74 80 60 76 50 76S26 80 20 70Z" fill={h} />;
    front = <path d="M31 46C31 30 42 26 50 26S69 30 69 46C62 40 56 38 50 38S38 40 31 46Z" fill={h} />;
  } else if (hi === 'bun') {
    front = (
      <>
        <circle cx="50" cy="16" r="9" fill={h} />
        <path d="M30 44C28 24 40 18 50 18S72 24 70 44C64 34 56 30 50 30S36 34 30 44Z" fill={h} />
      </>
    );
  } else if (hi === 'curly') {
    front = [[32, 30], [42, 22], [54, 20], [65, 26], [70, 38], [30, 42]].map((p, i) => (
      <circle key={i} cx={p[0]} cy={p[1]} r="9" fill={h} />
    ));
  } else if (hi === 'cap') {
    front = (
      <>
        <path d="M29 42C28 20 42 15 50 15S73 20 71 42Z" fill={o.cap} />
        <rect x="28" y="40" width="44" height="5" rx="2.5" fill={o.cap} />
      </>
    );
  } else {
    front = <path d="M30 44C28 24 40 18 50 18S72 24 70 44C66 34 58 31 50 31S34 34 30 44Z" fill={h} />;
  }

  const mask = o.mask ? (
    <path d="M33 52Q50 47 67 52L66 66Q50 74 34 66Z" fill="#CFF3F8" stroke="#8FD3DF" strokeWidth="1.5" />
  ) : (
    <path d="M44 57Q50 63 56 57" stroke="#1D1A3A" strokeWidth="2.4" fill="none" strokeLinecap="round" />
  );

  const glasses = o.glasses ? (
    <g fill="none" stroke="#1D1A3A" strokeWidth="2">
      <circle cx="42" cy="47" r="6.5" />
      <circle cx="58" cy="47" r="6.5" />
      <path d="M48.5 47h3" />
    </g>
  ) : null;

  const steth = o.steth ? (
    <>
      <path d="M36 74Q36 92 50 92Q64 92 64 74" stroke="#1D1A3A" strokeWidth="2.4" fill="none" />
      <circle cx="50" cy="93" r="3.4" fill="#FFC24B" stroke="#1D1A3A" strokeWidth="1.5" />
    </>
  ) : null;

  return (
    <svg className={`av ${className}`} width={size} height={size} viewBox="0 0 100 100" aria-hidden="true">
      <defs>
        <clipPath id={clip}>
          <circle cx="50" cy="50" r="50" />
        </clipPath>
      </defs>
      <circle cx="50" cy="50" r="50" fill={o.bg} />
      <g clipPath={`url(#${clip})`}>
        {back}
        <path d="M8 104C8 80 28 70 50 70S92 80 92 104Z" fill={o.scrub} />
        <path d="M41 70L50 84L59 70Z" fill={sk} />
        <rect x="43" y="58" width="14" height="16" rx="6" fill={sk} />
        <ellipse cx="50" cy="46" rx="19" ry="21" fill={sk} />
        {front}
        {steth}
        <g className="blk">
          <circle cx="42" cy="47" r="2.4" fill="#1D1A3A" />
          <circle cx="58" cy="47" r="2.4" fill="#1D1A3A" />
        </g>
        {glasses}
        <circle cx="37" cy="54" r="3.5" fill="#FF8F7A" opacity=".45" />
        <circle cx="63" cy="54" r="3.5" fill="#FF8F7A" opacity=".45" />
        {mask}
      </g>
    </svg>
  );
}

/* Pilly, the pill mascot. */
export function Pill({ width = 190 }) {
  return (
    <svg width={width} viewBox="0 0 120 130" aria-hidden="true">
      <ellipse cx="60" cy="122" rx="30" ry="5" fill="#000" opacity=".12" />
      <g transform="rotate(-18 60 70)">
        <path d="M56 36A27 27 0 0 0 56 92H60V36Z" fill="#fff" />
        <path d="M60 36H64A27 27 0 0 1 64 92H60Z" fill="#F26A3D" />
        <rect x="29" y="36" width="62" height="56" rx="28" fill="none" stroke="#1D1A3A" strokeWidth="3.5" />
        <g className="blk">
          <circle cx="49" cy="60" r="3.6" fill="#1D1A3A" />
          <circle cx="71" cy="60" r="3.6" fill="#1D1A3A" />
        </g>
        <path d="M52 70Q60 78 68 70" stroke="#1D1A3A" strokeWidth="3" fill="none" strokeLinecap="round" />
        <circle cx="43" cy="68" r="4" fill="#FF8F7A" opacity=".6" />
        <circle cx="77" cy="68" r="4" fill="#fff" opacity=".5" />
      </g>
      <path d="M44 96V112M76 96V112" stroke="#1D1A3A" strokeWidth="3.5" strokeLinecap="round" />
      <ellipse cx="42" cy="114" rx="9" ry="4.5" fill="#6C4CF1" />
      <ellipse cx="78" cy="114" rx="9" ry="4.5" fill="#6C4CF1" />
      <g className="wv">
        <path d="M30 66Q12 58 14 38" stroke="#1D1A3A" strokeWidth="3.5" fill="none" strokeLinecap="round" />
        <circle cx="14" cy="35" r="6" fill="#C9BBFF" stroke="#1D1A3A" strokeWidth="2.5" />
      </g>
      <path d="M90 70Q104 78 102 90" stroke="#1D1A3A" strokeWidth="3.5" fill="none" strokeLinecap="round" />
    </svg>
  );
}

/* The Wanes mark provided by the brand: circular gold/lavender emblem. */
export function Logo({ size = 40, className = '' }) {
  return (
    <img
      className={`brand-mark ${className}`}
      src="/wanes-logo-192.png"
      width={size}
      height={size}
      alt=""
      aria-hidden="true"
      draggable="false"
    />
  );
}

export function Wordmark({ compact = false }) {
  return (
    <span className={`wordmark ${compact ? 'compact' : ''}`}>
      <Logo size={compact ? 34 : 42} />
      <span className="wordmark-copy">
        <b>WANES</b>
        {!compact && <small>Care that feels closer.</small>}
      </span>
    </span>
  );
}

/* A small, consistent line-icon set used across the product. */
const ICONS = {
  home: <><path d="M3 10.4 12 3l9 7.4V21H3z" /><path d="M9 21v-7h6v7" /></>,
  pulse: <><path d="M22 12h-4l-3 8-6-16-3 8H2" /></>,
  care: <><path d="M20.8 5.6a5.2 5.2 0 0 0-7.4 0L12 7l-1.4-1.4a5.2 5.2 0 0 0-7.4 7.4L12 21l8.8-8a5.2 5.2 0 0 0 0-7.4Z" /></>,
  calendar: <><rect x="3" y="5" width="18" height="16" rx="3" /><path d="M8 3v4M16 3v4M3 10h18" /></>,
  bag: <><path d="M6 7h12l1.5 13.5a1 1 0 0 1-1 1.1H5.5a1 1 0 0 1-1-1.1z" /><path d="M9 7V5a3 3 0 0 1 6 0v2" /></>,
  file: <><path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><path d="M14 3v5h6M8 13h8M8 17h6" /></>,
  star: <><path d="m12 3 2.7 5.7 6.3.9-4.6 4.4 1.1 6.2L12 17.3 6.5 20.2l1.1-6.2L3 9.6l6.3-.9z" /></>,
  stethoscope: <><path d="M5 3v5a4 4 0 0 0 8 0V3" /><path d="M5 3H3.5M13 3h1.5M9 14v2a4 4 0 0 0 8 0v-2" /><circle cx="18" cy="10" r="2.5" /></>,
  hands: <><path d="M7 11V5.5a1.8 1.8 0 0 1 3.6 0V10" /><path d="M10.6 10V4.3a1.8 1.8 0 0 1 3.6 0V10" /><path d="M14.2 10V5.5a1.8 1.8 0 0 1 3.6 0V13c0 4.4-2.8 8-7 8-3.2 0-5.1-1.4-7-4L2.4 14a1.9 1.9 0 0 1 3-2.3L7 13.4" /></>,
  flask: <><path d="M9 3h6M10 3v5.4L4.8 18a2 2 0 0 0 1.7 3h11a2 2 0 0 0 1.7-3L14 8.4V3" /><path d="M7.2 14h9.6" /></>,
  wheelchair: <><circle cx="11" cy="18" r="4" /><circle cx="19" cy="18" r="2" /><path d="M8 5h4l2 8h6M10 10h4M13 13l-1 4" /></>,
  folder: <><path d="M3 7a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /></>,
  nurse: <><circle cx="12" cy="8" r="4" /><path d="M4.5 21a7.5 7.5 0 0 1 15 0M12 17v4M10 19h4" /></>,
  search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></>,
  bell: <><path d="M18 9a6 6 0 1 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" /><path d="M10 21h4" /></>,
  close: <><path d="m6 6 12 12M18 6 6 18" /></>,
  chevron: <><path d="m9 5 7 7-7 7" /></>,
  arrow: <><path d="M4 12h16M14 6l6 6-6 6" /></>,
  check: <><path d="m4 12 5 5L20 6" /></>,
  clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
  video: <><rect x="3" y="6" width="13" height="12" rx="3" /><path d="m16 10 5-3v10l-5-3z" /></>,
  chat: <><path d="M21 12a8 8 0 0 1-8 8H7l-4 3v-7a8 8 0 0 1 8-8h2a8 8 0 0 1 8 4Z" /></>,
  upload: <><path d="M12 16V3M7 8l5-5 5 5M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4" /></>,
  download: <><path d="M12 3v13M7 11l5 5 5-5M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4" /></>,
  shield: <><path d="M12 3 20 6v6c0 5-3.4 8.3-8 10-4.6-1.7-8-5-8-10V6z" /><path d="m8.5 12 2.3 2.3L15.5 9.5" /></>,
  pill: <><path d="M10.5 20.5a5 5 0 0 1-7-7l6-6a5 5 0 0 1 7 7z" /><path d="m6.5 9.5 8 8" /></>,
  truck: <><path d="M3 6h11v10H3zM14 9h4l3 4v3h-7" /><circle cx="7" cy="18" r="2" /><circle cx="17" cy="18" r="2" /></>,
  user: <><circle cx="12" cy="8" r="4" /><path d="M4.5 21a7.5 7.5 0 0 1 15 0" /></>,
  family: <><circle cx="9" cy="8" r="3" /><circle cx="17" cy="10" r="2.5" /><path d="M3 20a6 6 0 0 1 12 0M14 20a4 4 0 0 1 7-2.6" /></>,
  plus: <><path d="M12 5v14M5 12h14" /></>,
  location: <><path d="M12 21s7-5.6 7-12a7 7 0 1 0-14 0c0 6.4 7 12 7 12Z" /><circle cx="12" cy="9" r="2.5" /></>,
  phone: <><path d="M6 3h4l2 5-3 2a15 15 0 0 0 5 5l2-3 5 2v4a2 2 0 0 1-2 2C10.8 20 4 13.2 4 5a2 2 0 0 1 2-2Z" /></>,
  sparkle: <><path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z" /></>,
  grid: <><rect x="3" y="3" width="7" height="7" rx="2" /><rect x="14" y="3" width="7" height="7" rx="2" /><rect x="3" y="14" width="7" height="7" rx="2" /><rect x="14" y="14" width="7" height="7" rx="2" /></>,
  filter: <><path d="M4 5h16l-6 7v5l-4 2v-7z" /></>,
  sort: <><path d="M8 4v16M4 8l4-4 4 4M16 20V4M12 16l4 4 4-4" /></>,
  menu: <><path d="M4 7h16M4 12h16M4 17h16" /></>,
  logout: <><path d="M10 4H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h5M15 8l4 4-4 4M19 12H9" /></>,
  globe: <><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18" /></>,
  lock: <><rect x="4" y="10" width="16" height="11" rx="3" /><path d="M8 10V7a4 4 0 0 1 8 0v3" /></>,
  alert: <><path d="M12 3 22 21H2z" /><path d="M12 9v5M12 18h.01" /></>,
  info: <><circle cx="12" cy="12" r="9" /><path d="M12 11v6M12 7h.01" /></>,
  play: <><path d="M7 4l13 8-13 8z" /></>,
  heart: <><path d="M20.8 5.6a5.2 5.2 0 0 0-7.4 0L12 7l-1.4-1.4a5.2 5.2 0 0 0-7.4 7.4L12 21l8.8-8a5.2 5.2 0 0 0 0-7.4Z" /></>,
  inbox: <><path d="M4 5h16v14H4z" /><path d="M4 13h4l2 3h4l2-3h4" /></>,
  wallet: <><rect x="3" y="6" width="18" height="13" rx="3" /><path d="M3 10h18M16 14h2" /></>,
  card: <><rect x="3" y="5" width="18" height="14" rx="3" /><path d="M3 10h18M7 15h3" /></>,
  more: <><circle cx="5" cy="12" r="1.2" /><circle cx="12" cy="12" r="1.2" /><circle cx="19" cy="12" r="1.2" /></>,
  send: <><path d="M21 3 10.5 13.5M21 3l-7 18-3.5-7.5L3 10z" /></>,
  clipboard: <><rect x="5" y="4" width="14" height="17" rx="2.5" /><path d="M9 4V3h6v1M9 10h6M9 14h6M9 18h4" /></>,
  building: <><rect x="4" y="3" width="16" height="18" rx="2" /><path d="M8 7h2M14 7h2M8 11h2M14 11h2M8 15h2M14 15h2M10 21v-3h4v3" /></>,
  map: <><path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3z" /><path d="M9 3v15M15 6v15" /></>,
  back: <><path d="M20 12H4M10 6l-6 6 6 6" /></>,
};

export function Icon({ name, size = 20, className = '', strokeWidth = 1.8 }) {
  const paths = ICONS[name] || ICONS.sparkle;
  return (
    <svg
      className={`icon ${className}`}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths}
    </svg>
  );
}

export function ServiceIcon({ name, size = 26 }) {
  return (
    <span className={`service-glyph sg-${name}`}>
      <Icon name={name} size={size} />
    </span>
  );
}

/* A refined line-art set for the equipment marketplace. */
export function EquipmentArt({ kind, className = '' }) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const grad = `eq${uid}`;
  const common = { fill: 'none', stroke: '#2A1657', strokeWidth: 3.2, strokeLinecap: 'round', strokeLinejoin: 'round' };
  const soft = { fill: '#EDE7FF' };
  let art = null;
  if (kind === 'wheelchair') {
    art = (
      <>
        <circle cx="84" cy="108" r="25" {...common} />
        <circle cx="84" cy="108" r="17" stroke="#8F7BD9" strokeWidth="2" fill="none" />
        <circle cx="145" cy="116" r="10" {...common} />
        <path d="M84 83V58h28l9 34h24M98 72h22M103 92h30" {...common} />
        <path d="M82 58h34" stroke="#F26A3D" strokeWidth="5" strokeLinecap="round" fill="none" />
      </>
    );
  } else if (kind === 'oxygen') {
    art = (
      <>
        <rect x="62" y="34" width="66" height="92" rx="14" {...soft} stroke="#2A1657" strokeWidth="3.2" />
        <rect x="75" y="48" width="40" height="22" rx="6" fill="#fff" stroke="#8F7BD9" strokeWidth="2" />
        <path d="M82 59h25" stroke="#F26A3D" strokeWidth="3" strokeLinecap="round" />
        <path d="M78 92c14-10 28-10 38 0M128 54c18 3 20 19 8 28" {...common} />
        <circle cx="143" cy="84" r="6" fill="#DDF4EA" stroke="#2A1657" strokeWidth="2.4" />
      </>
    );
  } else if (kind === 'bed') {
    art = (
      <>
        <path d="M42 56v58M42 91h112M154 64v50M154 114v-9M30 120h136" {...common} />
        <path d="M42 82h112M56 56h20M56 56v26M136 56h18v26" {...common} />
        <rect x="60" y="84" width="88" height="20" rx="8" fill="#EDE7FF" stroke="#2A1657" strokeWidth="2.6" />
        <path d="M72 84v-8h26v8" fill="#fff" stroke="#8F7BD9" strokeWidth="2.2" />
      </>
    );
  } else if (kind === 'glucometer') {
    art = (
      <>
        <rect x="72" y="30" width="58" height="92" rx="15" fill="#EDE7FF" stroke="#2A1657" strokeWidth="3.2" />
        <rect x="84" y="43" width="34" height="24" rx="5" fill="#fff" stroke="#8F7BD9" strokeWidth="2" />
        <path d="M89 55h9l3-7 4 14 3-7h6" stroke="#F26A3D" strokeWidth="2.4" fill="none" strokeLinecap="round" />
        <circle cx="101" cy="86" r="9" fill="#fff" stroke="#2A1657" strokeWidth="2.4" />
        <path d="M130 68h24M130 82h17" stroke="#2A1657" strokeWidth="3" strokeLinecap="round" />
        <path d="M61 74c14-7 27-6 35 8" stroke="#D9CFEF" strokeWidth="10" strokeLinecap="round" fill="none" />
      </>
    );
  } else if (kind === 'walker') {
    art = (
      <>
        <path d="M60 112V48l20-12M140 112V48l-20-12M70 63h60M55 112h16M129 112h16" {...common} />
        <path d="M64 38h-8M136 38h-8" stroke="#F26A3D" strokeWidth="5" strokeLinecap="round" />
        <path d="M76 78h48" stroke="#8F7BD9" strokeWidth="2.4" strokeLinecap="round" />
      </>
    );
  } else {
    art = (
      <>
        <rect x="58" y="30" width="62" height="80" rx="14" fill="#EDE7FF" stroke="#2A1657" strokeWidth="3.2" />
        <rect x="71" y="43" width="36" height="26" rx="5" fill="#fff" stroke="#8F7BD9" strokeWidth="2" />
        <path d="M77 56h8l2-6 4 12 2-6h8" stroke="#F26A3D" strokeWidth="2.2" fill="none" strokeLinecap="round" />
        <circle cx="89" cy="87" r="8" fill="#fff" stroke="#2A1657" strokeWidth="2.3" />
        <path d="M120 62c17 0 17 26 0 26M120 88c9 14 20 14 29 6" {...common} />
      </>
    );
  }
  return (
    <svg className={`equip-art ${className}`} viewBox="0 0 200 150" aria-hidden="true">
      <defs>
        <linearGradient id={grad} x1="0" y1="0" x2="200" y2="150" gradientUnits="userSpaceOnUse">
          <stop stopColor="#F7F3FF" />
          <stop offset="1" stopColor="#EDE7FC" />
        </linearGradient>
      </defs>
      <rect width="200" height="150" rx="22" fill={`url(#${grad})`} />
      <circle cx="164" cy="30" r="20" fill="#fff" opacity=".5" />
      <circle cx="30" cy="128" r="26" fill="#E2D8FA" opacity=".55" />
      {art}
    </svg>
  );
}

/* Ambient blobs were retired with the flat colour system. Kept as a no-op so
   existing imports (Login) keep working until they are removed. */
export function Blobs() {
  return null;
}

/* Celebration confetti, same behaviour as the prototype. */
export function boom() {
  if (typeof document === 'undefined') return;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const colors = ['#6C4CF1', '#F26A3D', '#0E7C70', '#E0A229'];
  for (let i = 0; i < 60; i++) {
    const e = document.createElement('i');
    e.className = 'cf';
    e.style.background = colors[i % 4];
    e.style.left = '50%';
    e.style.top = '45%';
    document.body.appendChild(e);
    const a = Math.random() * 6.28;
    const d = 200 + Math.random() * 400;
    const anim = e.animate(
      [
        { transform: 'translate(0,0) rotate(0)' },
        { transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d + 300}px) rotate(${Math.random() * 720}deg)`, opacity: 0 },
      ],
      { duration: 1400 + Math.random() * 800, easing: 'cubic-bezier(.2,.8,.3,1)' }
    );
    anim.onfinish = () => e.remove();
  }
}
