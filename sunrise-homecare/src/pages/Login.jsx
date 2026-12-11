import React, { useState } from 'react';
import { useApp } from '../store';
import { DEMO_ACCOUNTS, ROLE_META, detectRole } from '../auth';
import { Avatar, Blobs, Logo } from '../components/art';

export default function Login() {
  const { signIn } = useApp();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');

  const role = detectRole(email);
  const meta = role ? ROLE_META[role] : null;

  const submit = (e) => {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      setError('Enter a valid email address, for example dr.nour@sunrise.clinic.');
      return;
    }
    if (password.length < 4) {
      setError('Your password needs at least 4 characters (demo only).');
      return;
    }
    setError('');
    signIn(email.trim().toLowerCase());
  };

  const useDemo = (account) => {
    setEmail(account.email);
    setPassword(account.password);
    setError('');
  };

  return (
    <div className="login">
      <Blobs />
      <div className="lcard">
        <aside className="ll">
          <div className="llogo"><Logo size={30} /></div>
          <span className="chip"><i />Care line open 24/7</span>
          <h1 className="serif">Serious care, <em>at home</em></h1>
          <p>Online doctors, trained caretakers, home labs and medicine delivery — one clinic, four portals.</p>
          <div className="ll-trust">
            <div><b>123</b><small>Urgent care hotline, day and night</small></div>
            <div><b>180+</b><small>Verified doctors online</small></div>
            <div><b>EGP 120/hr</b><small>Trained caretakers, by the hour</small></div>
          </div>
          <small className="lnote">Triage · online doctors · elderly care &amp; sitting · labs · medicine · equipment<br />Built for families across Egypt.</small>
        </aside>

        <form className="lf" onSubmit={submit}>
          <small className="mono">SIGN IN</small>
          <h2 className="serif">Welcome <em>back</em></h2>
          <p className="lsub">Your email decides your portal automatically.</p>

          <div className="field">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              className="in"
              type="email"
              inputMode="email"
              autoComplete="username"
              placeholder="you@sunrise.clinic"
              value={email}
              onChange={(e) => { setEmail(e.target.value); setError(''); }}
            />
          </div>

          <div className="field">
            <label htmlFor="password">Password</label>
            <div style={{ position: 'relative' }}>
              <input
                id="password"
                className="in"
                type={show ? 'text' : 'password'}
                autoComplete="current-password"
                placeholder="••••"
                value={password}
                onChange={(e) => { setPassword(e.target.value); setError(''); }}
                style={{ paddingRight: 78 }}
              />
              <button
                type="button"
                className="ob"
                onClick={() => setShow((s) => !s)}
                style={{ position: 'absolute', right: 10, top: 9, background: 'var(--lil)', color: 'var(--vi)' }}
              >
                {show ? 'Hide' : 'Show'}
              </button>
            </div>
          </div>

          <div className={`lrole ${meta ? '' : 'none'}`}>
            {meta && meta.avatar ? (
              <Avatar o={meta.avatar} size={40} />
            ) : (
              <span className="avfall">{meta ? meta.emoji : '🔎'}</span>
            )}
            <div style={{ flex: 1, minWidth: 0 }}>
              <b>{meta ? meta.label : 'Portal detected from email'}</b>
              <small>{meta ? `${meta.emoji} ${meta.who} · ${meta.note}` : 'Try dr., nurse, admin or any patient email.'}</small>
            </div>
            {meta && <span className="pr c" style={{ background: 'var(--vi)' }}>{meta.short.toUpperCase()}</span>}
          </div>

          {error && <div className="lerr" role="alert">{error}</div>}

          <button type="submit" className="btn b-vi lgo">
            {meta ? `Enter ${meta.label.toLowerCase()} →` : 'Sign in →'}
          </button>

          <div>
            <small className="mono" style={{ fontSize: 11, letterSpacing: 1.5, color: 'var(--mut)' }}>DEMO ACCOUNTS · TAP TO FILL</small>
            <div className="ldemo">
              {DEMO_ACCOUNTS.map((a) => {
                const m = ROLE_META[a.role];
                return (
                  <button key={a.email} type="button" onClick={() => useDemo(a)}>
                    <span>{m.emoji}</span>
                    <span style={{ display: 'flex', flexDirection: 'column', gap: 1, minWidth: 0 }}>
                      <b style={{ fontSize: 12 }}>{m.short}</b>
                      <small style={{ color: 'var(--mut)', fontWeight: 500, fontSize: 10.5, overflow: 'hidden', textOverflow: 'ellipsis' }}>{a.email}</small>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <p className="lrules">
            Routing rules: <code>admin*</code> → admin, <code>nurse*</code> → nurse,
            {' '}<code>dr*</code> / <code>doctor*</code> → doctor, anything else → patient.
            Demo passwords accept any 4+ characters. Not real authentication.
          </p>
        </form>
      </div>
    </div>
  );
}
