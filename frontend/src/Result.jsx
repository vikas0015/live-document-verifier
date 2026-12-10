import React, { useEffect, useState } from 'react';
import { ShieldAlert, ScanLine, Printer, Copy, Check, FileSearch, Fingerprint, MessageSquareQuote, ScanFace, Cpu, ListChecks } from 'lucide-react';
import { fetchRecord, errorMessage } from './api.js';
import { Gauge, Bar } from './ui.jsx';
import { statusMeta, reasonText, pct, fmtDate } from './util.js';

const LABELS = { name: 'Name', full_name: 'Name', dob: 'Date of birth', document_number: 'Document no.', expiry_date: 'Expiry', nationality: 'Nationality', sex: 'Sex', gender: 'Gender', address: 'Address' };
const label = (k) => LABELS[k] || k.replaceAll('_', ' ');
const val = (f) => (f && typeof f === 'object' ? f.value : f);

function Sig({ name, v, hint, good, off }) {
  return (
    <div className="sig">
      <div className="top"><span>{name}</span><span className="v" style={off ? { color: 'var(--faint)' } : null}>{off ? 'offline' : pct(v)}</span></div>
      <Bar value={v} good={good} off={off || v == null} />
      {hint && <small>{hint}</small>}
    </div>
  );
}

export default function Result({ id, live }) {
  const cached = live && String(live.data?.id) === String(id) ? live : null;
  const [data, setData] = useState(cached?.data || null);
  const [err, setErr] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (cached) { setData(cached.data); return; }
    setData(null); setErr('');
    fetchRecord(id).then(setData).catch((e) => setErr(errorMessage(e)));
  }, [id, cached]);

  if (err) return <div className="empty"><h2 className="sec">Record not found</h2><p>{err}</p><a className="btn" href="#/audit">Back to audit trail</a></div>;
  if (!data) return <div className="empty">Loading report…</div>;

  const dec = data.decision || {}; const meta = statusMeta(dec.status || data.prediction);
  const ai = data.ai_analysis || {}; const tp = data.tampering_analysis || {}; const iq = data.image_quality || {};
  const dv = data.document_validity || {}; const face = data.face_verification || {}; const gem = data.gemini || {};
  const risk = data.risk?.score ?? data.risk_score ?? 0;
  const reasons = dec.reason_codes || data.reason_codes || [];
  const fields = Object.entries(data.extracted_fields || {}).filter(([, f]) => val(f));
  const offline = ai.model_loaded === false || ai.is_weights_loaded === false;
  const weakPix = (tp.flags || []).some((f) => String(f).includes('PIXEL_FORENSICS_LIMITED'));
  const summary = gem.summary || data.explanation;
  const action = dec.officer_action || (dec.requires_manual_review ? 'Route this document to a human officer for manual verification.' : meta.blurb);

  const copy = async () => { await navigator.clipboard.writeText(JSON.stringify(data, null, 2)); setCopied(true); setTimeout(() => setCopied(false), 1800); };

  return (
    <div className={`t-${meta.tone}`}>
      <section className="verdict">
        <div>
          <div className="eyebrow">Scan #{data.id} · {data.document_type} · {fmtDate(data.created_at)}</div>
          <h1 className="rise">{meta.label}</h1>
          <p className="act rise" style={{ '--i': 1 }}>{action}</p>
          <div className="row rise" style={{ '--i': 2 }}>
            <span className="pill">{meta.label.toUpperCase()}</span>
            <span className="chip">Confidence {pct(dec.confidence ?? dec.decision_confidence)}</span>
            {data.filename && <span className="chip mono" style={{ fontSize: 12 }}>{data.filename}</span>}
          </div>
        </div>
        <Gauge score={risk} tone={meta.tone} />
      </section>

      {offline && (
        <div className="banner t-amber"><ShieldAlert /><div><b>AI-generation detector offline.</b> The ConvNeXt model weights were not loaded, so this scan was not checked for synthetic imagery and an authentic verdict cannot be issued. Install the model weights to enable it.</div></div>
      )}
      {weakPix && (
        <div className="banner t-amber"><FileSearch /><div><b>Limited pixel forensics.</b> The image looks scanner- or app-processed, so edit-detection signals are discounted. Treat a clean tamper score with caution.</div></div>
      )}

      <section className="cols">
        <div className="stack">
          <div className="card">
            <h3><FileSearch />Document</h3>
            {cached ? <div className="docprev corner"><i /><img src={cached.preview} alt="Scanned document" /></div>
              : <div className="docprev none">Image previews are kept in your browser only, so archived scans show the extracted data.</div>}
          </div>
          <div className="card">
            <h3><ListChecks />Extracted fields · OCR {pct(dv.ocr_confidence ?? data.ocr_confidence)}</h3>
            {fields.length === 0 && <p className="dim">No fields could be read.</p>}
            {fields.map(([k, f]) => (
              <div className="field" key={k}><label>{label(k)}</label><output>{val(f)}</output><span className="cf">{f.confidence != null ? pct(f.confidence) : ''}</span></div>
            ))}
            <dl className="kv" style={{ marginTop: 14 }}>
              <dt>Check digit</dt><dd>{dv.checksum_valid == null ? '—' : dv.checksum_valid ? 'valid' : 'failed'}</dd>
              <dt>Required fields</dt><dd>{dv.required_fields_present ? 'present' : 'incomplete'}</dd>
              <dt>Expiry</dt><dd>{dv.expiry_valid ? 'valid' : 'not confirmed'}</dd>
            </dl>
            {(dv.failed_rules || data.failed_rules || []).length > 0 && (
              <div className="chips" style={{ marginTop: 14 }}>{(dv.failed_rules || data.failed_rules).map((r) => <span className="reason hot" key={r}>{reasonText(r)}</span>)}</div>
            )}
          </div>
        </div>

        <div className="stack">
          <div className="card">
            <h3><Fingerprint />Forensic signals</h3>
            <Sig name="AI-generation probability" v={ai.probability} off={offline} hint={offline ? 'Detector offline — heuristic value hidden' : 'ConvNeXt learned detector + corroboration'} />
            <Sig name="Tampering probability" v={tp.probability ?? tp.tampering_probability} hint="Fused alteration evidence" />
            <Sig name="Error-level analysis" v={tp.ela_score} hint="Recompression inconsistencies" />
            <Sig name="Noise inconsistency" v={tp.noise_inconsistency} hint="Patchwork noise patterns" />
            <Sig name="Copy-move" v={tp.copy_move_score} hint="Cloned regions" />
            <Sig name="Splicing" v={tp.splicing_score} hint="Pasted-in content" />
            <Sig name="Image quality" v={iq.score} good hint="Higher means forensics are more reliable" />
            <Sig name="Layout match" v={dv.layout_score ?? data.layout_score} good hint="Against the document specification" />
          </div>

          <div className="card">
            <h3><ListChecks />Why this verdict</h3>
            <div className="chips">{reasons.map((r) => <span className={`reason ${/OFFLINE|FAIL|MISSING|MALFORMED|CONFLICT|ALTERED|SUSPICIOUS|AI_GENERATED/.test(r) ? 'hot' : ''}`} key={r} title={r}>{reasonText(r)}</span>)}</div>
            {(tp.flags || []).length > 0 && <>
              <p className="eyebrow" style={{ margin: '20px 0 10px' }}>Engine flags</p>
              <div className="chips">{tp.flags.map((f) => <span className="reason mono" style={{ fontSize: 11.5 }} key={f} title={f}>{f}</span>)}</div></>}
          </div>

          {summary && <div className="card"><h3><MessageSquareQuote />Officer summary {gem.available ? '· LLM-assisted' : '· rule-based'}</h3><p className="quote">{summary}</p></div>}

          <div className="card">
            <h3><Cpu />Model & face check</h3>
            <dl className="kv">
              <dt>AI detector</dt><dd>{ai.model_name || '—'} · {ai.model_version || '—'}</dd>
              <dt>Weights loaded</dt><dd style={{ color: offline ? 'var(--rose)' : 'var(--lime)' }}>{offline ? 'no' : 'yes'}</dd>
              <dt>Calibrated</dt><dd>{ai.calibrated ? 'yes' : 'no'}</dd>
              <dt>Face match</dt><dd>{face.status || 'NOT_PROVIDED'}{face.score != null ? ` · ${pct(face.score)}` : ''}</dd>
            </dl>
          </div>

          <div className="acts">
            <a className="btn go" href="#/scan"><ScanLine size={17} />Scan another</a>
            <button className="btn" onClick={() => window.print()}><Printer size={16} />Print report</button>
            <button className="btn" onClick={copy}>{copied ? <Check size={16} /> : <Copy size={16} />}{copied ? 'Copied' : 'Copy JSON'}</button>
          </div>
        </div>
      </section>
    </div>
  );
}
