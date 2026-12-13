import React from 'react';
import { FridgeObject } from './fridge';

/*
  More fridge-world objects for the doctor, nurse and admin portals.
  Same door, three owners: the doctor's clinic wall, the nurse's route
  card and the admin's notice board. Operational density lives in ruled
  ledger sheets, not in decorated cards.
*/

/* A working page on the door. The wallpaper is drawn once, in App.jsx. */
export function Wall({ id, labelledBy, className = '', children }) {
  return (
    <section className={`pg wall ${className}`} id={id} aria-labelledby={labelledBy}>
      <div className="wall-grid">{children}</div>
    </section>
  );
}

/* Plain page heading for the working routes: no eyebrow, no italic word. */
export const WallHead = ({ id, title, sub, children }) => (
  <header className="wall-head">
    <div>
      <h1 id={id} className="wall-title">{title}</h1>
      {sub && <p className="wall-sub">{sub}</p>}
    </div>
    {children && <div className="wall-tools">{children}</div>}
  </header>
);

/* The single dark plum door panel a portal is allowed. */
export function DoorPanel({ id, ar, hello, line, actions, aside, className = '' }) {
  return (
    <div className={`door-panel wall-door ${className}`}>
      <img className="door-mark" src="/wanes-logo-mark.png" alt="" aria-hidden="true" draggable="false" />
      <div className="wd-main">
        <p className="door-ar" dir="rtl" lang="ar">{ar}</p>
        <h1 id={id} className="door-hello">{hello}</h1>
        {line && <p className="door-line">{line}</p>}
        {actions && <div className="door-actions">{actions}</div>}
      </div>
      {aside && <div className="wd-aside">{aside}</div>}
    </div>
  );
}

/* A plain sheet of paper on the door, with an optional handwritten note. */
export function Paper({
  title, note, sub, hold = 'magnet', holdAt = 'center', tilt = 0, className = '', children, foot, headRight, ...rest
}) {
  return (
    <FridgeObject hold={hold} holdAt={holdAt} tilt={tilt} className={`fr-sheet ${className}`} {...rest}>
      {(title || note || headRight) && (
        <div className="sh-head">
          <div>
            {title && <h2 className="obj-title">{title}</h2>}
            {sub && <p className="obj-sub">{sub}</p>}
          </div>
          {headRight}
          {note && <span className="hand sh-note">{note}</span>}
        </div>
      )}
      {children}
      {foot && <div className="sh-foot">{foot}</div>}
    </FridgeObject>
  );
}

/*
  A ruled ledger sheet. `cols` is a CSS grid template shared by the
  head row and every LedgerRow, so the columns line up like a real ledger.
*/
export function Ledger({ cols, head, children, empty, className = '', ...rest }) {
  const rows = React.Children.toArray(children).filter(Boolean);
  return (
    <Paper className={`fr-ledger ${className}`} style={{ '--cols': cols }} {...rest}>
      {head && (
        <div className="lg-head" aria-hidden="true">
          {head.map((h, i) => <span key={i}>{h}</span>)}
        </div>
      )}
      {rows.length ? <ul className="lg-rows">{rows}</ul> : <p className="lg-empty">{empty}</p>}
    </Paper>
  );
}

export function LedgerRow({ children, selected, onSelect, label, className = '' }) {
  if (onSelect) {
    return (
      <li className={`lg-row is-pick ${selected ? 'is-on' : ''} ${className}`}>
        <button type="button" className="lg-pick" aria-pressed={!!selected} aria-label={label} onClick={onSelect} />
        {children}
      </li>
    );
  }
  return <li className={`lg-row ${className}`}>{children}</li>;
}

/* Quiet segmented control for filters and single choices. */
export function Seg({ label, options, value, onChange, className = '' }) {
  return (
    <div className={`fr-seg ${className}`} role="radiogroup" aria-label={label}>
      {options.map((o) => {
        const v = Array.isArray(o) ? o[0] : o;
        const t = Array.isArray(o) ? o[1] : o;
        const on = v === value;
        return (
          <button key={v} type="button" role="radio" aria-checked={on} className={on ? 'on' : ''} onClick={() => onChange(v)}>
            {t}
          </button>
        );
      })}
    </div>
  );
}

/* Tick boxes on paper, for multi choices (medicines, checklist, skills). */
export function Ticks({ label, options, value = [], onToggle, className = '' }) {
  return (
    <div className={`fr-ticks ${className}`} role="group" aria-label={label}>
      {options.map((o) => {
        const on = value.includes(o);
        return (
          <button key={o} type="button" role="checkbox" aria-checked={on} className={on ? 'on' : ''} onClick={() => onToggle(o)}>
            <span className="tk-box" aria-hidden="true">
              <svg viewBox="0 0 16 16"><path d="M3.5 8.5 6.6 11.4 12.6 4.6" /></svg>
            </span>
            {o}
          </button>
        );
      })}
    </div>
  );
}

/* A minus / value / plus stepper written on paper. */
export const Stepper = ({ label, value, onDec, onInc, small }) => (
  <div className={`fr-step ${small ? 'is-small' : ''}`} role="group" aria-label={label}>
    <button type="button" onClick={onDec} aria-label={`Lower ${label}`}>
      <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h10" /></svg>
    </button>
    <output aria-live="polite">{value}</output>
    <button type="button" onClick={onInc} aria-label={`Raise ${label}`}>
      <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h10M8 3v10" /></svg>
    </button>
  </div>
);

/* A rubber stamp, for a decision that is final. */
export const Stamp = ({ tone = 'ok', children }) => (
  <span className={`fr-stamp is-${tone}`}>{children}</span>
);

/* Tally marks drawn on paper: one stroke per item, every fifth crosses the four. */
function Marks({ n, tone }) {
  const groups = Math.ceil(n / 5);
  const w = groups * 34;
  return (
    <svg className={`tl-marks ${tone ? `is-${tone}` : ''}`} viewBox={`0 0 ${Math.max(w, 1)} 26`} width={w} height="26" aria-hidden="true">
      {Array.from({ length: groups }, (_, g) => {
        const k = Math.min(5, n - g * 5);
        const x = g * 34;
        return (
          <g key={g}>
            {Array.from({ length: Math.min(k, 4) }, (_, i) => (
              <path key={i} d={`M${x + 4 + i * 6} ${4 + (i % 2)}l${(i % 2) - 0.5} 19`} />
            ))}
            {k === 5 && <path d={`M${x} 19L${x + 26} 7`} />}
          </g>
        );
      })}
    </svg>
  );
}

export const Tally = ({ items, label }) => (
  <ul className="fr-tally" aria-label={label}>
    {items.map(([name, n, tone]) => (
      <li key={name}>
        <span className="tl-name">{name}</span>
        <Marks n={n} tone={tone} />
        <b className="tl-n">{n}</b>
      </li>
    ))}
  </ul>
);

/* Columns drawn in pen, for a week of numbers. With `today`, the last column is filled. */
export function PenBars({ data, labels, label, format = (v) => v, today = true }) {
  const max = Math.max(...data, 1);
  return (
    <figure className="fr-penbars" aria-label={label}>
      <ol>
        {data.map((v, i) => (
          <li key={i} className={today && i === data.length - 1 ? 'is-today' : ''}>
            <b>{format(v)}</b>
            <span className="pb-col" style={{ '--h': `${Math.max(4, (v / max) * 100)}%` }} aria-hidden="true" />
            <small>{labels[i]}</small>
          </li>
        ))}
      </ol>
    </figure>
  );
}

/* A tear-off pad with a glued plum binding along the top. */
export const Pad = ({ mark, className = '', children, tilt = 0, ...rest }) => (
  <FridgeObject hold="none" tilt={tilt} className={`fr-pad ${className}`} {...rest}>
    <span className="pad-glue" aria-hidden="true" />
    {mark && <span className="pad-mark" aria-hidden="true">{mark}</span>}
    {children}
  </FridgeObject>
);

/* A small stack of appointment cards: the top card is the live one. */
export const CardStack = ({ depth = 2, className = '', children }) => (
  <div className={`fr-stack ${className}`} style={{ '--depth': Math.min(depth, 3) }}>
    {Array.from({ length: Math.min(depth, 3) }, (_, i) => (
      <span key={i} className="st-back" style={{ '--i': i + 1 }} aria-hidden="true" />
    ))}
    {children}
  </div>
);

/* A wall calendar sheet hanging from two rings. */
export const WallCalendar = ({ day, weekday, month, className = '', children, tilt = 0 }) => (
  <FridgeObject hold="none" tilt={tilt} className={`fr-cal ${className}`}>
    <span className="cal-rings" aria-hidden="true"><i /><i /></span>
    <header className="cal-head">
      <b className="cal-day">{day}</b>
      <span><strong>{weekday}</strong><small>{month}</small></span>
    </header>
    {children}
  </FridgeObject>
);

/* A clipboard: a plum board with a binder clip holding the sheet. */
export const Clipboard = ({ className = '', children, tilt = 0, ...rest }) => (
  <FridgeObject hold="clip" tilt={tilt} className={`fr-board ${className}`} {...rest}>
    <div className="bd-sheet">{children}</div>
  </FridgeObject>
);
