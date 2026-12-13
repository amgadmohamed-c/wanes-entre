import React, { useState } from 'react';
import { useApp } from '../store';
import { DEMO_ACCOUNTS, ROLE_META, detectRole } from '../auth';
import { Avatar, Blobs, Icon, Wordmark } from '../components/art';
import { P } from '../data';

const ROLE_ICON = { patient: 'user', doctor: 'stethoscope', nurse: 'nurse', admin: 'shield' };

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
      setError('Enter a valid email address, for example dr.neblo@wanes.health.');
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
    <div className="auth">
      <Blobs />
      <aside className="auth-visual">
        <div className="auth-brand"><Wordmark /></div>

        <div className="auth-copy">
          <span className="auth-chip"><i /> Care line open 24/7</span>
          <h1 className="serif">Serious care,<br /><em>at home.</em></h1>
          <p>
            One family health home for online doctors, trained caretakers, home labs and
            medical equipment — coordinated by people who know your story.
          </p>
        </div>

        <div className="auth-services">
          {[
            ['hands', 'Homecare & sitting'],
            ['stethoscope', 'Online doctors'],
            ['flask', 'Home laboratory'],
            ['wheelchair', 'Equipment'],
          ].map(([icon, label]) => (
            <span key={label} className="auth-service">
              <Icon name={icon} size={18} />
              {label}
            </span>
          ))}
        </div>

        <div className="auth-trust">
          <div><b>123</b><small>Urgent care line, day and night</small></div>
          <div><b>180+</b><small>Verified doctors online</small></div>
          <div><b>EGP 120<em>/hr</em></b><small>Trained caretakers, by the hour</small></div>
        </div>

        <div className="auth-people">
          <div className="auth-avatars">
            {[P[0], P[3], P[2]].map((p) => <Avatar key={p.id} o={p} size={42} />)}
            <span className="auth-avatars-more">+</span>
          </div>
          <small>Real care teams across Egypt — one continuous record for your family.</small>
        </div>
      </aside>

      <form className="auth-form" onSubmit={submit}>
        <div className="auth-mobile-brand"><Wordmark /></div>
        <span className="eyebrow">Sign in</span>
        <h2 className="serif">Welcome <em>back</em></h2>
        <p className="auth-sub">Your email decides your portal automatically.</p>

        <div className="field">
          <label htmlFor="email">Email</label>
          <div className="input-wrap">
            <Icon name="user" size={17} />
            <input
              id="email"
              className="in"
              type="email"
              inputMode="email"
              autoComplete="username"
              placeholder="you@wanes.health"
              value={email}
              onChange={(e) => { setEmail(e.target.value); setError(''); }}
            />
          </div>
        </div>

        <div className="field">
          <label htmlFor="password">Password</label>
          <div className="input-wrap">
            <Icon name="lock" size={17} />
            <input
              id="password"
              className="in"
              type={show ? 'text' : 'password'}
              autoComplete="current-password"
              placeholder="••••"
              value={password}
              onChange={(e) => { setPassword(e.target.value); setError(''); }}
            />
            <button type="button" className="pw-toggle" onClick={() => setShow((s) => !s)}>
              {show ? 'Hide' : 'Show'}
            </button>
          </div>
        </div>

        <div className={`auth-role ${meta ? 'on' : ''}`}>
          <span className="auth-role-icon">
            {meta && meta.avatar
              ? <Avatar o={meta.avatar} size={38} />
              : <Icon name={meta ? ROLE_ICON[role] : 'search'} size={19} />}
          </span>
          <div>
            <b>{meta ? meta.label : 'Portal detected from email'}</b>
            <small>{meta ? `${meta.who} · ${meta.note}` : 'Try dr., nurse, admin or any patient email.'}</small>
          </div>
          {meta && <span className="auth-role-tag">{meta.short}</span>}
        </div>

        {error && <div className="auth-error" role="alert"><Icon name="alert" size={16} /> {error}</div>}

        <button type="submit" className="btn b-vi auth-submit">
          {meta ? `Enter ${meta.label.toLowerCase()}` : 'Sign in'}
          <Icon name="arrow" size={18} />
        </button>

        <div className="auth-demo">
          <span className="eyebrow">Demo accounts · tap to fill</span>
          <div className="auth-demo-grid">
            {DEMO_ACCOUNTS.map((a) => {
              const m = ROLE_META[a.role];
              return (
                <button key={a.email} type="button" onClick={() => useDemo(a)}>
                  <span className="auth-demo-icon"><Icon name={ROLE_ICON[a.role]} size={17} /></span>
                  <span className="auth-demo-copy">
                    <b>{m.short}</b>
                    <small>{a.email}</small>
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <p className="auth-rules">
          <Icon name="lock" size={13} />
          Demo only. <code>admin*</code> → admin, <code>nurse*</code> → nurse,
          {' '}<code>dr*</code> / <code>doctor*</code> → doctor, anything else → patient.
          Any password with 4+ characters works.
        </p>
      </form>
    </div>
  );
}
