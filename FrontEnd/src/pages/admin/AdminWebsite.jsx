import { useState, useRef } from 'react';

const QUICK_LINKS = [
  { label:'Home', path:'/' },
  { label:'Buses', path:'/buses' },
  { label:'Trains', path:'/trains' },
  { label:'Flights', path:'/flights' },
  { label:'Hotels', path:'/hotels' },
  { label:'Packages', path:'/packages' },
  { label:'Offers', path:'/offers' },
  { label:'Contact', path:'/contact' },
];

const DEVICES = [
  { label:'🖥️ Desktop', width:'100%', height:'100%' },
  { label:'📱 Mobile',  width:'390px', height:'844px' },
  { label:'💻 Tablet',  width:'768px', height:'1024px' },
];

const BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace('/api','');
const SITE_URL = BASE_URL.includes('5000') ? 'http://localhost:5173' : BASE_URL;

export default function AdminWebsite() {
  const [device, setDevice] = useState(0);
  const [urlInput, setUrlInput] = useState(SITE_URL);
  const [iframeSrc, setIframeSrc] = useState(SITE_URL);
  const [loading, setLoading] = useState(true);
  const [history, setHistory] = useState([SITE_URL]);
  const [histIdx, setHistIdx] = useState(0);
  const iframeRef = useRef(null);

  const navigate = (url) => {
    const newHistory = history.slice(0, histIdx + 1);
    newHistory.push(url);
    setHistory(newHistory);
    setHistIdx(newHistory.length - 1);
    setIframeSrc(url);
    setUrlInput(url);
    setLoading(true);
  };

  const goBack = () => {
    if (histIdx > 0) { const idx = histIdx - 1; setHistIdx(idx); const u = history[idx]; setIframeSrc(u); setUrlInput(u); setLoading(true); }
  };
  const goForward = () => {
    if (histIdx < history.length - 1) { const idx = histIdx + 1; setHistIdx(idx); const u = history[idx]; setIframeSrc(u); setUrlInput(u); setLoading(true); }
  };
  const reload = () => { setLoading(true); setIframeSrc(s => s + ''); const tmp = iframeSrc; setIframeSrc('about:blank'); setTimeout(() => setIframeSrc(tmp), 50); };

  const { width, height } = DEVICES[device];

  return (
    <div style={{ display:'flex', flexDirection:'column', height:'calc(100vh - 64px)', fontFamily:"'Inter', sans-serif", background:'#f1f5f9' }}>

      {/* Toolbar */}
      <div style={{ background:'#1e293b', padding:'10px 16px', display:'flex', alignItems:'center', gap:'10px', flexShrink:0, borderBottom:'1px solid #0f172a' }}>
        {/* Nav buttons */}
        <button onClick={goBack} disabled={histIdx === 0} title="Back"
          style={{ width:'32px', height:'32px', background: histIdx === 0 ? '#334155' : '#475569', border:'none', borderRadius:'6px', color:'#fff', cursor:'pointer', opacity: histIdx === 0 ? 0.4 : 1, fontSize:'16px' }}>←</button>
        <button onClick={goForward} disabled={histIdx >= history.length - 1} title="Forward"
          style={{ width:'32px', height:'32px', background: histIdx >= history.length - 1 ? '#334155' : '#475569', border:'none', borderRadius:'6px', color:'#fff', cursor:'pointer', opacity: histIdx >= history.length - 1 ? 0.4 : 1, fontSize:'16px' }}>→</button>
        <button onClick={reload} title="Reload"
          style={{ width:'32px', height:'32px', background:'#475569', border:'none', borderRadius:'6px', color:'#fff', cursor:'pointer', fontSize:'16px' }}>↻</button>

        {/* URL Bar */}
        <div style={{ flex:1, position:'relative' }}>
          <span style={{ position:'absolute', left:'10px', top:'50%', transform:'translateY(-50%)', fontSize:'13px', color: iframeSrc.startsWith('http') ? '#4ade80' : '#94a3b8' }}>🔒</span>
          <input
            value={urlInput}
            onChange={e => setUrlInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && navigate(urlInput)}
            style={{
              width:'100%', padding:'7px 36px', background:'#0f172a', border:'1px solid #334155',
              borderRadius:'8px', color:'#e2e8f0', fontSize:'13px', outline:'none', boxSizing:'border-box', fontFamily:'monospace'
            }}
          />
        </div>

        {/* Quick Links */}
        <div style={{ display:'flex', gap:'6px', flexShrink:0 }}>
          {QUICK_LINKS.slice(0,4).map(l => (
            <button key={l.path} onClick={() => navigate(`${SITE_URL}${l.path}`)}
              style={{ padding:'6px 12px', background:'#334155', border:'none', borderRadius:'6px', color:'#cbd5e1', fontSize:'12px', fontWeight:600, cursor:'pointer', whiteSpace:'nowrap' }}>
              {l.label}
            </button>
          ))}
        </div>

        {/* Open externally */}
        <a href={iframeSrc} target="_blank" rel="noreferrer"
          style={{ width:'32px', height:'32px', background:'#475569', border:'none', borderRadius:'6px', color:'#fff', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', textDecoration:'none', fontSize:'16px' }}>
          ↗
        </a>
      </div>

      {/* Quick Links Row 2 */}
      <div style={{ background:'#0f172a', padding:'8px 16px', display:'flex', alignItems:'center', gap:'14px', flexShrink:0, borderBottom:'1px solid #1e293b', overflowX:'auto' }}>
        <span style={{ fontSize:'11px', color:'#64748b', fontWeight:600, whiteSpace:'nowrap' }}>QUICK:</span>
        {QUICK_LINKS.map(l => (
          <button key={l.path} onClick={() => navigate(`${SITE_URL}${l.path}`)}
            style={{ background:'none', border:'none', color: iframeSrc.endsWith(l.path) ? '#3b82f6' : '#94a3b8', fontSize:'12px', fontWeight:600, cursor:'pointer', whiteSpace:'nowrap', padding:'4px 8px', borderRadius:'5px', transition:'color 0.15s' }}>
            {l.label}
          </button>
        ))}
        <div style={{ marginLeft:'auto', display:'flex', gap:'6px', flexShrink:0 }}>
          {DEVICES.map((d, i) => (
            <button key={i} onClick={() => setDevice(i)} style={{
              padding:'5px 12px', border:'1.5px solid', fontSize:'11px', fontWeight:700, cursor:'pointer', borderRadius:'6px', whiteSpace:'nowrap',
              borderColor: device === i ? '#3b82f6' : '#334155',
              background: device === i ? '#3b82f6' : 'transparent',
              color: device === i ? '#fff' : '#94a3b8'
            }}>{d.label}</button>
          ))}
        </div>
      </div>

      {/* iFrame Area */}
      <div style={{ flex:1, overflow:'auto', display:'flex', alignItems: device === 0 ? 'stretch' : 'flex-start', justifyContent:'center', padding: device === 0 ? '0' : '20px', background:'#e2e8f0', position:'relative' }}>
        {/* Admin Badge */}
        <div style={{ position:'fixed', bottom:'20px', right:'20px', background:'#1e293b', color:'#fff', padding:'8px 14px', borderRadius:'10px', fontSize:'11px', fontWeight:800, zIndex:50, letterSpacing:'1px', boxShadow:'0 4px 15px rgba(0,0,0,0.3)' }}>
          👁️ ADMIN PREVIEW
        </div>

        <div style={{
          width, maxWidth: device === 0 ? '100%' : width,
          height: device === 0 ? '100%' : height,
          background:'#fff', borderRadius: device === 0 ? '0' : '12px',
          overflow:'hidden', position:'relative',
          boxShadow: device === 0 ? 'none' : '0 20px 60px rgba(0,0,0,0.3)',
          flexShrink:0
        }}>
          {loading && (
            <div style={{ position:'absolute', inset:0, background:'#f8fafc', display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', zIndex:10 }}>
              <div style={{ width:'40px', height:'40px', border:'3px solid #e5e7eb', borderTop:'3px solid #3b82f6', borderRadius:'50%', animation:'spin 0.8s linear infinite' }} />
              <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
              <div style={{ marginTop:'14px', fontSize:'13px', color:'#94a3b8' }}>Loading website...</div>
            </div>
          )}
          <iframe
            ref={iframeRef}
            src={iframeSrc}
            onLoad={() => setLoading(false)}
            style={{ width:'100%', height:'100%', border:'none', display:'block' }}
            title="LM Travel Agency Website Preview"
          />
        </div>
      </div>
    </div>
  );
}
