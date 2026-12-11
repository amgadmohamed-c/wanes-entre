import React from 'react';
import { useApp } from '../store';

export default function Toast() {
  const { toastState } = useApp();
  if (!toastState) return null;
  return <div className="tst" key={toastState.id}>{toastState.msg}</div>;
}
