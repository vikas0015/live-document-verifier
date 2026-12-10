import React, { useEffect, useMemo, useState } from 'react';
import { Search, ChevronLeft, ChevronRight } from 'lucide-react';
import { fetchAudit, errorMessage } from './api.js';
import { DOC_TYPES, STATUS, statusMeta, fmtDate } from './util.js';

const LIMIT = 12;

export default function Audit() {
  const [page, setPage] = useState(1); const [type, setType] = useState(''); const [pred, setPred] = useState(''); const [q, setQ] = useState('');
  const [res, setRes] = useState(null); const [err, setErr] = useState('');

  useEffect(() => {
    setErr('');
    fetchAudit({ page, limit: LIMIT, documentType: type, prediction: pred }).then(setRes).catch((e) => setErr(errorMessage(e)));
  }, [page, type, pred]);

  const items = useMemo(() => (res?.items || []).filter((r) => !q || (r.filename || '').toLowerCase().includes(q.toLowerCase())), [res, q]);
  const dist = useMemo(() => {
    const c = {}; (res?.items || []).forEach((r) => { c[r.prediction] = (c[r.prediction] || 0) + 1; });
    return Object.entries(c);
  }, [res]);
  const pages = Math.max(1, Math.ceil((res?.total || 0) / LIMIT));

  return (
    <>
      <section className="audit-head">
        <div><div className="eyebrow">Every decision, on record</div><h2 className="sec" style={{ fontSize: 'clamp(40px,5vw,64px)' }}>Audit <span className="accent">trail</span></h2></div>
        <div>
          <div className="dist" aria-label="Verdict distribution on this page">{dist.map(([k, n]) => <i key={k} className={`t-${statusMeta(k).tone}`} style={{ flex: n }} title={`${statusMeta(k).label}: ${n}`} />)}</div>
          <span className="hint mono">{res?.total ?? 0} scans total</span>
        </div>
      </section>

      <div className="filters">
        <div style={{ position: 'relative' }}><Search size={15} style={{ position: 'absolute', left: 14, top: 13, color: 'var(--faint)' }} />
          <input className="in" style={{ paddingLeft: 38 }} placeholder="Filter by filename" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Filter by filename" /></div>
        <select className="in" value={type} onChange={(e) => { setType(e.target.value); setPage(1); }} aria-label="Document type"><option value="">All documents</option>{DOC_TYPES.map((t) => <option key={t}>{t}</option>)}</select>
        <select className="in" value={pred} onChange={(e) => { setPred(e.target.value); setPage(1); }} aria-label="Verdict"><option value="">All verdicts</option>{Object.entries(STATUS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}</select>
      </div>

      {err && <div className="err">{err}</div>}
      <div className="card" style={{ padding: 8, overflowX: 'auto' }}>
        {items.length === 0 && !err ? <div className="empty">{res ? 'No scans match these filters yet.' : 'Loading…'}</div> : (
          <table className="t">
            <thead><tr><th>Verdict</th><th>Document</th><th className="hide">File</th><th>Risk</th><th className="hide">When</th></tr></thead>
            <tbody>{items.map((r) => { const m = statusMeta(r.prediction); return (
              <tr key={r.id} tabIndex={0} onClick={() => (window.location.hash = `#/result/${r.id}`)} onKeyDown={(e) => e.key === 'Enter' && (window.location.hash = `#/result/${r.id}`)}>
                <td><span className={`pill t-${m.tone}`}>{m.label}</span></td>
                <td>{r.document_type}</td>
                <td className="hide fn dim">{r.filename}</td>
                <td><div className={`risk t-${m.tone}`}><div className="bar"><i style={{ width: `${r.risk_score}%`, background: 'var(--tone)' }} /></div>{r.risk_score}</div></td>
                <td className="hide dim">{fmtDate(r.created_at)}</td>
              </tr>); })}</tbody>
          </table>
        )}
      </div>
      <div className="pager">
        <span>Page {page} of {pages}</span>
        <div className="row"><button className="btn sm" disabled={page <= 1} onClick={() => setPage(page - 1)}><ChevronLeft size={15} />Prev</button>
          <button className="btn sm" disabled={page >= pages} onClick={() => setPage(page + 1)}>Next<ChevronRight size={15} /></button></div>
      </div>
    </>
  );
}
