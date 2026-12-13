import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useApp } from '../store';
import { Avatar, EquipmentArt, Icon } from './art';
import { Badge, Chips, Glyph, Meta, Note, Progress } from './ui';
import { TQ, PROVIDER_META, CARE_REVIEWS } from '../data';
import { useAutoFocus, useBodyLock, useEscape } from '../hooks';

export default function Sheet() {
  const {
    sheet, setSheet, confirmBooking, go, openSos, triPick, toast, orderEquipment, openBook,
  } = useApp();
  const [time, setTime] = useState('');
  const [channel, setChannel] = useState('Video');
  const paneRef = useRef(null);

  const close = useCallback(() => setSheet(null), [setSheet]);

  useEffect(() => {
    if (sheet?.kind === 'book') {
      const p = sheet.provider;
      setTime(p.t?.[0] || '');
      setChannel('Video');
    }
  }, [sheet]);

  useBodyLock(!!sheet);
  useEscape(!!sheet, close);
  useAutoFocus(!!sheet, paneRef);

  if (!sheet) return null;

  const runPrimary = () => {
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
    if (action === 'visits' || action === 'bookNurse') {
      close();
      go('visits');
      return;
    }
    close();
  };

  const providerMeta = (item) => PROVIDER_META[item?.id] || {};

  let body = null;

  if (sheet.kind === 'sos') {
    body = (
      <div className="sheet-sos">
        <div className="sheet-sos-icon"><Icon name="phone" size={34} /></div>
        <span className="eyebrow">Urgent care · 24/7</span>
        <h3 className="serif">Call 123 now</h3>
        <p>Do not wait for an online answer. Keep the patient still, stay with them, and follow the operator’s guidance.</p>
        <div className="sheet-sos-points">
          <span><Icon name="check" size={15} /> Stay on the line</span>
          <span><Icon name="check" size={15} /> Unlock the door</span>
          <span><Icon name="check" size={15} /> Bring medicines</span>
        </div>
        <a className="btn b-em" href="tel:123" onClick={() => toast('Dialing 123 now…')}>
          <Icon name="phone" size={18} /> Call 123
        </a>
        <button type="button" className="link-btn" onClick={close}>Close</button>
      </div>
    );
  } else if (sheet.kind === 'book') {
    const p = sheet.provider;
    const meta = providerMeta(p);
    const isOnline = p.k === 'Doctor';
    body = (
      <div className="sheet-book">
        <div className="sheet-provider">
          <Avatar o={p} size={84} />
          <div>
            <span className="eyebrow">{isOnline ? 'Online consultation' : 'Home visit'}</span>
            <h3 className="serif">{p.n}</h3>
            <small>{p.s} · ★ {p.r} · {meta.exp || 8} yrs</small>
          </div>
          <Badge tone="n">{isOnline ? 'Video / chat' : 'At home'}</Badge>
        </div>
        <p className="sheet-bio">{meta.bio || 'A verified Wanes provider with a gentle, family-first approach.'}</p>
        <div className="sheet-section">
          <b>Choose a time</b>
          <Chips options={p.t || []} value={time} onPick={setTime} />
        </div>
        {isOnline && (
          <div className="sheet-section">
            <b>How would you like to talk?</b>
            <div className="channel-row">
              {[['Video', 'video'], ['Chat', 'chat']].map(([label, icon]) => (
                <button
                  key={label}
                  type="button"
                  className={`channel ${channel === label ? 'on' : ''}`}
                  onClick={() => setChannel(label)}
                >
                  <Icon name={icon} size={18} />
                  {label}
                </button>
              ))}
            </div>
          </div>
        )}
        <Note tone="violet" icon="info">
          {isOnline
            ? 'Online consultation only. Doctors do not make home visits, but a caretaker can be arranged separately when hands-on help is needed.'
            : 'A verified professional comes to the address on your case. The care team confirms the visit before it starts.'}
        </Note>
        <button type="button" className="btn b-vi sheet-cta" onClick={() => confirmBooking(p, time)}>
          Confirm · EGP {p.p || p.rate}
          <Icon name="arrow" size={17} />
        </button>
      </div>
    );
  } else if (sheet.kind === 'profile') {
    const caretaker = sheet.caretaker;
    const p = sheet.provider;
    const subject = caretaker || p;
    const meta = providerMeta(subject);
    const isCaretaker = !!caretaker;
    body = (
      <div className="sheet-profile">
        <div className="profile-hero">
          <Avatar o={caretaker ? caretaker.o : p} size={104} />
          <div className="profile-copy">
            <span className="eyebrow">{isCaretaker ? 'Trained caretaker' : subject.k}</span>
            <h3 className="serif">{subject.n}</h3>
            <small>{subject.s} · ★ {subject.r}</small>
            <div className="profile-pills">
              <span><Icon name="star" size={13} /> {meta.reviews || 90} reviews</span>
              <span><Icon name="user" size={13} /> {meta.exp || subject.exp || 8} yrs</span>
              <span><Icon name="globe" size={13} /> {meta.langs || subject.langs || 'Arabic · English'}</span>
            </div>
          </div>
        </div>
        <p className="sheet-bio">{meta.bio || subject.bio}</p>
        <Meta items={[
          ['Qualifications', meta.quals || subject.quals || 'Verified by Wanes'],
          ['Next available', meta.next || subject.avail || 'Today'],
          ['Languages', meta.langs || subject.langs || 'Arabic · English'],
        ]} />
        <div className="profile-tags">
          {(subject.tags || [subject.s, 'Verified', 'Background checked']).map((tag) => (
            <span key={tag} className="badge-soft">{tag}</span>
          ))}
        </div>
        {isCaretaker && (
          <div className="profile-reviews">
            <div className="profile-reviews-head">
              <b>Family reviews</b>
              <span className="stars">★★★★★</span>
            </div>
            {CARE_REVIEWS.slice(0, 2).map((r) => (
              <div className="profile-review" key={r.n}>
                <div><b>{r.n}</b><small>{r.rel} · {r.d}</small></div>
                <p>{r.t}</p>
              </div>
            ))}
          </div>
        )}
        <button
          type="button"
          className="btn b-vi sheet-cta"
          onClick={() => {
            if (isCaretaker) {
              close();
              go('visits');
              toast(`Choose ${caretaker.n} in Homecare`);
            } else {
              openBook(p);
            }
          }}
        >
          {isCaretaker ? `Book ${caretaker.n.split(' ')[0]}` : `Book online · EGP ${p.p}`}
          <Icon name="arrow" size={17} />
        </button>
      </div>
    );
  } else if (sheet.kind === 'product') {
    const item = sheet.product;
    body = (
      <div className="sheet-product">
        <div className="product-hero">
          <EquipmentArt kind={item.art} />
          <div className="product-badges">
            {item.badge && <span className="badge-coral">{item.badge}</span>}
            <span className="badge-soft">{item.condition} · {item.mode}</span>
          </div>
        </div>
        <span className="eyebrow">{item.cat} · {item.seller}</span>
        <h3 className="serif">{item.name}</h3>
        <div className="product-meta">
          <b className="product-price">{item.priceLabel}</b>
          <span className="stars">★ {item.rating}</span>
          <small>{item.orders} orders · {item.stock}</small>
        </div>
        <p className="sheet-bio">{item.desc}</p>
        <div className="product-specs">
          {item.specs.map((spec) => (
            <span key={spec}><Icon name="check" size={15} /> {spec}</span>
          ))}
        </div>
        <Note tone="mint" icon="shield">
          {item.verified ? 'This seller is verified by Wanes and inspected before delivery.' : 'This seller is under review. Wanes confirms condition before delivery.'}
        </Note>
        <button
          type="button"
          className="btn b-co sheet-cta"
          onClick={() => {
            orderEquipment(item.name, item.priceLabel);
            close();
          }}
        >
          {item.mode === 'Rent' ? 'Request rental' : 'Order now'} · {item.priceLabel}
          <Icon name="arrow" size={17} />
        </button>
      </div>
    );
  } else if (sheet.kind === 'triage') {
    const step = sheet.step;
    body = (
      <div className="sheet-triage">
        <div className="sheet-agent"><span className="ai-dot" /> AI care agent · step {step + 1} of 4</div>
        <Progress value={step + 1} max={4} tone="violet" label={`Step ${step + 1} of 4`} />
        <span className="eyebrow">Symptom check</span>
        <h3 className="serif">{TQ[step][0]}</h3>
        <div className="opts">
          {TQ[step][1].map((o, j) => (
            <button key={o} type="button" className="op" onClick={() => triPick(step, j)}>
              <span>{o}</span>
              <Icon name="chevron" size={16} />
            </button>
          ))}
        </div>
        <button type="button" className="btn b-em" onClick={openSos}>
          <Icon name="phone" size={17} /> Emergency? Call 123
        </button>
        <small className="sheet-disclaimer">This routes your care. It is not a diagnosis. A clinician reviews urgent cases.</small>
      </div>
    );
  } else if (sheet.kind === 'result') {
    const art = sheet.art || {};
    body = (
      <div className={`sheet-result ${sheet.tone === 'red' ? 'danger' : ''}`}>
        <div className={`result-icon ${sheet.tone === 'red' ? 'danger' : ''}`}>
          <Icon name={sheet.tone === 'red' ? 'alert' : 'check'} size={26} />
        </div>
        <span className="eyebrow">{sheet.tone === 'red' ? 'Call now' : 'Saved to your case'}</span>
        <h3 className="serif">{sheet.title}</h3>
        {art.type === 'avatar' && <Avatar o={art.o} size={92} />}
        {art.type === 'emoji' && (
          <div className="result-glyph"><Glyph e={art.char} size={42} /></div>
        )}
        <p>{sheet.message}</p>
        {sheet.primary?.action === 'sos' ? (
          <a className="btn b-em sheet-cta" href="tel:123" onClick={() => toast('Dialing 123 now…')}>
            <Icon name="phone" size={18} /> Call 123
          </a>
        ) : (
          <button type="button" className="btn b-vi sheet-cta" onClick={runPrimary}>
            {sheet.primary?.label || 'Done'}
            <Icon name="arrow" size={17} />
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="sheet on" onClick={(e) => { if (e.target === e.currentTarget) close(); }}>
      <div className="pane" ref={paneRef} role="dialog" aria-modal="true">
        <button type="button" className="x" onClick={close} aria-label="Close">
          <Icon name="close" size={20} />
        </button>
        {body}
      </div>
    </div>
  );
}
