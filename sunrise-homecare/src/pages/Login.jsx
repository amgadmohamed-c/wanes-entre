import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useApp } from '../store';
import { DEMO_ACCOUNTS, ROLE_META, detectRole } from '../auth';
import { Wordmark } from '../components/art';
import VisitBag from '../components/VisitBag';

/* The visit bag mirrors the form (wiring ported from Mutune's SignIn):
 * focus swings the tag or slaps the seal on, every key jiggles the tag,
 * the caret (or the pointer) steers its gaze, the tools pack in as the
 * fields fill, and after ~20 s of quiet it dozes off. */
const MAX = 18; // characters that fit on a tag line
const DOZE_MS = 20000;
const ERROR_BEAT = 2600; // the bag tips, spills and rights itself
const SUCCESS_BEAT = 1000; // flap opens, tag flips to "On our way"
const REMEMBER_KEY = 'wanes.remember.v1';

const tail = (s) => (s.length > MAX ? `…${s.slice(-(MAX - 1))}` : s);
const clamp1 = (n) => Math.max(-1, Math.min(1, n));
const progressOf = (email, password) =>
  Math.min(email.trim().length / 14, 1) * 50 + Math.min(password.length / 4, 1) * 50;

/* "Ashraqat" -> "Ashraqat", "Dr. Neblo Adel" -> "Dr. Neblo", unknown -> local part of the email. */
function shortName(email) {
  const demo = DEMO_ACCOUNTS.find((a) => a.email === email);
  if (demo) {
    const [first, second] = ROLE_META[demo.role].who.split(' ');
    return /\.$|^Nurse$/.test(first) ? `${first} ${second}` : first;
  }
  const local = email.split('@')[0].split(/[._-]/)[0] || 'friend';
  return local.charAt(0).toUpperCase() + local.slice(1, 12);
}

const readRemembered = () => {
  try { return localStorage.getItem(REMEMBER_KEY) || ''; } catch { return ''; }
};

export default function Login() {
  const { signIn } = useApp();
  const [email, setEmail] = useState(readRemembered);
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [remember, setRemember] = useState(() => !!readRemembered());
  const [error, setError] = useState(null); // { field, text }
  const [busy, setBusy] = useState(false);
  const [hint, setHint] = useState(false);

  const bag = useRef(null);
  const sceneRef = useRef(null);
  const emailRef = useRef(null);
  const pwRef = useRef(null);
  const showRef = useRef(null);
  const focusedRef = useRef(null);
  const asleepRef = useRef(false);
  const idleRef = useRef(0);
  const beatRef = useRef(0);

  const role = detectRole(email);
  const meta = role ? ROLE_META[role] : null;
  const demo = DEMO_ACCOUNTS.find((a) => a.email === email.trim().toLowerCase());

  /* ---------- scene writers ---------- */
  const paint = useCallback(() => {
    const b = bag.current;
    if (!b) return;
    b.str('emailText', tail(email.trim()));
    b.str('passwordText', tail(show ? password : '•'.repeat(password.length)));
    b.enumv('role', detectRole(email) || 'none');
    b.num('progress', progressOf(email, password));
    b.bool('passwordVisible', show);
  }, [email, password, show]);

  useEffect(() => { paint(); }, [paint]);

  const wake = useCallback(() => {
    if (asleepRef.current) {
      asleepRef.current = false;
      bag.current?.bool('asleep', false);
    }
    clearTimeout(idleRef.current);
    idleRef.current = setTimeout(() => {
      asleepRef.current = true;
      bag.current?.bool('asleep', true);
    }, DOZE_MS);
  }, []);

  /* Gaze follows the caret: a point along the field, mapped into the scene. */
  const lookAt = (el) => {
    const c = sceneRef.current?.getBoundingClientRect();
    if (!el || !c) return;
    const f = el.getBoundingClientRect();
    let caret = Math.min(el.value.length / MAX, 1);
    try { caret = Math.min((el.selectionStart ?? el.value.length) / MAX, 1); } catch { /* email inputs */ }
    const fx = f.left + f.width * (0.15 + caret * 0.7);
    const fy = f.top + f.height / 2;
    bag.current?.num('lookX', clamp1((fx - (c.left + c.width / 2)) / (c.width * 0.9)));
    bag.current?.num('lookY', clamp1((fy - (c.top + c.height / 2)) / (c.height * 0.6)));
  };

  const syncFocus = () => {
    const a = document.activeElement;
    const which = a === emailRef.current ? 'email' : a === pwRef.current || a === showRef.current ? 'password' : 'none';
    focusedRef.current = which === 'none' ? null : which;
    bag.current?.enumv('focus', which);
    if (which === 'none') {
      bag.current?.num('lookX', 0);
      bag.current?.num('lookY', 0);
    }
  };

  const onFocusField = (e) => { wake(); syncFocus(); lookAt(e.target); };
  // Wait a tick so focus moving from the field to the Show button reads as one focus.
  const onBlurField = () => setTimeout(syncFocus, 0);
  const onKey = (e) => { wake(); bag.current?.fire('keystroke'); lookAt(e.target); };

  /* Flush the whole scene once the view model is bound. */
  const onBagReady = useCallback(() => {
    paint();
    syncFocus();
    bag.current?.enumv('status', 'idle');
    bag.current?.bool('asleep', false);
    wake();
  }, [paint, wake]); // eslint-disable-line react-hooks/exhaustive-deps

  /* With no field focused, the bag watches the pointer (damped in the file). */
  useEffect(() => {
    const onMove = (ev) => {
      wake();
      if (focusedRef.current) return;
      const c = sceneRef.current?.getBoundingClientRect();
      if (!c) return;
      bag.current?.num('lookX', clamp1((ev.clientX - (c.left + c.width / 2)) / (c.width * 0.8)));
      bag.current?.num('lookY', clamp1((ev.clientY - (c.top + c.height / 2)) / (c.height * 0.8)));
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('keydown', wake);
    wake();
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('keydown', wake);
      clearTimeout(idleRef.current);
      clearTimeout(beatRef.current);
    };
  }, [wake]);

  /* ---------- form ---------- */
  const fail = (field, text) => {
    setError({ field, text });
    setBusy(false);
    bag.current?.enumv('status', 'error');
    beatRef.current = setTimeout(() => bag.current?.enumv('status', 'idle'), ERROR_BEAT);
    (field === 'email' ? emailRef : pwRef).current?.focus();
  };

  const submit = (e) => {
    e.preventDefault();
    if (busy) return;
    wake();
    clearTimeout(beatRef.current);
    const addr = email.trim().toLowerCase();
    const b = bag.current;
    const live = !!b?.live();

    const finish = () => {
      if (!/^\S+@\S+\.\S+$/.test(addr)) {
        fail('email', 'Enter a full email address, for example dr.neblo@wanes.health.');
        return;
      }
      if (password.length < 4) {
        fail('password', 'Your password needs at least 4 characters.');
        return;
      }
      setError(null);
      try {
        if (remember) localStorage.setItem(REMEMBER_KEY, addr);
        else localStorage.removeItem(REMEMBER_KEY);
      } catch { /* private mode */ }
      if (!live) { signIn(addr); return; } // still image: nothing to wait for
      b.num('progress', 100);
      b.str('successText', shortName(addr));
      b.enumv('status', 'success');
      beatRef.current = setTimeout(() => signIn(addr), SUCCESS_BEAT);
    };

    setBusy(true);
    if (!live) { finish(); return; }
    b.enumv('status', 'submitting'); // lifted by the handle while we check
    beatRef.current = setTimeout(finish, 450);
  };

  const pickDemo = (account) => {
    wake();
    setEmail(account.email);
    setPassword(account.password);
    setError(null);
    bag.current?.fire('keystroke');
  };

  const emailErr = error?.field === 'email';
  const pwErr = error?.field === 'password';

  return (
    <div className="auth">
      <div className="auth-frame">
        <section className="auth-side">
          <header className="auth-brand"><Wordmark compact /></header>

          <form className="auth-form" onSubmit={submit} noValidate>
            <h1>Welcome back</h1>
            <p className="auth-sub">Sign in and your email opens the right portal.</p>

            <div className="auth-field">
              <label htmlFor="email">Email</label>
              <input
                id="email"
                ref={emailRef}
                className="auth-in"
                type="email"
                inputMode="email"
                autoComplete="username"
                placeholder="you@wanes.health"
                value={email}
                aria-invalid={emailErr || undefined}
                aria-describedby="email-note"
                onChange={(e) => { setEmail(e.target.value); setError(null); }}
                onKeyDown={onKey}
                onKeyUp={(e) => lookAt(e.target)}
                onClick={(e) => lookAt(e.target)}
                onFocus={onFocusField}
                onBlur={onBlurField}
              />
              <p id="email-note" className={`auth-note ${emailErr ? 'is-error' : ''}`} aria-live="polite">
                {emailErr ? error.text : meta ? `Opens the ${meta.label.toLowerCase()}` : ' '}
              </p>
            </div>

            <div className="auth-field">
              <label htmlFor="password">Password</label>
              <div className="auth-pw">
                <input
                  id="password"
                  ref={pwRef}
                  className="auth-in"
                  type={show ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  aria-invalid={pwErr || undefined}
                  aria-describedby={pwErr ? 'pw-note' : undefined}
                  onChange={(e) => { setPassword(e.target.value); setError(null); }}
                  onKeyDown={onKey}
                  onKeyUp={(e) => lookAt(e.target)}
                  onFocus={onFocusField}
                  onBlur={onBlurField}
                />
                <button
                  type="button"
                  ref={showRef}
                  className="auth-show"
                  aria-pressed={show}
                  aria-label={show ? 'Hide password' : 'Show password'}
                  onClick={() => { wake(); setShow((v) => !v); }}
                  onFocus={() => setTimeout(syncFocus, 0)}
                  onBlur={onBlurField}
                >
                  {show ? 'Hide' : 'Show'}
                </button>
              </div>
              {pwErr && <p id="pw-note" className="auth-note is-error" role="alert">{error.text}</p>}
            </div>

            <div className="auth-row">
              <label className="auth-check">
                <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} />
                Remember me
              </label>
              <button type="button" className="auth-link" aria-expanded={hint} aria-controls="forgot-note" onClick={() => setHint((v) => !v)}>
                Forgot password?
              </button>
            </div>
            {hint && (
              <p id="forgot-note" className="auth-note">
                This is a demo, so any password of 4 or more characters works.
              </p>
            )}

            <button type="submit" className="auth-submit" disabled={busy} aria-busy={busy}>
              {busy ? 'Signing in' : 'Sign in'}
            </button>

            <div className="auth-demo">
              <p id="demo-label">Try a demo account</p>
              <div className="auth-seg" role="group" aria-labelledby="demo-label">
                {DEMO_ACCOUNTS.map((a) => (
                  <button key={a.email} type="button" aria-pressed={demo?.email === a.email} onClick={() => pickDemo(a)}>
                    {ROLE_META[a.role].short}
                  </button>
                ))}
              </div>
            </div>
          </form>
        </section>

        <div className="auth-scene" ref={sceneRef}>
          <VisitBag ref={bag} onReady={onBagReady} />
        </div>
      </div>
    </div>
  );
}
