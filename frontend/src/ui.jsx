import React from 'react';

export const LogoMark = () => (
  <i aria-hidden="true">
    <svg viewBox="0 0 24 24" fill="none"><path d="M5 21V11a7 7 0 0 1 14 0v10" stroke="#0b0907" strokeWidth="2.8" strokeLinecap="round" /><circle cx="12" cy="13" r="2.3" fill="#0b0907" /></svg>
  </i>
);

export function Gauge({ score = 0, label = 'RISK SCORE', tone }) {
  const r = 100, c = Math.PI * r, v = Math.max(0, Math.min(100, score));
  return (
    <div className="gauge" role="img" aria-label={`${label} ${v} of 100`}>
      <svg viewBox="0 0 240 132">
        <defs>
          <linearGradient id="gg" x1="0" x2="1"><stop offset="0" stopColor="#c9f25b" /><stop offset=".55" stopColor="#ffb347" /><stop offset="1" stopColor="#ff4d6d" /></linearGradient>
        </defs>
        <path d="M20 120 A100 100 0 0 1 220 120" fill="none" stroke="rgba(255,232,200,.1)" strokeWidth="14" strokeLinecap="round" />
        <path d="M20 120 A100 100 0 0 1 220 120" fill="none" stroke="url(#gg)" strokeWidth="14" strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={c * (1 - v / 100)} style={{ transition: 'stroke-dashoffset 1.4s cubic-bezier(.16,1,.3,1)' }} />
      </svg>
      <div className="num" style={tone ? { color: `var(--${tone})` } : null}>{v}<small>{label}</small></div>
    </div>
  );
}

export const Bar = ({ value, good = false, off = false }) => (
  <div className={`bar ${good ? 'good' : ''} ${off ? 'off' : ''}`}><i style={{ width: `${Math.max(2, Math.min(100, (value || 0) * 100))}%` }} /></div>
);
