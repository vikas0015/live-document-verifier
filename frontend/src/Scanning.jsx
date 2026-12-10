import React, { useEffect, useState } from 'react';
import { X, RefreshCw } from 'lucide-react';

const STAGES = [
  'Normalising image & quality gate',
  'Container & provenance forensics',
  'OCR and label-bound field resolution',
  'Specification, anchors & check digits',
  'Texture, tamper & AI-generation analysis',
  'Evidence fusion & fail-closed decision',
];

export default function Scanning({ scan, onClose, onRetry }) {
  const [n, setN] = useState(0);
  const failed = scan.state === 'error';
  useEffect(() => {
    if (failed) return;
    const t = setInterval(() => setN((x) => Math.min(x + 1, STAGES.length - 1)), 1700);
    return () => clearInterval(t);
  }, [failed]);

  return (
    <div className="scrim" role="dialog" aria-modal="true" aria-label="Scanning document">
      <div className="scan">
        <div className={`scanimg corner ${failed ? 'stop' : ''}`}><i />
          <img src={scan.preview} alt="Document being analysed" />
        </div>
        <div>
          <div className="eyebrow">{failed ? 'Scan interrupted' : 'Interrogating document'}</div>
          <h2 className="sec" style={{ fontSize: 44, margin: '10px 0 0' }}>{failed ? 'Something went wrong' : <>Reading every <span className="accent">pixel</span></>}</h2>
          <ul className="stages">
            {STAGES.map((s, i) => (
              <li key={s} className={failed ? (i < n ? 'done' : '') : i < n ? 'done' : i === n ? 'now' : ''}>
                <span className="dot">{i < n ? '✓' : i + 1}</span>{s}
              </li>
            ))}
          </ul>
          <p className="hint" style={{ marginTop: 14 }}>Stage progress is estimated while the engine runs one request; typical scans take 5–40 seconds on CPU.</p>
          {failed && <div className="err">{scan.error}</div>}
          <div className="row" style={{ marginTop: 20 }}>
            {failed && <button className="btn go" onClick={onRetry}><RefreshCw size={16} />Retry</button>}
            <button className="btn" onClick={onClose}><X size={16} />{failed ? 'Close' : 'Cancel view'}</button>
          </div>
        </div>
      </div>
    </div>
  );
}
