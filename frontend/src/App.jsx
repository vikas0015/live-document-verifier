import React, { useEffect, useState, useCallback } from 'react';
import { verifyDocument, pingBackend, errorMessage } from './api.js';
import { LogoMark } from './ui.jsx';
import Scan from './Scan.jsx';
import Landing from './Landing.jsx';
import Scanning from './Scanning.jsx';
import Result from './Result.jsx';
import Audit from './Audit.jsx';

const parse = () => {
  const h = (window.location.hash || '#/').slice(1);
  const [, a, b] = h.split('/');
  return { page: a || 'home', id: b };
};

export default function App() {
  const [route, setRoute] = useState(parse());
  const [live, setLive] = useState(null);       // { data, preview } of the latest scan
  const [scan, setScan] = useState(null);       // overlay state while a scan runs
  const [online, setOnline] = useState(null);

  useEffect(() => {
    const on = () => { setRoute(parse()); window.scrollTo({ top: 0 }); };
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  useEffect(() => { pingBackend().then(setOnline); const t = setInterval(() => pingBackend().then(setOnline), 20000); return () => clearInterval(t); }, []);

  const run = useCallback(async (args) => {
    const preview = URL.createObjectURL(args.front);
    setScan({ state: 'running', preview, args });
    try {
      const data = await verifyDocument(args);
      setLive({ data, preview });
      setScan(null);
      window.location.hash = `#/result/${data.id}`;
    } catch (e) {
      setScan({ state: 'error', preview, args, error: errorMessage(e) });
    }
  }, []);

  const tab = route.page === 'audit' ? 'audit' : route.page === 'scan' || route.page === 'result' ? 'scan' : '';
  return (
    <>
      <div className="atmos" /><div className="gridlines" /><div className="grain" />
      <header className="nav">
        <div className="wrap">
          <a className="logo" href="#/"><LogoMark />VeriGate</a>
          <nav className="tabs" aria-label="Primary">
            <a href="#/scan" className={tab === 'scan' ? 'on' : ''}>Scan</a>
            <a href="#/audit" className={tab === 'audit' ? 'on' : ''}>Audit trail</a>
          </nav>
          <div className={`pulse ${online === true ? 'ok' : online === false ? 'bad' : ''}`}>
            <b /><span>{online === null ? 'CHECKING' : online ? 'ENGINE ONLINE' : 'ENGINE OFFLINE'}</span>
          </div>
        </div>
      </header>

      <main className="wrap">
        {route.page === 'audit' && <Audit />}
        {route.page === 'result' && <Result id={route.id} live={live} />}
        {route.page === 'scan' && <Scan onRun={run} />}
        {!['audit', 'result', 'scan'].includes(route.page) && <Landing />}
        <footer className="foot"><span>VeriGate · AI-assisted document forensics</span><span>Officer decision support — not a substitute for human review.</span></footer>
      </main>

      {scan && <Scanning scan={scan} onClose={() => setScan(null)} onRetry={() => run(scan.args)} />}
    </>
  );
}
