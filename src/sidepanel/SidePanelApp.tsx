import React, { useState, useEffect } from 'react';
import { AppSettings, Position } from '../shared/types';

export default function SidePanelApp() {
  const [settings] = useState<AppSettings>({ connections: [], widgetHiddenIds: [], theme: 'dark' });
  const [positions] = useState<Position[]>([
    { id: '1', pair: 'BTC/INR', side: 'LONG', entry: '6,220,000', current: '6,710,500', pnl: -4498, marketType: 'spot', hasCostBasis: true, quoteCurrency: 'INR' },
    { id: '2', pair: 'SOL/INR', side: 'LONG', entry: '—', current: '6,392', pnl: 0, marketType: 'spot', hasCostBasis: false, quoteCurrency: 'INR' }
  ]);

  const openPipWidget = async () => {
    if (!('documentPictureInPicture' in window)) {
      alert('Document PiP not supported.');
      return;
    }
    const pipWin = await (window as any).documentPictureInPicture.requestWindow({ width: 280, height: 180 });
    const rows = positions.map(p => `
      <div class="position-row">
        <div class="row-top">
          <span class="pair-name">${p.pair} <small class="direction-badge long">${p.side}</small></span>
          <span class="pnl-val ${p.pnl >= 0 ? 'up' : 'down'}">${p.pnl >= 0 ? '+' : ''}₹${p.pnl}</span>
        </div>
        <div class="row-bottom"><span>Entry ${p.entry}</span><span>► Now ${p.current}</span></div>
      </div>
    `).join('');

    pipWin.document.body.innerHTML = `
      <div class="morph-bg"></div>
      <div class="pip-widget-card">
        <div class="drag-strip-container"><div class="drag-placeholder"></div></div>
        <div class="positions-list">${rows}</div>
        <div class="footer-bar"><div class="exchange-status"><span class="status-dot"></span>COINDCX</div></div>
      </div>
    `;
    const link = pipWin.document.createElement('link');
    link.rel = 'stylesheet';
    link.href = chrome.runtime.getURL('public/pip.css');
    pipWin.document.head.appendChild(link);
  };

  return (
    <div style={{ padding: '16px', color: '#f0f0f4', fontFamily: 'sans-serif' }}>
      <h2 style={{ fontSize: '18px', color: '#00c896' }}>LivePnL Matrix</h2>
      <button onClick={openPipWidget} style={{ width: '100%', padding: '10px', background: '#00c896', border: 'none', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer', marginTop: '10px' }}>
        ▶ Launch Floating Widget
      </button>
    </div>
  );
}