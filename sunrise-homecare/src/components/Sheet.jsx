import React, { useEffect, useState } from 'react';
import { useApp } from '../store';
import { Avatar } from './art';
import { TQ } from '../data';

export default function Sheet() {
  const { sheet, setSheet, confirmBooking, go, openSos, triPick, toast } = useApp();
  const [time, setTime] = useState('');
  const [channel, setChannel] = useState('Video');

  useEffect(() => {
    if (sheet?.kind === 'book') {
      setTime(sheet.provider.t[0]);
      setChannel('Video');
    }
  }, [sheet]);

  if (!sheet) return null;

  const close = () => setSheet(null);

  const runPrimary = () => {
    if (sheet.kind === 'book') {
      confirmBooking(sheet.provider, time);
      return;
    }
    const action = sheet.primary?.action;
    if (action === 'sos') {
      openSos();
      return;
    }
    if (action === 'care') {
      close();
      go('care');
      return;
    }
    if (action === 'bookNurse') {
      close();
      go('visits');
      return;
    }
    close();
  };

  let body = null;
  if (sheet.kind === 'sos') {
    body = (
      <>
        <div style={{ fontSize: 64 }} className="fl">📞</div>
        <h4 style={{ color: 'var(--red)' }}>Call 123 now</h4>
        <p>Do not wait for an online answer. Keep the patient still and stay with them.</p>
        <button
          type="button"
          className="btn"
          style={{ background: 'var(--red)', color: '#fff', width: '100%', justifyContent: 'center', boxShadow: '0 5px 0 #9c211a' }}
          onClick={() => toast('Dialing 123 now…')}
        >
          Call 123
        </button>
      </>
    );
  } else if (sheet.kind === 'book') {
    const p = sheet.provider;
    body = (
      <>
        <div className="fl" style={{ display: 'inline-block' }}><Avatar o={p} size={120} /></div>
        <h4>{p.n}</h4>
        <p>{p.s} · ★ {p.r}</p>
        <div className="tm">
          {p.t.map((t) => (
            <button key={t} type="button" className={`ch ${time === t ? 'on' : ''}`} onClick={() => setTime(t)}>{t}</button>
          ))}
        </div>
        <div className="opts" style={{ gridTemplateColumns: '1fr 1fr' }}>
          {['📹 Video', '💬 Chat'].map((c) => (
            <button key={c} type="button" className={`op ${channel === c ? 'on' : ''}`} onClick={() => setChannel(c)}>{c}</button>
          ))}
        </div>
        <small className="muted sheet-note">Online consultation only. Doctors do not make home visits.</small>
        <button
          type="button"
          className="btn b-vi"
          style={{ width: '100%', justifyContent: 'center' }}
          onClick={() => confirmBooking(p, time)}
        >
          Confirm · EGP {p.p}
        </button>
      </>
    );
  } else if (sheet.kind === 'triage') {
    const step = sheet.step;
    body = (
      <>
        <div className="agent-badge"><span className="ai-dot" /> AI care agent · step {step + 1} of 4</div>
        <p className="mono" style={{ fontSize: 13, letterSpacing: 1.5 }}>SYMPTOM CHECK</p>
        <h4>{TQ[step][0]}</h4>
        <div className="opts">
          {TQ[step][1].map((o, j) => (
            <button key={o} type="button" className="op" onClick={() => triPick(step, j)}>{o}</button>
          ))}
        </div>
        <button
          type="button"
          className="btn"
          style={{ background: 'var(--red)', color: '#fff', width: '100%', justifyContent: 'center', boxShadow: '0 5px 0 #9c211a' }}
          onClick={openSos}
        >
          📞 Emergency? Call 123
        </button>
      </>
    );
  } else if (sheet.kind === 'result') {
    const art = sheet.art || {};
    body = (
      <>
        <div
          className="stamp"
          style={sheet.tone === 'red' ? { color: 'var(--red)', borderColor: 'var(--red)' } : undefined}
        >
          {sheet.title}
        </div>
        <div style={{ margin: '14px 0' }}>
          {art.type === 'avatar' && <div className="fl" style={{ display: 'inline-block' }}><Avatar o={art.o} size={120} /></div>}
          {art.type === 'emoji' && <div className="fl" style={{ fontSize: 64 }}>{art.char}</div>}
        </div>
        <p>{sheet.message}</p>
        <button type="button" className="btn b-co" style={{ width: '100%', justifyContent: 'center' }} onClick={runPrimary}>
          {sheet.primary?.label || 'Done'}
        </button>
      </>
    );
  }

  return (
    <div className="sheet on" onClick={(e) => { if (e.target === e.currentTarget) close(); }}>
      <div className="pane">
        <button type="button" className="x" onClick={close} aria-label="Close">✕</button>
        {body}
      </div>
    </div>
  );
}
