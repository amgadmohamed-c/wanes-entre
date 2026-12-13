import React, { useEffect, useRef } from 'react';
import { NAVS, TOUR_STEPS } from '../data';
import { useApp } from '../store';
import { Icon } from './art';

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

  /* Keep the active item visible when the mobile bar overflows. */
  useEffect(() => {
    const box = scrollRef.current;
    const active = box?.querySelector('.rail-btn.on');
    if (!box || !active || box.scrollWidth <= box.clientWidth + 1) return;
    active.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
  }, [page, user.role]);

  /* A floating icon rail on the fridge door; a bottom bar on phones. */
  return (
    <nav className="rail" aria-label={`${user.role} navigation`}>
      <img className="rail-mark" src="/wanes-logo-mark.png" width="48" height="48" alt="WANES" draggable="false" />

      <div className="rail-list" ref={scrollRef}>
        {groups.map(([label, list]) => (
          <div className="rail-group" role="group" aria-label={label} key={label}>
            {list.map(([key, name], index) => (
              <button
                key={key}
                type="button"
                className={`rail-btn ${isOn(key, index) ? 'on' : ''} ${tourKey === key ? 'tour-focus' : ''}`}
                aria-current={page === key ? 'page' : undefined}
                aria-label={name}
                onClick={() => go(key)}
              >
                <Icon name={NAV_ICON[key] || 'sparkle'} size={20} />
                <span className="rail-tip" aria-hidden="true">{name}</span>
              </button>
            ))}
          </div>
        ))}
      </div>

      {user.role === 'patient' && (
        <button type="button" className="rail-sos" onClick={openSos} aria-label="SOS 123, urgent guidance">
          <b>SOS</b>
          <span className="rail-tip" aria-hidden="true">Urgent guidance</span>
        </button>
      )}
    </nav>
  );
}
