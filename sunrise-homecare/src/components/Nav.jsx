import React from 'react';
import { NAVS } from '../data';
import { useApp } from '../store';
import { Logo } from './art';

export default function Nav() {
  const { user, page, go, openSos } = useApp();
  const items = NAVS[user.role] || NAVS.patient;
  const dense = user.role !== 'patient' && items.length >= 7;

  return (
    <nav className={dense ? 'many' : undefined}>
      <div className="logo"><Logo /></div>
      {items.map(([p, label, icon], i) => (
        <button
          key={p}
          type="button"
          className={`nb ${page === p || (!page && i === 0) ? 'on' : ''}`}
          onClick={() => go(p)}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d={icon} /></svg>
          {label}
        </button>
      ))}
      {user.role === 'patient' && (
        <button type="button" className="sos" onClick={openSos}>📞 SOS 123</button>
      )}
    </nav>
  );
}
