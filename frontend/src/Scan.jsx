import React, { useEffect, useMemo, useRef, useState } from 'react';
import { UploadCloud, Camera, X, ScanLine, Layers, QrCode, Cpu, Fingerprint, FlaskConical, ScanFace } from 'lucide-react';
import { DOC_TYPES } from './util.js';

function useUrl(file) {
  const url = useMemo(() => (file ? URL.createObjectURL(file) : null), [file]);
  useEffect(() => () => url && URL.revokeObjectURL(url), [url]);
  return url;
}

function Drop({ label, hint, file, onFile, main }) {
  const ref = useRef(); const [over, setOver] = useState(false); const url = useUrl(file);
  const take = (f) => f && /^image\//.test(f.type) && onFile(f);
  return (
    <div className={`drop ${main ? 'main' : ''} ${over ? 'over' : ''} ${file ? 'corner' : ''}`} role="button" tabIndex={0}
      onClick={() => ref.current.click()} onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && ref.current.click()}
      onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)}
      onDrop={(e) => { e.preventDefault(); setOver(false); take(e.dataTransfer.files[0]); }}>
      <input ref={ref} type="file" accept="image/*" hidden onChange={(e) => take(e.target.files[0])} />
      {file ? (<><i /><img src={url} alt={label} /><span className="tag">{label}</span>
        <button className="x" aria-label={`Remove ${label}`} onClick={(e) => { e.stopPropagation(); onFile(null); }}><X size={14} /></button></>)
        : (<div><UploadCloud className="ic" /><b>{label}</b><small>{hint}</small></div>)}
    </div>
  );
}

function Camera_({ onShot, onClose }) {
  const v = useRef(); const [err, setErr] = useState('');
  const stream = useRef();
  useEffect(() => {
    navigator.mediaDevices?.getUserMedia({ video: { width: { ideal: 960 }, facingMode: 'user' } })
      .then((s) => { stream.current = s; v.current.srcObject = s; })
      .catch(() => setErr('Camera unavailable. Allow camera access or upload a photo instead.'));
    return () => stream.current?.getTracks().forEach((t) => t.stop());
  }, []);
  const snap = () => {
    const el = v.current, c = document.createElement('canvas');
    c.width = el.videoWidth; c.height = el.videoHeight; c.getContext('2d').drawImage(el, 0, 0);
    c.toBlob((b) => { onShot(b); onClose(); }, 'image/jpeg', 0.92);
  };
  return (
    <div className="modal" onClick={onClose}><div className="card camwrap" onClick={(e) => e.stopPropagation()}>
      <h3><ScanFace />Live face capture</h3>
      {err ? <div className="err">{err}</div> : <video ref={v} autoPlay playsInline muted />}
      <div className="row" style={{ marginTop: 16 }}>
        <button className="btn go" disabled={!!err} onClick={snap}><Camera size={16} />Capture</button>
        <button className="btn" onClick={onClose}>Cancel</button>
      </div>
    </div></div>
  );
}

const FAMILIES = [
  [Layers, 'Provenance', 'Container, EXIF and re-save traces reveal where an image really came from.'],
  [QrCode, 'Machine-readable', 'QR payloads and MRZ / check digits (Verhoeff, PAN, TD1/TD3) are re-computed, not trusted.'],
  [Fingerprint, 'Texture & tamper', 'ELA, noise, copy-move and splicing forensics, normalised for image quality.'],
  [Cpu, 'Learned AI detector', 'A ConvNeXt classifier looks for synthetic, generated documents.'],
];
const TICK = ['MRZ check digits', 'Verhoeff · Aadhaar', 'PAN entity code', 'ELA & noise forensics', 'QR integrity', 'Face match', 'Fail-closed decisions', 'Full audit trail'];

export default function Scan({ onRun }) {
  const [type, setType] = useState('Passport');
  const [front, setFront] = useState(null); const [back, setBack] = useState(null); const [live, setLive] = useState(null);
  const [cam, setCam] = useState(false); const livePrev = useUrl(live);

  const sample = async (name, file) => {
    const b = await (await fetch(`/samples/${file}`)).blob();
    setType('Passport'); setFront(new File([b], name, { type: 'image/jpeg' }));
  };

  return (
    <>
      <section className="hero">
        <div>
          <div className="eyebrow rise">Identity document forensics</div>
          <h1 className="display rise" style={{ '--i': 1 }}>Trust nothing.<br /><em>Verify</em> everything.</h1>
          <p className="lede rise" style={{ '--i': 2 }}>VeriGate interrogates passports, Aadhaar, PAN, visas and licences — reading fields, recomputing check digits, hunting for edits and synthetic imagery — then tells the officer exactly why.</p>
          <div className="facts rise" style={{ '--i': 3 }}>
            <div><b>6</b><span>document types</span></div>
            <div><b>4</b><span>evidence families</span></div>
            <div><b>0</b><span>silent guesses</span></div>
          </div>
        </div>

        <div className="card work rise" style={{ '--i': 2 }}>
          <h3><ScanLine />New scan</h3>
          <div className="types" role="radiogroup" aria-label="Document type">
            {DOC_TYPES.map((t) => <button key={t} role="radio" aria-checked={type === t} className={`chip ${type === t ? 'sel' : ''}`} onClick={() => setType(t)}>{t}</button>)}
          </div>
          <div className="drops">
            <Drop main label="Front side" hint="Drop an image or click · JPG / PNG, up to 10 MB" file={front} onFile={setFront} />
            <Drop label="Back side" hint="Optional · needed for Aadhaar" file={back} onFile={setBack} />
            <div className={`drop ${live ? 'corner' : ''}`} role="button" tabIndex={0} onClick={() => setCam(true)} onKeyDown={(e) => e.key === 'Enter' && setCam(true)}>
              {live ? (<><i /><img src={livePrev} alt="Live capture" style={{ transform: 'scaleX(-1)' }} /><span className="tag">Live face</span>
                <button className="x" aria-label="Remove live capture" onClick={(e) => { e.stopPropagation(); setLive(null); }}><X size={14} /></button></>)
                : (<div><Camera className="ic" /><b>Live face</b><small>Optional · face match</small></div>)}
            </div>
          </div>
          <div className="runbar">
            <div className="row">
              <button className="chip" onClick={() => sample('sample-passport.jpg', 'sample-passport.jpg')}><FlaskConical size={14} />Try sample</button>
              <button className="chip" onClick={() => sample('sample-passport-edited.jpg', 'sample-passport-edited.jpg')}><FlaskConical size={14} />Try edited sample</button>
            </div>
            <button className="btn go" disabled={!front} onClick={() => onRun({ front, back, live, type })}><ScanLine size={18} />Run forensic scan</button>
          </div>
          <p className="hint" style={{ margin: '14px 0 0' }}>Images are analysed by your own VeriGate backend and logged to its audit trail.</p>
        </div>
      </section>

      <div className="ticker" aria-hidden="true"><div>{[...TICK, ...TICK].map((t, i) => <span key={i}>{t}</span>)}</div></div>

      <section className="fam">
        {FAMILIES.map(([Ic, t, d], i) => (
          <div className="card rise" style={{ '--i': i }} key={t}><b className="n">0{i + 1}</b><Ic /><h4>{t}</h4><p>{d}</p></div>
        ))}
      </section>
      {cam && <Camera_ onShot={setLive} onClose={() => setCam(false)} />}
    </>
  );
}
