import React, { useEffect, useState } from 'react';

export const Card = ({ children, className = '', style, onClick, ...rest }) => (
  <div className={`card ${className}`} style={style} onClick={onClick} {...rest}>{children}</div>
);

export const HD = ({ children, badge, sp, style }) => (
  <div className="hd" style={style}>
    <h3 className="serif">{children}</h3>
    {sp && <div className="sp" />}
    {badge}
  </div>
);

export const PR = ({ tone = 'c', children }) => <span className={`pr ${tone}`}>{children}</span>;
export const Badge = ({ tone = 'n', children, style }) => <span className={`bd ${tone}`} style={style}>{children}</span>;

export const Row = ({ art, title, sub, right, style, onClick, className = '', grow = false }) => (
  <div
    className={`qr ${className}`}
    style={{ flex: grow ? 1 : '0 0 auto', cursor: onClick ? 'pointer' : undefined, ...style }}
    onClick={onClick}
  >
    {art}
    <div style={{ flex: 1, minWidth: 0 }}>
      <b>{title}</b>
      {sub && <small>{sub}</small>}
    </div>
    {right}
  </div>
);

export const Em = ({ e, size = 46, bg = 'var(--lil)' }) => (
  <span
    className="pv"
    style={{ background: bg, width: size, height: size, flex: `0 0 ${size}px`, fontSize: Math.round(size * 0.48) }}
  >
    {e}
  </span>
);

export function CountUp({ to, decimals = 0, duration = 1200 }) {
  const [val, setVal] = useState(0);
  useEffect(() => {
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

export const Stat = ({ e, bg = 'var(--lil)', value, label, count = false, decimals = 0 }) => (
  <div className="card sc">
    <div className="ic" style={{ background: bg }}>{e}</div>
    <div>
      {count ? <CountUp to={value} decimals={decimals} /> : <b>{value}</b>}
      <small>{label}</small>
    </div>
  </div>
);

export const Stats = ({ items, cols = 4 }) => (
  <div className={cols === 3 ? 'st3' : 'st4'}>
    {items.map((it, i) => (
      <Stat key={i} e={it.e} bg={it.bg} value={it.value} label={it.label} count={it.count} decimals={it.decimals || 0} />
    ))}
  </div>
);

export const Chips = ({ options, value, onPick, multi = false }) => (
  <div className="chips">
    {options.map((opt, i) => {
      const val = Array.isArray(opt) ? opt[0] : opt;
      const label = Array.isArray(opt) ? opt[1] : opt;
      const on = multi ? (value || []).includes(val) : value === val;
      return (
        <button key={i} type="button" className={`ch ${on ? 'on' : ''}`} onClick={() => onPick(val)}>
          {label}
        </button>
      );
    })}
  </div>
);

export const Top = ({ small, title, em, after, right, style }) => (
  <div className="top rise" style={style}>
    <div>
      <small>{small}</small>
      <h1 className="serif">{title} {em && <em>{em}</em>}{after ? ` ${after}` : ''}</h1>
    </div>
    <div className="sp" />
    {right}
  </div>
);

export const Empty = ({ icon = '🌿', title, sub }) => (
  <Row art={<Em e={icon} />} title={title} sub={sub} />
);

export function Journey({ index }) {
  const steps = [['📝', 'New'], ['🧭', 'Triaged'], ['👩‍⚕️', 'Assigned'], ['🏠', 'In progress'], ['✅', 'Completed']];
  return (
    <div className="jr">
      {steps.map(([icon, label], i) => (
        <div key={label} className={`js ${i < index ? 'd' : i === index ? 'n' : ''}`}>
          <i>{i < index ? '✓' : icon}</i>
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

export const Bars = ({ data, labels, color = 'var(--te)', height = 190 }) => {
  const max = Math.max(...data, 1);
  return (
    <div style={{ display: 'flex', alignItems: 'flex-end', gap: 10, height }}>
      {data.map((x, i) => (
        <div key={i} style={{ flex: 1, height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', alignItems: 'center', gap: 6 }}>
          <small style={{ fontWeight: 700 }}>{x || ''}</small>
          <i style={{ width: '100%', height: `${(x / max) * 72}%`, minHeight: 4, background: color, borderRadius: '10px 10px 4px 4px', animation: 'grh 1s' }} />
          <small style={{ color: 'var(--mut)' }}>{labels[i]}</small>
        </div>
      ))}
    </div>
  );
};

export const HBars = ({ items, colors = 'var(--vi)' }) => {
  const max = Math.max(...items.map((x) => x[1]), 1);
  return (
    <>
      {items.map((x, i) => (
        <div key={i}>
          <div className="ln" style={{ border: 0, padding: '0 0 6px' }}>
            <span>{x[0]}</span>
            <b>{x[2] || x[1]}</b>
          </div>
          <div className="bar">
            <i style={{ width: `${(x[1] / max) * 100}%`, background: Array.isArray(colors) ? colors[i % colors.length] : colors }} />
          </div>
        </div>
      ))}
    </>
  );
};

export const Spark = ({ data, color = 'var(--co)' }) => {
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
    <div style={{ position: 'relative', height: 12, background: 'var(--line)', borderRadius: 8, margin: '8px 0' }}>
      <div style={{ position: 'absolute', left: `${p(lo)}%`, width: `${p(hi) - p(lo)}%`, height: '100%', background: '#BFEBDD', borderRadius: 8 }} />
      <div style={{ position: 'absolute', left: `${p(value)}%`, top: -4, width: 20, height: 20, borderRadius: '50%', marginLeft: -10, background: bad ? 'var(--red)' : 'var(--te)', border: '3px solid var(--card)' }} />
    </div>
  );
};
