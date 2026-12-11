import React from 'react';
import { useApp } from '../store';
import { ROLE_META } from '../auth';

export default function AccountBar() {
  const { user, signOut } = useApp();
  if (!user) return null;
  const meta = ROLE_META[user.role];

  return (
    <div className="roles">
      <span className="mono">SIGNED IN AS</span>
      <span className="rl on" title={meta.label}>
        {meta.emoji} {user.name} · {meta.short}
      </span>
      <span className="acct-mail">{user.email}</span>
      <button type="button" className="rl" onClick={signOut}>Sign out ↗</button>
    </div>
  );
}
