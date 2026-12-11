import React, { useId } from 'react';

/* Illustrated avatar, ported 1:1 from the original prototype. */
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
        <path d="M60 36H64A27 27 0 0 1 64 92H60Z" fill="#FF6A3D" />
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

export function Logo({ size = 28 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="#fff" aria-hidden="true">
      <path d="M12 21s-8-5.2-8-11a4.6 4.6 0 0 1 8-3 4.6 4.6 0 0 1 8 3c0 5.800-8 11-8 11z" />
    </svg>
  );
}

export function Blobs() {
  return (
    <>
      <div className="blob b1" />
      <div className="blob b2" />
    </>
  );
}

/* Celebration confetti, same behaviour as the prototype. */
export function boom() {
  if (typeof document === 'undefined') return;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const colors = ['#6C4CF1', '#FF6A3D', '#00A88F', '#FFC24B'];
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
