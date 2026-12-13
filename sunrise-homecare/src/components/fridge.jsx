import React, { useId } from 'react';

/*
  The family fridge. Every block on a fridge-world screen is a real object
  held to the door: a slip, an envelope, a blister strip, a receipt.
  Shared by the portals so they can adopt the same world later.
*/

/* The logo's motif (concentric arcs + house + cradling hands), redrawn as
   plain line art for the wallpaper only. The logo itself always comes from the PNGs. */
function Motif({ x = 0, y = 0 }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M24.6 95.4A50 50 0 0 1 24.6 24.6M95.4 24.6A50 50 0 0 1 95.4 95.4" />
      <path d="M28.9 91.1A44 44 0 0 1 28.9 28.9M91.1 28.9A44 44 0 0 1 91.1 91.1" />
      <path d="M41 61 60 44l19 17M46 57v23h28V57" />
      <path d="M52 80c-5-4-7-10-4-15M68 80c5-4 7-10 4-15" />
      <path d="M60 58c-3 4-3 8 0 10 3-2 3-6 0-10z" />
    </g>
  );
}

/* Tone-on-tone door wallpaper, fixed behind the app. */
export function FridgeWallpaper() {
  const id = `fw${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  return (
    <svg className="fridge-wallpaper" aria-hidden="true" focusable="false">
      <defs>
        <pattern id={id} width="260" height="260" patternUnits="userSpaceOnUse">
          <g fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
            <Motif x={10} y={10} />
            <Motif x={140} y={140} />
            <Motif x={140} y={-120} />
            <Motif x={-120} y={140} />
          </g>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}

/* A round honey magnet. */
export const Magnet = ({ className = '', style }) => (
  <span className={`fr-magnet ${className}`} style={style} aria-hidden="true" />
);

/* A small binder clip, for slips. */
export const Clip = () => (
  <svg className="fr-clip" viewBox="0 0 48 30" aria-hidden="true" focusable="false">
    <path d="M15 16V4.5a2.5 2.5 0 0 1 5 0V16M28 16V4.5a2.5 2.5 0 0 1 5 0V16" fill="none" stroke="#9a90b5" strokeWidth="1.8" />
    <path d="M10 13h28l3 15H7z" fill="#3b2a63" />
    <path d="M9.5 24h29" stroke="#52407e" strokeWidth="1.5" />
  </svg>
);

/*
  Any object on the door. `tilt` in degrees (kept within 1.5).
  `hold` picks what keeps it on the door: magnet, clip or none.
*/
export function FridgeObject({
  as: Tag = 'div', tilt = 0, hold = 'magnet', holdAt = 'center', className = '', style, children, ...rest
}) {
  return (
    <Tag
      className={`fr-obj ${className}`}
      style={{ '--tilt': `${Math.max(-1.5, Math.min(1.5, tilt))}deg`, ...style }}
      {...rest}
    >
      {hold === 'magnet' && <Magnet className={`at-${holdAt}`} />}
      {hold === 'clip' && <Clip />}
      {children}
    </Tag>
  );
}

/* A paper slip (prescriptions, notes). */
export const Slip = ({ className = '', children, ...rest }) => (
  <FridgeObject hold="clip" className={`fr-slip ${className}`} {...rest}>{children}</FridgeObject>
);

/* One horizontal capsule, violet + honey, as in the login mascot. */
const Capsule = () => (
  <svg viewBox="0 0 40 18" aria-hidden="true" focusable="false">
    <path d="M20 1H10a8 8 0 0 0 0 16h10z" fill="var(--accent)" />
    <path d="M20 1h10a8 8 0 0 1 0 16H20z" fill="var(--honey)" />
    <path d="M8 5.5h7" stroke="#fff" strokeOpacity=".55" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

/*
  Blister pill strip. `total` capsules, the first `used` are popped.
  `fresh` is the index of a capsule that should play the pop once.
*/
export function Blister({ total = 12, used = 0, fresh = -1, label }) {
  return (
    <ol className="fr-blister" aria-label={label}>
      {Array.from({ length: total }, (_, i) => {
        const popped = i < used;
        return (
          <li
            key={i}
            className={`fr-cell ${popped ? 'is-popped' : ''} ${i === fresh ? 'is-fresh' : ''}`}
            aria-hidden="true"
          >
            <span className="fr-bubble"><Capsule /></span>
          </li>
        );
      })}
    </ol>
  );
}

/* Lab envelope. The flap opens on hover or focus to show the report inside. */
export function Envelope({ onOpen, from, title, note, cta = 'View report', tilt = 0 }) {
  return (
    <FridgeObject as="button" type="button" tilt={tilt} hold="magnet" holdAt="left" className="fr-envelope" onClick={onOpen}>
      <span className="env-back" aria-hidden="true" />
      <span className="env-sheet" aria-hidden="true"><i /><i /><i /><i /></span>
      <span className="env-front">
        <span className="env-copy">
          <small>{from}</small>
          <b>{title}</b>
          <span className="env-cta">{cta}</span>
          {note && <span className="hand">{note}</span>}
        </span>
      </span>
      <span className="env-flap" aria-hidden="true" />
    </FridgeObject>
  );
}

/*
  Appointment card with a perforated stub. Pass `stub` to show it;
  `tearing` plays the tear once and calls `onTorn` when the stub has left.
*/
export const Ticket = ({ children, stub, tearing = false, onTorn, tilt = 0, className = '' }) => (
  <FridgeObject tilt={tilt} className={`fr-ticket ${stub ? 'has-stub' : 'is-torn'} ${className}`}>
    <div className="tk-main">{children}</div>
    {stub && (
      <div
        className={`tk-stub ${tearing ? 'is-tearing' : ''}`}
        onAnimationEnd={(e) => { if (e.target === e.currentTarget && tearing) onTorn?.(); }}
      >
        {stub}
      </div>
    )}
  </FridgeObject>
);

/* Tear-off receipt with a zigzag bottom edge. */
export const Receipt = ({ head, children, foot, tilt = 0, className = '' }) => (
  <FridgeObject tilt={tilt} className={`fr-receipt ${className}`}>
    <div className="rc-paper">
      {head && <header className="rc-head">{head}</header>}
      {children}
      {foot && <footer className="rc-foot">{foot}</footer>}
    </div>
  </FridgeObject>
);

/* A pinned phone-list sheet on ruled rows. `note` is its one handwritten title. */
export const PhoneList = ({ note, children, foot, holder, tilt = 0, className = '' }) => (
  <FridgeObject tilt={tilt} hold={holder ? 'none' : 'magnet'} holdAt="left" className={`fr-phonelist ${className}`}>
    {holder}
    {note && <h2 className="hand pl-note">{note}</h2>}
    <ul className="pl-rows">{children}</ul>
    {foot && <div className="pl-foot">{foot}</div>}
  </FridgeObject>
);
