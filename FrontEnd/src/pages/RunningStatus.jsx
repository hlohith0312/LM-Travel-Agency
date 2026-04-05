import { useState } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export default function RunningStatus() {
  const [trainNum, setTrainNum] = useState('');
  const [date, setDate] = useState(new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().split('T')[0]);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const check = async (e) => {
    e.preventDefault();
    if (!trainNum.trim()) { toast.error('Please enter a train number'); return; }
    setLoading(true); setResult(null);
    try {
      const r = await axios.get(`${API}/trains/${trainNum.trim()}/running-status`, { params: { date } });
      setResult(r.data);
    } catch { toast.error('Could not fetch running status. Please try again.'); }
    finally { setLoading(false); }
  };

  const status = result?.status;
  const delay = status?.delay_minutes || 0;
  const delayColor = delay === 0 ? '#2e7d32' : delay < 20 ? '#f57f17' : '#c62828';
  const delayBg = delay === 0 ? '#e8f5e9' : delay < 20 ? '#fff3e0' : '#ffebee';
  const delayText = delay === 0 ? '✅ ON TIME' : `🟡 RUNNING ${delay} MINUTES LATE`;

  return (
    <div style={{ minHeight: '100vh', background: '#f0f4f8', fontFamily: 'Inter, sans-serif' }}>
      {/* Hero */}
      <div style={{ background: 'linear-gradient(135deg, #1565c0, #0d47a1)', padding: '60px 20px', textAlign: 'center' }}>
        <h1 style={{ color: 'white', fontSize: '2rem', fontWeight: 800, margin: '0 0 8px' }}>🛤️ Train Running Status</h1>
        <p style={{ color: 'rgba(255,255,255,0.8)', margin: 0 }}>Track your train's live location and delay status</p>
      </div>

      <div style={{ maxWidth: 780, margin: '0 auto', padding: '30px 16px' }}>
        {/* Search Card */}
        <div style={{ background: 'white', borderRadius: 16, padding: 32, boxShadow: '0 4px 20px rgba(0,0,0,0.1)', marginBottom: 24 }}>
          <h2 style={{ fontWeight: 700, margin: '0 0 20px', color: '#1a1a2e' }}>TRAIN RUNNING STATUS</h2>
          <form onSubmit={check}>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              <div style={{ flex: 2, minWidth: 180 }}>
                <label style={{ display: 'block', fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1, color: '#888', marginBottom: 6 }}>TRAIN NUMBER OR NAME</label>
                <input type="text" value={trainNum} onChange={e => setTrainNum(e.target.value)} placeholder="e.g. 12951 or Mumbai Rajdhani"
                  style={{ width: '100%', border: '1.5px solid #ddd', borderRadius: 10, padding: '14px 16px', fontSize: '1rem', outline: 'none', fontFamily: 'inherit', boxSizing: 'border-box' }} />
              </div>
              <div style={{ flex: 1, minWidth: 150 }}>
                <label style={{ display: 'block', fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1, color: '#888', marginBottom: 6 }}>JOURNEY DATE</label>
                <input type="date" value={date} onChange={e => setDate(e.target.value)}
                  style={{ width: '100%', border: '1.5px solid #ddd', borderRadius: 10, padding: '14px 16px', fontSize: '1rem', outline: 'none', fontFamily: 'inherit', boxSizing: 'border-box' }} />
              </div>
              <div style={{ display: 'flex', alignItems: 'flex-end' }}>
                <button type="submit" disabled={loading}
                  style={{ background: '#1565c0', color: 'white', border: 'none', borderRadius: 10, padding: '14px 24px', fontSize: '1rem', fontWeight: 700, cursor: 'pointer', opacity: loading ? 0.6 : 1, whiteSpace: 'nowrap' }}>
                  {loading ? '...' : '📍 Track Train'}
                </button>
              </div>
            </div>
          </form>
        </div>

        {/* Result */}
        {status && (
          <div style={{ background: 'white', borderRadius: 16, overflow: 'hidden', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }}>
            {/* Train Header */}
            <div style={{ padding: '20px 24px', borderBottom: '1px solid #f0f0f0' }}>
              <div style={{ fontSize: '1.2rem', fontWeight: 800, color: '#1a1a2e', marginBottom: 4 }}>
                {status.train_number} — {status.train_name}
              </div>
              <div style={{ fontSize: '0.9rem', color: '#666' }}>{status.from} → {status.to} | {date}</div>
            </div>

            {/* Delay Status */}
            <div style={{ padding: '20px 24px', background: delayBg, borderBottom: '1px solid #f0f0f0' }}>
              <div style={{ fontSize: '1.3rem', fontWeight: 800, color: delayColor }}>{delayText}</div>
              {delay > 0 && (
                <div style={{ marginTop: 8, fontSize: '0.9rem', color: delayColor }}>
                  Expected arrival: <strong>{status.expected_arrival}</strong>
                  {delay > 0 ? ` (approx. ${delay} min delay)` : ' (on schedule)'}
                </div>
              )}
              <div style={{ fontSize: '0.75rem', color: '#888', marginTop: 8 }}>
                {result.source === 'api' ? '🟢 Live data from Indian Railways' : '📊 Estimated based on schedule data'}
              </div>
            </div>

            {/* Last Reported */}
            <div style={{ padding: '20px 24px', borderBottom: '1px solid #f0f0f0' }}>
              <div style={{ fontWeight: 700, color: '#1a1a2e', marginBottom: 12 }}>📍 LAST REPORTED LOCATION</div>
              <div style={{ background: '#f8f9fa', borderRadius: 10, padding: 16 }}>
                <div style={{ fontSize: '1rem', fontWeight: 700, color: '#1a1a2e' }}>
                  🚂 {status.last_station_name || status.last_station_code || status.from}
                </div>
                <div style={{ fontSize: '0.85rem', color: '#888', marginTop: 4 }}>
                  Station Code: {status.last_station_code || status.from}
                </div>
                {delay > 0 && (
                  <div style={{ fontSize: '0.85rem', color: '#e65100', marginTop: 4, fontWeight: 600 }}>
                    Running {delay} minutes behind schedule
                  </div>
                )}
              </div>
            </div>

            {/* Journey Timeline */}
            <div style={{ padding: '20px 24px' }}>
              <div style={{ fontWeight: 700, color: '#1a1a2e', marginBottom: 16 }}>🛤️ JOURNEY TIMELINE</div>
              <div style={{ position: 'relative', paddingLeft: 24 }}>
                <div style={{ position: 'absolute', left: 8, top: 8, bottom: 8, width: 2, background: '#e0e0e0' }}></div>
                {[
                  { code: status.from, label: 'Origin', time: status.expected_departure, done: true },
                  { code: status.last_station_code || status.from, label: 'Current / Last Reported', time: 'Now', current: true },
                  { code: status.to, label: 'Destination', time: status.expected_arrival + (delay > 0 ? ` (exp.)` : ''), done: false },
                ].map((stop, i) => (
                  <div key={i} style={{ display: 'flex', gap: 12, marginBottom: 16, position: 'relative', alignItems: 'flex-start' }}>
                    <div style={{ width: 16, height: 16, borderRadius: '50%', background: stop.current ? '#1565c0' : stop.done ? '#4caf50' : '#ddd', border: '2px solid white', boxShadow: '0 0 0 2px ' + (stop.current ? '#1565c0' : stop.done ? '#4caf50' : '#ddd'), flexShrink: 0, marginLeft: -8, marginTop: 3 }}>
                      {stop.current && <div style={{ width: 6, height: 6, background: 'white', borderRadius: '50%', margin: '3px auto' }}></div>}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 700, color: stop.current ? '#1565c0' : '#1a1a2e', fontSize: '0.95rem' }}>{stop.code}</div>
                      <div style={{ fontSize: '0.78rem', color: '#888' }}>{stop.label}</div>
                    </div>
                    <div style={{ fontSize: '0.88rem', fontWeight: 600, color: delay > 0 && !stop.done ? '#e65100' : '#333' }}>{stop.time}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Footer Tips */}
            <div style={{ padding: '16px 24px', background: '#f8f9fa', borderTop: '1px solid #f0f0f0', fontSize: '0.8rem', color: '#888' }}>
              ℹ️ Running status updates every 5 minutes. Data may not always reflect real-time delays at all stations. For official data, visit <a href="https://www.irctc.co.in" target="_blank" rel="noreferrer" style={{ color: '#1565c0' }}>IRCTC.co.in</a>
            </div>
          </div>
        )}

        {/* Info Cards */}
        {!status && !loading && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
            {[['⏰', 'Real-time Updates', 'Live train position updated every 5 minutes from Indian Railways data'],
              ['📍', 'Station-wise Status', 'See arrival and departure status for every station on the route'],
              ['⚡', 'Delay Prediction', 'Estimated delay shown with historical data analysis']
            ].map(([icon, title, desc]) => (
              <div key={title} style={{ background: 'white', borderRadius: 12, padding: 20, textAlign: 'center', boxShadow: '0 2px 10px rgba(0,0,0,0.07)' }}>
                <div style={{ fontSize: '2rem', marginBottom: 10 }}>{icon}</div>
                <div style={{ fontWeight: 700, color: '#1a1a2e', marginBottom: 6, fontSize: '0.9rem' }}>{title}</div>
                <div style={{ fontSize: '0.78rem', color: '#888', lineHeight: 1.4 }}>{desc}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
