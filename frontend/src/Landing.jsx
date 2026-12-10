import React from 'react';
import { ArrowRight, History, UploadCloud, ScanSearch, Gavel } from 'lucide-react';

const STEPS = [
  [UploadCloud, 'Upload', 'Drop in a passport, Aadhaar, PAN, visa or licence — front, back and an optional live face.'],
  [ScanSearch, 'Interrogate', 'OCR, check digits, tamper forensics and an AI-generation detector examine the image.'],
  [Gavel, 'Decide', 'Evidence is fused into a verdict with reasons. If anything is missing, it fails closed.'],
];

export default function Landing() {
  return (
    <>
      <section className="enter">
        <div>
          <div className="eyebrow rise">Border-grade document forensics</div>
          <h1 className="display rise" style={{ '--i': 1 }}>Every document<br />walks through <em>the gate.</em></h1>
          <p className="lede rise" style={{ '--i': 2 }}>VeriGate reads identity documents the way a careful officer would — then shows its working, signal by signal.</p>
          <div className="row rise" style={{ '--i': 3, marginTop: 30 }}>
            <a className="btn go" href="#/scan">Enter VeriGate <ArrowRight size={18} /></a>
            <a className="btn" href="#/audit"><History size={16} />Audit trail</a>
          </div>
        </div>

        <div className="gatewrap rise" style={{ '--i': 2 }} aria-hidden="true">
          <div className="gate">
            <div className="mock">
              <div className="photo" /><div className="ln w60" /><div className="ln w80" /><div className="ln w45" />
              <div className="mrz"><span /><span /></div>
            </div>
            <div className="sweep" />
          </div>
          <span className="float f1">Check digit · valid</span>
          <span className="float f2">Noise inconsistency · 4%</span>
          <span className="float f3 hot">Verdict · Manual review</span>
        </div>
      </section>

      <section className="steps">
        {STEPS.map(([Ic, t, d], i) => (
          <div className="card rise" style={{ '--i': i }} key={t}><b className="n">0{i + 1}</b><Ic /><h4>{t}</h4><p>{d}</p></div>
        ))}
      </section>

      <section className="band">
        <h2 className="sec">Ready to screen a <span className="accent">document?</span></h2>
        <a className="btn go" href="#/scan">Start a scan <ArrowRight size={18} /></a>
      </section>
    </>
  );
}
