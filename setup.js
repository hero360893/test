const fs = require('fs');
const path = require('path');

const files = {
  // 1. Core Config
  'package.json': `{
  "name": "livepnl-tracking-extension",
  "version": "2.0.0",
  "private": true,
  "scripts": {
    "build": "vite build"
  },
  "dependencies": {
    "react": "^18.3.1",
    "react-dom": "^18.3.1"
  },
  "devDependencies": {
    "@types/chrome": "^0.0.268",
    "@types/react": "^18.3.3",
    "@types/react-dom": "^18.3.0",
    "@vitejs/plugin-react": "^4.3.0",
    "typescript": "^5.4.5",
    "vite": "^5.2.11"
  }
}`,

  'vite.config.ts': `import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'path';

export default defineConfig({
  plugins: [react()],
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    rollupOptions: {
      input: {
        sidepanel: resolve(__dirname, 'sidepanel.html'),
        background: resolve(__dirname, 'src/background/index.ts')
      },
      output: {
        entryFileNames: (chunkInfo) => {
          return chunkInfo.name === 'background' ? 'background.js' : 'assets/[name].js';
        },
        assetFileNames: 'assets/[name].[ext]'
      }
    }
  }
});`,

  'public/manifest.json': `{
  "manifest_version": 3,
  "name": "LivePnL Tracker Pro",
  "version": "2.0",
  "description": "Floating Document PiP Live PnL Widget with 3D Morph Background",
  "permissions": [
    "storage",
    "sidePanel"
  ],
  "background": {
    "service_worker": "background.js"
  },
  "side_panel": {
    "default_path": "sidepanel.html"
  },
  "host_permissions": [
    "https://api.coindcx.com/*",
    "https://public.coindcx.com/*"
  ]
}`,

  'sidepanel.html': `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>LivePnL Dashboard</title>
  <link rel="stylesheet" href="public/sidepanel.css">
</head>
<body>
  <div id="root"></div>
  <script type="module" src="/src/sidepanel/index.tsx"></script>
</body>
</html>`,

  'src/shared/types/index.ts': `export type MarketType = 'spot' | 'futures';
export interface ExchangeConnection {
  id: string;
  exchange: 'coindcx' | 'binance';
  marketType: MarketType;
  apiKey: string;
  apiSecret: string;
  label: string;
  enabled: boolean;
}
export interface AppSettings {
  connections: ExchangeConnection[];
  widgetHiddenIds: string[];
  theme: 'light' | 'dark';
}
export interface Position {
  id: string;
  pair: string;
  side: 'LONG' | 'SHORT';
  entry: string;
  current: string;
  pnl: number;
  marketType: MarketType;
  hasCostBasis: boolean;
  quoteCurrency: string;
}`,

  'src/background/index.ts': `import { AppSettings } from '../shared/types';
chrome.runtime.onInstalled.addListener(() => {
  chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true });
  const defaultSettings: AppSettings = { connections: [], widgetHiddenIds: [], theme: 'dark' };
  chrome.storage.local.set({ settings: defaultSettings });
});`,

  'src/sidepanel/index.tsx': `import React from 'react';
import ReactDOM from 'react-dom/client';
import SidePanelApp from './SidePanelApp';
ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode><SidePanelApp /></React.StrictMode>
);`,

  'src/sidepanel/SidePanelApp.tsx': `import React, { useState, useEffect } from 'react';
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
    const rows = positions.map(p => \`
      <div class="position-row">
        <div class="row-top">
          <span class="pair-name">\${p.pair} <small class="direction-badge long">\${p.side}</small></span>
          <span class="pnl-val \${p.pnl >= 0 ? 'up' : 'down'}">\${p.pnl >= 0 ? '+' : ''}₹\${p.pnl}</span>
        </div>
        <div class="row-bottom"><span>Entry \${p.entry}</span><span>► Now \${p.current}</span></div>
      </div>
    \`).join('');

    pipWin.document.body.innerHTML = \`
      <div class="morph-bg"></div>
      <div class="pip-widget-card">
        <div class="drag-strip-container"><div class="drag-placeholder"></div></div>
        <div class="positions-list">\${rows}</div>
        <div class="footer-bar"><div class="exchange-status"><span class="status-dot"></span>COINDCX</div></div>
      </div>
    \`;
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
}`,

  'public/pip.css': `:root {
  --bg: rgba(16, 16, 20, 0.65); --text-primary: #f0f0f4; --text-secondary: #9090a0; --border: rgba(255, 255, 255, 0.08); --long: #00c896; --short: #ff5252; --long-bg: rgba(0, 200, 150, 0.12); --long-text: #00c896;
}
* { box-sizing: border-box; margin: 0; padding: 0; }
body { font-family: system-ui, sans-serif; overflow: hidden; background: #13141c; width: 100vw; height: 100vh; }
.morph-bg {
  position: absolute; top: -50%; left: -50%; right: -50%; bottom: -50%; width: 200%; height: 200%;
  background: radial-gradient(circle at 30% 30%, #1a1025 0%, transparent 40%), radial-gradient(circle at 70% 60%, #0b1a16 0%, transparent 45%);
  background-size: 200% 200%; animation: morphing 12s ease infinite; z-index: 1;
}
@keyframes morphing { 0%, 100% { transform: translate(0, 0) rotate(0deg); } 50% { transform: translate(4%, 4%) rotate(3deg); } }
.pip-widget-card {
  position: relative; z-index: 2; width: 100vw; height: 100vh; background: var(--bg); backdrop-filter: saturate(180%) blur(16px); border: 0.5px solid var(--border); display: flex; flex-direction: column; justify-content: space-between;
}
.drag-strip-container { height: 24px; }
.positions-list { flex-grow: 1; display: flex; flex-direction: column; justify-content: center; padding: 0 12px; gap: 8px; }
.position-row { display: flex; flex-direction: column; gap: 2px; }
.row-top { display: flex; justify-content: space-between; font-size: 13px; font-weight: 500; color: var(--text-primary); }
.direction-badge { padding: 1px 4px; border-radius: 3px; font-size: 9px; font-weight: 700; }
.direction-badge.long { background: var(--long-bg); color: var(--long-text); }
.pnl-val.up { color: var(--long); }
.pnl-val.down { color: var(--short); }
.row-bottom { display: flex; justify-content: space-between; font-size: 11px; color: var(--text-secondary); }
.footer-bar { height: 24px; background: rgba(12, 12, 16, 0.85); border-top: 0.5px solid rgba(255,255,255,0.06); padding: 0 12px; display: flex; align-items: center; font-size: 10px; color: var(--text-secondary); }
.status-dot { width: 6px; height: 6px; background: #00c896; border-radius: 50%; margin-right: 6px; }`,

  'public/sidepanel.css': `body { background-color: #0c0c10; margin: 0; font-family: system-ui, sans-serif; }`
};

Object.keys(files).forEach((filePath) => {
  const fullPath = path.join(__dirname, filePath);
  fs.mkdirSync(path.dirname(fullPath), { recursive: true });
  fs.writeFileSync(fullPath, files[filePath], 'utf8');
  console.log('Generated: ' + filePath);
});
console.log('\nAll structural extension files created successfully!');