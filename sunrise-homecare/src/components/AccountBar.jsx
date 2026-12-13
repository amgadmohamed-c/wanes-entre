import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useApp } from '../store';
import { ROLE_META } from '../auth';
import { NAVS, SERVICE_CATALOG, P, CARETAKERS, EQUIPMENT } from '../data';
import { Avatar, Icon, Wordmark } from './art';
import { Glyph } from './ui';
import { useBodyLock, useEscape, useAutoFocus } from '../hooks';

const NOTIF_ROUTE = {
  Doctor: 'care',
  Lab: 'rec',
  'Care team': 'visits',
  AI: 'tri',
  Nurse: 'visits',
  Pharmacy: 'orders',
  Vendor: 'orders',
};

export default function AccountBar() {
  const { user, page, go, db, signOut, openBook, setSheet, toast, startTour } = useApp();
  const [searchOpen, setSearchOpen] = useState(false);
  const [q, setQ] = useState('');
  const [notifOpen, setNotifOpen] = useState(false);
  const [seen, setSeen] = useState(false);
  const searchRef = useRef(null);
  const paneRef = useRef(null);

  const meta = ROLE_META[user.role];
  const nav = NAVS[user.role] || NAVS.patient;
  const current = nav.find((n) => n[0] === page) || nav[0];

  const index = useMemo(() => {
    const pages = nav.map(([route, label]) => ({ kind: 'page', route, label, sub: `${meta.label} page` }));
    const services = SERVICE_CATALOG.map((s) => ({
      kind: 'service', route: s.route, label: s.title, sub: s.desc, icon: s.icon,
    }));
    const people = P.map((p) => ({
      kind: 'provider', label: p.n, sub: `${p.s} · ★ ${p.r}`, provider: p, avatar: p,
    }));
    const caretakers = CARETAKERS.map((c) => ({
      kind: 'caretaker', label: c.n, sub: `${c.s} · EGP ${c.rate}/hr`, caretaker: c, avatar: c.o,
    }));
    const equipment = EQUIPMENT.map((e) => ({
      kind: 'equipment', label: e.name, sub: `${e.mode} · ${e.priceLabel} · ${e.seller}`, product: e,
    }));
    return { pages, services, people, caretakers, equipment };
  }, [nav, meta.label]);

  const results = useMemo(() => {
    const term = q.trim().toLowerCase();
    const pick = (list) => (term ? list.filter((r) => `${r.label} ${r.sub}`.toLowerCase().includes(term)) : list);
    return {
      pages: pick(index.pages).slice(0, 4),
      services: pick(index.services).slice(0, 4),
      people: [...pick(index.people), ...pick(index.caretakers)].slice(0, 4),
      equipment: pick(index.equipment).slice(0, 3),
    };
  }, [q, index]);

  const totalResults = results.pages.length + results.services.length + results.people.length + results.equipment.length;

  useEscape(searchOpen, () => setSearchOpen(false));
  useEscape(notifOpen, () => setNotifOpen(false));
  useBodyLock(searchOpen);
  useAutoFocus(searchOpen, paneRef);

  useEffect(() => {
    const onKey = (event) => {
      const tag = event.target?.tagName;
      const typing = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || event.target?.isContentEditable;
      if ((event.metaKey || event.ctrlKey) && String(event.key).toLowerCase() === 'k') {
        event.preventDefault();
        setSearchOpen(true);
      } else if (event.key === '/' && !typing && !searchOpen) {
        event.preventDefault();
        setSearchOpen(true);
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [searchOpen]);

  useEffect(() => {
    if (!searchOpen) setQ('');
  }, [searchOpen]);

  const choose = (r) => {
    setSearchOpen(false);
    if (r.kind === 'page' || r.kind === 'service') go(r.route);
    else if (r.kind === 'provider') openBook(r.provider);
    else if (r.kind === 'caretaker') { go('visits'); toast(`Viewing ${r.caretaker.n}`); }
    else if (r.kind === 'equipment') setSheet({ kind: 'product', product: r.product });
  };

  const openNotif = () => {
    setNotifOpen((v) => !v);
    setSeen(true);
  };

  const openNotification = (n) => {
    setNotifOpen(false);
    if (user.role !== 'patient') return;
    const route = NOTIF_ROUTE[n[3]] || 'home';
    go(route);
  };

  return (
    <header className="topbar">
      <div className="tb-left">
        <div className="tb-mobile-brand"><Wordmark compact /></div>
        <div className="crumbs">
          <span className="crumbs-portal">{meta.short} portal</span>
          <Icon name="chevron" size={14} />
          <b>{current[1]}</b>
        </div>
      </div>

      <div className="tb-actions">
        {user.role === 'patient' && (
          <button type="button" className="tb-tour" onClick={startTour} title="Replay the guided demo">
            <Icon name="play" size={14} />
            <span>Demo tour</span>
          </button>
        )}

        <button type="button" className="tb-search" onClick={() => setSearchOpen(true)} aria-label="Search Wanes">
          <Icon name="search" size={18} />
          <span className="tb-search-text">Search services, people, equipment…</span>
          <kbd>⌘K</kbd>
        </button>

        <div className="tb-notif">
          <button
            type="button"
            className="tb-icon"
            aria-label="Notifications"
            aria-expanded={notifOpen}
            onClick={openNotif}
          >
            <Icon name="bell" size={19} />
            {!seen && <i className="tb-dot" />}
          </button>
          {notifOpen && (
            <>
              <div className="pop-scrim" onClick={() => setNotifOpen(false)} />
              <div className="notif-pop" role="dialog" aria-label="Notifications">
                <div className="notif-head">
                  <b>Notifications</b>
                  <span className="badge-soft">Live</span>
                </div>
                <div className="notif-list">
                  {db.EV.slice(0, 6).map((n, i) => (
                    <button type="button" className="notif-item" key={`${n[1]}${i}`} onClick={() => openNotification(n)}>
                      <span className="notif-icon"><Glyph e={n[0]} size={17} /></span>
                      <span className="notif-copy">
                        <b>{n[1]}</b>
                        <small>{n[2]} · {n[3]}</small>
                      </span>
                    </button>
                  ))}
                </div>
                <button type="button" className="notif-foot" onClick={() => { setNotifOpen(false); go(user.role === 'patient' ? 'rec' : nav[0][0]); }}>
                  {user.role === 'patient' ? 'Open health record' : 'Open overview'}
                  <Icon name="arrow" size={15} />
                </button>
              </div>
            </>
          )}
        </div>

        <div className="tb-account" title={`${user.name} · ${user.email}`}>
          {meta.avatar ? <Avatar o={meta.avatar} size={38} /> : (
            <span className="tb-initials">{user.name.split(' ').map((s) => s[0]).slice(0, 2).join('')}</span>
          )}
          <span className="tb-account-copy">
            <b>{user.name}</b>
            <small>{meta.short}</small>
          </span>
        </div>

        <div className="roles">
          <button type="button" className="rl" onClick={signOut} aria-label="Sign out">
            <Icon name="logout" size={16} />
            <span>Sign out</span>
          </button>
        </div>
      </div>

      {searchOpen && (
        <div className="cmdk" role="dialog" aria-modal="true" aria-label="Search">
          <div className="cmdk-scrim" onClick={() => setSearchOpen(false)} />
          <div className="cmdk-panel" ref={paneRef}>
            <div className="cmdk-field">
              <Icon name="search" size={20} />
              <input
                ref={searchRef}
                data-autofocus
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search pages, services, doctors, equipment…"
                aria-label="Search query"
              />
              <button type="button" className="cmdk-esc" onClick={() => setSearchOpen(false)}>Esc</button>
            </div>
            <div className="cmdk-body">
              {totalResults === 0 && (
                <div className="cmdk-empty">
                  <Icon name="search" size={26} />
                  <b>No matches for “{q}”</b>
                  <small>Try a service like “lab”, a doctor, or “wheelchair”.</small>
                </div>
              )}
              {results.pages.length > 0 && (
                <div className="cmdk-group">
                  <span className="cmdk-label">Pages</span>
                  {results.pages.map((r) => (
                    <button type="button" className="cmdk-row" key={r.route} onClick={() => choose(r)}>
                      <span className="cmdk-ic"><Icon name="grid" size={17} /></span>
                      <span><b>{r.label}</b><small>{r.sub}</small></span>
                      <Icon name="arrow" size={15} />
                    </button>
                  ))}
                </div>
              )}
              {results.services.length > 0 && (
                <div className="cmdk-group">
                  <span className="cmdk-label">Services</span>
                  {results.services.map((r) => (
                    <button type="button" className="cmdk-row" key={r.label} onClick={() => choose(r)}>
                      <span className="cmdk-ic"><Icon name={r.icon} size={17} /></span>
                      <span><b>{r.label}</b><small>{r.sub}</small></span>
                      <Icon name="arrow" size={15} />
                    </button>
                  ))}
                </div>
              )}
              {results.people.length > 0 && (
                <div className="cmdk-group">
                  <span className="cmdk-label">People</span>
                  {results.people.map((r) => (
                    <button type="button" className="cmdk-row" key={r.label} onClick={() => choose(r)}>
                      <Avatar o={r.avatar} size={32} />
                      <span><b>{r.label}</b><small>{r.sub}</small></span>
                      <Icon name="arrow" size={15} />
                    </button>
                  ))}
                </div>
              )}
              {results.equipment.length > 0 && (
                <div className="cmdk-group">
                  <span className="cmdk-label">Equipment</span>
                  {results.equipment.map((r) => (
                    <button type="button" className="cmdk-row" key={r.label} onClick={() => choose(r)}>
                      <span className="cmdk-ic"><Icon name="wheelchair" size={17} /></span>
                      <span><b>{r.label}</b><small>{r.sub}</small></span>
                      <Icon name="arrow" size={15} />
                    </button>
                  ))}
                </div>
              )}
            </div>
            <div className="cmdk-foot">
              <span><kbd>↑</kbd><kbd>↓</kbd> to browse</span>
              <span><kbd>Esc</kbd> to close</span>
              <span className="cmdk-brand"><Icon name="care" size={13} /> Wanes care search</span>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
