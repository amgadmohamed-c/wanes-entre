import React, { useEffect, useState } from 'react';
import { Icon } from './art';
import { useReveal } from '../hooks';

/* A single visual language for every emoji and icon used in the product. */
const EMOJI_ICON = {
  '📅': 'calendar', '🗓️': 'calendar', '⏰': 'clock', '⏱️': 'clock', '⏳': 'clock',
  '✅': 'check', '☑️': 'check', '✔️': 'check', '✕': 'close', '❌': 'close',
  '📥': 'inbox', '📦': 'bag', '🛍️': 'bag', '🛒': 'bag',
  '💰': 'wallet', '💳': 'card', '💵': 'wallet', '💸': 'wallet',
  '💉': 'nurse', '👩‍⚕️': 'nurse', '🧑‍⚕️': 'nurse', '🩺': 'stethoscope',
  '⭐': 'star', '🌟': 'star', '🎁': 'sparkle', '✨': 'sparkle', '💗': 'heart', '💖': 'heart',
  '📋': 'clipboard', '📄': 'file', '📝': 'file', '📎': 'file', '✍️': 'file',
  '🧪': 'flask', '🔬': 'flask', '🩻': 'pulse', '🫁': 'pulse', '🫀': 'heart',
  '⚠️': 'alert', '🚨': 'alert', '🚑': 'alert', '🚩': 'alert',
  '🧠': 'sparkle', '🧭': 'map', '🗺️': 'map', '🏥': 'building', '🏠': 'home', '🏡': 'home',
  '🧑': 'user', '👤': 'user', '👴': 'user', '👵': 'user',
  '🦽': 'wheelchair', '🚶': 'wheelchair', '🛏️': 'bed',
  '📞': 'phone', '☎️': 'phone', '💬': 'chat', '📹': 'video', '🎥': 'video',
  '🔔': 'bell', '🔍': 'search', '🔎': 'search', '🔒': 'lock', '🛡️': 'shield',
  '↩️': 'back', '🔁': 'pulse', '➡️': 'arrow', '↗️': 'arrow',
  '🌿': 'care', '🤝': 'hands', '💊': 'pill', '🩹': 'care', '🫧': 'pulse',
  '🎧': 'phone', '🏪': 'building', '🛵': 'truck', '🚗': 'truck', '🧑‍🤝‍🧑': 'family',
  '🔀': 'sort', '💡': 'info', 'ℹ️': 'info', '🌱': 'care',
  '🟢': 'pulse', '⚪': 'pulse', '⬜': 'check', '☕': 'care', '🎉': 'sparkle', '⚡': 'clock',
};

export function Glyph({ e, size = 22, className = '' }) {
  if (e == null || e === '') return null;
  if (React.isValidElement(e)) return e;
  const key = typeof e === 'string' ? e.trim() : '';
  const name = EMOJI_ICON[key];
  if (name) return <Icon name={name} size={size} className={className} />;
  return <span className={`glyph-emoji ${className}`} aria-hidden="true">{e}</span>;
}

export const Card = ({ children, className = '', style, onClick, ...rest }) => (
  <div className={`card ${className}`} style={style} onClick={onClick} {...rest}>{children}</div>
);

export const Section = ({ eyebrow, title, sub, right, className = '', style }) => (
  <div className={`section-head ${className}`} style={style}>
    <div>
      {eyebrow && <span className="eyebrow">{eyebrow}</span>}
      <h2 className="serif">{title}</h2>
      {sub && <p>{sub}</p>}
    </div>
    {right && <div className="section-side">{right}</div>}
  </div>
);

export const HD = ({ children, badge, sp, sub, style }) => (
  <div className="hd" style={style}>
    <div className="hd-copy">
      <h3 className="serif">{children}</h3>
      {sub && <small className="hd-sub">{sub}</small>}
    </div>
    {sp && <div className="sp" />}
    {badge && <div className="hd-badge">{badge}</div>}
  </div>
);

export const PR = ({ tone = 'c', children }) => <span className={`pr ${tone}`}>{children}</span>;
export const Badge = ({ tone = 'n', children, style }) => <span className={`bd ${tone}`} style={style}>{children}</span>;

export const Row = ({ art, title, sub, right, style, onClick, className = '', grow = false, ...rest }) => {
  const interactive = typeof onClick === 'function';
  return (
    <div
      className={`qr ${interactive ? 'qr-click' : ''} ${className}`}
      style={{ flex: grow ? 1 : '0 0 auto', ...style }}
      onClick={onClick}
      role={interactive ? 'button' : undefined}
      tabIndex={interactive ? 0 : undefined}
      onKeyDown={interactive ? (event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          onClick(event);
        }
      } : undefined}
      {...rest}
    >
      {art && <div className="qr-art">{typeof art === 'string' ? <Glyph e={art} /> : art}</div>}
      <div className="qr-copy">
        <b>{title}</b>
        {sub && <small>{sub}</small>}
      </div>
      {right && <div className="qr-right">{right}</div>}
    </div>
  );
};

/* Icon chips are always accent-soft; the old bg prop is accepted and ignored. */
export const Em = ({ e, size = 46 }) => (
  <span
    className="pv"
    style={{ width: size, height: size, flex: `0 0 ${size}px`, fontSize: Math.round(size * 0.44) }}
  >
    <Glyph e={e} size={Math.round(size * 0.48)} />
  </span>
);

export function CountUp({ to, decimals = 0, duration = 1200 }) {
  const [val, setVal] = useState(0);
  useEffect(() => {
    if (typeof window === 'undefined' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setVal(+to || 0);
      return undefined;
    }
    let raf;
    const t0 = performance.now();
    const tick = (t) => {
      const k = Math.min(1, (t - t0) / duration);
      setVal((+to || 0) * (1 - Math.pow(1 - k, 3)));
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [to, duration]);
  return <b>{(+val || 0).toFixed(decimals)}</b>;
}

export const Stat = ({ e, value, label, count = false, decimals = 0, tone }) => (
  <div className={`card sc ${tone ? `sc-${tone}` : ''}`}>
    <div className="ic"><Glyph e={e} size={24} /></div>
    <div className="sc-copy">
      {count ? <CountUp to={value} decimals={decimals} /> : <b>{value}</b>}
      <small>{label}</small>
    </div>
  </div>
);

export const Stats = ({ items, cols = 4 }) => (
  <div className={cols === 3 ? 'st3' : 'st4'}>
    {items.map((it, i) => (
      <div key={i} className="rise" style={{ '--i': i }}>
        <Stat e={it.e} value={it.value} label={it.label} count={it.count} decimals={it.decimals || 0} />
      </div>
    ))}
  </div>
);

export const Chips = ({ options, value, onPick, multi = false, className = '' }) => (
  <div className={`chips ${className}`}>
    {options.map((opt, i) => {
      const val = Array.isArray(opt) ? opt[0] : opt;
      const label = Array.isArray(opt) ? opt[1] : opt;
      const on = multi ? (value || []).includes(val) : value === val;
      return (
        <button
          key={i}
          type="button"
          aria-pressed={on}
          className={`ch ${on ? 'on' : ''}`}
          onClick={() => onPick(val)}
        >
          {label}
        </button>
      );
    })}
  </div>
);

export const Top = ({ small, title, em, after, right, style }) => (
  <div className="top rise" style={style}>
    <div className="top-copy">
      {small && <span className="eyebrow">{small}</span>}
      <h1 className="page-title serif">
        {title}{em && <> <em>{em}</em></>}{after ? ` ${after}` : ''}
      </h1>
    </div>
    <div className="sp" />
    {right && <div className="top-actions">{right}</div>}
  </div>
);

export const PageHeader = Top;

export const Empty = ({ icon = 'care', title, sub, action }) => (
  <div className="empty-state compact">
    <span className="empty-icon"><Glyph e={icon} size={26} /></span>
    <div>
      <b>{title}</b>
      {sub && <small>{sub}</small>}
    </div>
    {action}
  </div>
);

export const EmptyState = ({ icon = 'care', title, sub, action, className = '' }) => (
  <div className={`empty-state ${className}`}>
    <span className="empty-icon"><Glyph e={icon} size={30} /></span>
    <b>{title}</b>
    {sub && <small>{sub}</small>}
    {action && <div className="empty-action">{action}</div>}
  </div>
);

export const ErrorState = ({ title = 'Something went wrong', sub = 'Please try again in a moment.', action }) => (
  <div className="error-state" role="alert">
    <span className="error-icon"><Icon name="alert" size={24} /></span>
    <b>{title}</b>
    {sub && <small>{sub}</small>}
    {action}
  </div>
);

export const Skeleton = ({ w = '100%', h = 14, r = 8, className = '' }) => (
  <span className={`skeleton ${className}`} style={{ width: w, height: h, borderRadius: r }} aria-hidden="true" />
);

export const SkeletonCard = () => (
  <div className="card skeleton-card" aria-hidden="true">
    <Skeleton w={54} h={54} r={16} />
    <Skeleton w="62%" h={16} />
    <Skeleton w="86%" h={12} />
    <Skeleton w="44%" h={12} />
  </div>
);

export const Progress = ({ value = 0, max = 100, tone = 'violet', label }) => (
  <div className={`progress ${tone}`} role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={max} aria-label={label}>
    <i style={{ width: `${Math.min(100, Math.max(0, (value / max) * 100))}%` }} />
  </div>
);

export const Tabs = ({ items, value, onChange, className = '' }) => (
  <div className={`segmented ${className}`} role="tablist">
    {items.map((item) => {
      const val = Array.isArray(item) ? item[0] : item;
      const label = Array.isArray(item) ? item[1] : item;
      return (
        <button
          key={val}
          type="button"
          role="tab"
          aria-selected={value === val}
          className={`seg ${value === val ? 'on' : ''}`}
          onClick={() => onChange(val)}
        >
          {label}
        </button>
      );
    })}
  </div>
);

export function Reveal({ children, className = '', delay = 0, as: Tag = 'div', ...rest }) {
  const ref = useReveal();
  return (
    <Tag ref={ref} className={`reveal ${className}`} style={{ '--reveal-delay': `${delay}ms` }} {...rest}>
      {children}
    </Tag>
  );
}

export function Journey({ index }) {
  const steps = [
    ['file', 'New'],
    ['map', 'Triaged'],
    ['user', 'Assigned'],
    ['home', 'In progress'],
    ['check', 'Completed'],
  ];
  return (
    <div className="jr">
      {steps.map(([icon, label], i) => (
        <div key={label} className={`js ${i < index ? 'd' : i === index ? 'n' : ''}`} aria-current={i === index ? 'step' : undefined}>
          <i><Icon name={i < index ? 'check' : icon} size={18} /></i>
          {label}
        </div>
      ))}
    </div>
  );
}

export function Track({ avatar, pct }) {
  const fixed = pct != null;
  return (
    <div className="trk">
      <b style={fixed ? { animation: 'none', width: `${pct}%` } : undefined} />
      <div className="av" style={fixed ? { animation: 'none', left: `${pct}%` } : undefined}>{avatar}</div>
    </div>
  );
}

export const Bars = ({ data, labels, color = 'var(--accent)', height = 190 }) => {
  const max = Math.max(...data, 1);
  return (
    <div className="bars" style={{ height }}>
      {data.map((x, i) => (
        <div key={i} className="bar-col">
          <small>{x || ''}</small>
          <i style={{ height: `${(x / max) * 72}%`, minHeight: 4, background: color }} />
          <small className="bar-label">{labels[i]}</small>
        </div>
      ))}
    </div>
  );
};

export const HBars = ({ items, colors = 'var(--vi)' }) => {
  const max = Math.max(...items.map((x) => x[1]), 1);
  return (
    <div className="hbars">
      {items.map((x, i) => (
        <div key={i}>
          <div className="ln hb-line">
            <span>{x[0]}</span>
            <b>{x[2] || x[1]}</b>
          </div>
          <div className="bar">
            <i style={{ width: `${(x[1] / max) * 100}%`, background: Array.isArray(colors) ? colors[i % colors.length] : colors }} />
          </div>
        </div>
      ))}
    </div>
  );
};

export const Spark = ({ data, color = 'var(--accent)' }) => {
  const min = Math.min(...data);
  const max = Math.max(...data);
  const r = max - min || 1;
  const y = (v) => 50 - ((v - min) / r) * 40;
  return (
    <svg viewBox="0 0 260 60" width="100%" height="64" aria-hidden="true">
      <polyline points={data.map((v, i) => `${i * 60 + 10},${y(v)}`).join(' ')} fill="none" stroke={color} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      {data.map((v, i) => <circle key={i} cx={i * 60 + 10} cy={y(v)} r="4" fill={color} />)}
    </svg>
  );
};

export const RangeBar = ({ value, lo, hi }) => {
  const w = hi - lo;
  const mn = lo - w * 0.6;
  const mx = hi + w * 0.6;
  const p = (x) => Math.min(100, Math.max(0, ((x - mn) / (mx - mn)) * 100));
  const bad = value < lo || value > hi;
  return (
    <div className="range-bar" style={{ position: 'relative', height: 12, background: 'var(--line)', borderRadius: 8 }}>
      <div style={{ position: 'absolute', left: `${p(lo)}%`, width: `${p(hi) - p(lo)}%`, height: '100%', background: 'var(--ok-soft)', borderRadius: 8 }} />
      <div style={{ position: 'absolute', left: `${p(value)}%`, top: -4, width: 20, height: 20, borderRadius: '50%', marginLeft: -10, background: bad ? 'var(--red)' : 'var(--te)', border: '3px solid var(--card)' }} />
    </div>
  );
};

/* Compact pieces used by the marketplace and record views. */
export const Meta = ({ items }) => (
  <div className="meta-row">
    {items.map(([k, v]) => (
      <div key={k}>
        <small>{k}</small>
        <b>{v}</b>
      </div>
    ))}
  </div>
);

export const Note = ({ tone = 'violet', icon = 'info', title, children }) => (
  <div className={`note note-${tone}`}>
    <span className="note-icon"><Icon name={icon} size={18} /></span>
    <div>
      {title && <b>{title}</b>}
      <span>{children}</span>
    </div>
  </div>
);
