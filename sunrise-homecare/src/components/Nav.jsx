import React, { useEffect, useRef } from 'react';
import { NAVS, TOUR_STEPS } from '../data';
import { useApp } from '../store';
import { Icon, Wordmark } from './art';

const NAV_ICON = {
  home: 'home', tri: 'pulse', care: 'stethoscope', visits: 'hands', orders: 'bag', rec: 'folder', plans: 'sparkle',
  nurse1: 'calendar', nreq: 'inbox', npat: 'user', nurse2: 'file', nsch: 'calendar', nearn: 'wallet',
  doc1: 'clock', doc2: 'plus', dpat: 'user', dapp: 'calendar', dres: 'flask', dpap: 'file', dins: 'grid',
  adm1: 'grid', acas: 'clipboard', aord: 'bag', aops: 'map', adm2: 'shield', ausr: 'user', afin: 'wallet', asaf: 'shield',
};

const GROUPS = {
  patient: [
    ['Care', ['home', 'tri', 'care', 'visits']],
    ['Manage', ['orders', 'rec', 'plans']],
  ],
  nurse: [
    ['Field', ['nurse1', 'nreq', 'nsch']],
    ['Patients', ['npat', 'nurse2']],
    ['Work', ['nearn']],
  ],
  doctor: [
    ['Consults', ['doc1', 'doc2', 'dapp']],
    ['Patients', ['dpat', 'dres', 'dpap']],
    ['Insights', ['dins']],
  ],
  admin: [
    ['Overview', ['adm1', 'acas', 'aord', 'aops']],
    ['Network', ['adm2', 'ausr']],
    ['Business', ['afin', 'asaf']],
  ],
};

export default function Nav() {
  const { user, page, go, openSos, tour } = useApp();
  const scrollRef = useRef(null);
  const items = NAVS[user.role] || NAVS.patient;
  const tourKey = tour != null ? TOUR_STEPS[tour]?.route : null;
  const byKey = Object.fromEntries(items.map((item) => [item[0], item]));
  const groups = (GROUPS[user.role] || GROUPS.patient)
    .map(([label, keys]) => [label, keys.map((k) => byKey[k]).filter(Boolean)])
    .filter(([, list]) => list.length);

  const isOn = (key, index) => page === key || (!page && index === 0);

  /* Keep the active item visible when the mobile dock overflows. */
  useEffect(() => {
    const box = scrollRef.current;
    const active = box?.querySelector('.nb.on');
    if (!box || !active || box.scrollWidth <= box.clientWidth + 1) return;
    active.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
  }, [page, user.role]);

  return (
    <nav className="nav" aria-label={`${user.role} navigation`}>
      <div className="nav-brand">
        <Wordmark />
      </div>

      <div className="nav-scroll" ref={scrollRef}>
        {groups.map(([label, list]) => (
          <div className="nav-group" key={label}>
            <span className="nav-group-label">{label}</span>
            {list.map(([key, name], index) => (
              <button
                key={key}
                type="button"
                className={`nb ${isOn(key, index) ? 'on' : ''} ${tourKey === key ? 'tour-focus' : ''}`}
                aria-current={page === key ? 'page' : undefined}
                onClick={() => go(key)}
              >
                <span className="nb-icon"><Icon name={NAV_ICON[key] || 'sparkle'} size={20} /></span>
                <span className="nb-label">{name}</span>
              </button>
            ))}
          </div>
        ))}
      </div>

      <div className="nav-foot">
        <a className="nav-help" href="tel:123">
          <span className="nav-help-icon"><Icon name="phone" size={18} /></span>
          <span>
            <b>Care line · 123</b>
            <small>Answering day and night</small>
          </span>
        </a>
        {user.role === 'patient' ? (
          <button type="button" className="sos" onClick={openSos}>
            <span className="sos-icon"><Icon name="alert" size={18} /></span>
            <span>
              <b>SOS 123</b>
              <small>Urgent guidance</small>
            </span>
          </button>
        ) : (
          <div className="nav-role-chip">
            <span className="dot" />
            {user.role} portal
          </div>
        )}
      </div>
    </nav>
  );
}
