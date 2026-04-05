import { useState, useEffect } from 'react';
import adminApi from '../../utils/adminApi';

const TYPE_ICON = { bus:'🚌', train:'🚂', flight:'✈️', hotel:'🏨', package:'🎒' };

export default function AdminRevenue() {
  const [data, setData] = useState(null);
  const [txns, setTxns] = useState([]);
  const [txnPage, setTxnPage] = useState(1);
  const [txnPages, setTxnPages] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const [r, t] = await Promise.all([
          adminApi.get('/admin/finance/revenue').then(r => r.data),
          adminApi.get(`/admin/finance/transactions?page=${txnPage}&limit=15`).then(r => r.data),
        ]);
        if (r.breakdown) setData(r);
        if (t.transactions) { setTxns(t.transactions); setTxnPages(t.pages || 1); }
      } catch (_) {}
      setLoading(false);
    };
    load();
  }, [txnPage]);

  const breakdown = data?.breakdown || [
    { type:'bus', bookings:156, revenue:217000, commission:21700, net:195300 },
    { type:'train', bookings:87, revenue:120000, commission:12000, net:108000 },
    { type:'flight', bookings:104, revenue:96500, commission:9650, net:86850 },
    { type:'hotel', bookings:24, revenue:33750, commission:3375, net:30375 },
    { type:'package', bookings:10, revenue:14500, commission:1450, net:13050 },
  ];
  const pendingRefunds = data?.pendingRefunds || [];
  const totalRevenue = breakdown.reduce((a, b) => a + b.revenue, 0);
  const totalCommission = breakdown.reduce((a, b) => a + b.commission, 0);

  const handleRefund = async (id) => {
    if (!window.confirm('Process refund for this booking?')) return;
    try {
      await adminApi.put(`/admin/bookings/${id}/refund`);
      window.location.reload();
    } catch (_) {}
  };

  return (
    <div style={{ padding:'28px 32px', fontFamily:"'Inter', sans-serif" }}>
      <h1 style={{ fontSize:'22px', fontWeight:800, color:'#0f172a', margin:'0 0 24px' }}>💰 Revenue & Finance</h1>

      {/* Summary KPIs */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(4, 1fr)', gap:'16px', marginBottom:'28px' }}>
        {[
          { label:"Today's Revenue", value:'₹48,250', icon:'📈', color:'#3b82f6' },
          { label:'This Week', value:'₹2,84,500', icon:'📅', color:'#10b981' },
          { label:'Total Revenue', value:`₹${totalRevenue.toLocaleString()}`, icon:'💰', color:'#8b5cf6' },
          { label:'Total Commission', value:`₹${totalCommission.toLocaleString()}`, icon:'💼', color:'#f59e0b' },
        ].map((k, i) => (
          <div key={i} style={{ background:'#fff', borderRadius:'14px', padding:'20px 22px', border:'1px solid #f1f5f9', boxShadow:'0 1px 4px rgba(0,0,0,0.05)' }}>
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'8px' }}>
              <span style={{ fontSize:'12px', color:'#94a3b8', fontWeight:600, textTransform:'uppercase', letterSpacing:'0.5px' }}>{k.label}</span>
              <span style={{ fontSize:'22px' }}>{k.icon}</span>
            </div>
            <div style={{ fontSize:'24px', fontWeight:800, color:'#0f172a' }}>{k.value}</div>
          </div>
        ))}
      </div>

      {/* Revenue Breakdown */}
      <div style={{ background:'#fff', borderRadius:'14px', border:'1px solid #f1f5f9', marginBottom:'24px', overflow:'hidden' }}>
        <div style={{ padding:'20px 24px', borderBottom:'1px solid #f1f5f9' }}>
          <h2 style={{ margin:0, fontSize:'16px', fontWeight:700, color:'#0f172a' }}>Revenue Breakdown by Category</h2>
        </div>
        <table style={{ width:'100%', borderCollapse:'collapse' }}>
          <thead>
            <tr style={{ background:'#f8fafc' }}>
              {['Category','Bookings','Revenue','Commission (%)','Net Revenue'].map(h => (
                <th key={h} style={{ padding:'12px 20px', fontSize:'11px', fontWeight:700, color:'#94a3b8', textAlign:'left', textTransform:'uppercase', letterSpacing:'0.5px' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {breakdown.map((r, i) => (
              <tr key={i} style={{ borderTop:'1px solid #f8fafc' }}>
                <td style={{ padding:'16px 20px' }}>
                  <span style={{ fontSize:'13px', fontWeight:700, color:'#0f172a' }}>{TYPE_ICON[r.type]} {r.type.charAt(0).toUpperCase() + r.type.slice(1)}</span>
                </td>
                <td style={{ padding:'16px 20px', fontSize:'14px', fontWeight:700, color:'#374151', textAlign:'center' }}>{r.bookings}</td>
                <td style={{ padding:'16px 20px', fontSize:'14px', fontWeight:700, color:'#0f172a' }}>₹{r.revenue.toLocaleString()}</td>
                <td style={{ padding:'16px 20px' }}>
                  <span style={{ fontSize:'13px', color:'#f59e0b', fontWeight:700 }}>₹{r.commission.toLocaleString()}</span>
                </td>
                <td style={{ padding:'16px 20px', fontSize:'14px', fontWeight:800, color:'#10b981' }}>₹{r.net.toLocaleString()}</td>
              </tr>
            ))}
            <tr style={{ borderTop:'2px solid #e5e7eb', background:'#f8fafc' }}>
              <td style={{ padding:'16px 20px', fontSize:'14px', fontWeight:800, color:'#0f172a' }}>TOTAL</td>
              <td style={{ padding:'16px 20px', fontSize:'14px', fontWeight:800, color:'#0f172a', textAlign:'center' }}>{breakdown.reduce((a, b) => a + b.bookings, 0)}</td>
              <td style={{ padding:'16px 20px', fontSize:'14px', fontWeight:800, color:'#0f172a' }}>₹{totalRevenue.toLocaleString()}</td>
              <td style={{ padding:'16px 20px', fontSize:'14px', fontWeight:800, color:'#f59e0b' }}>₹{totalCommission.toLocaleString()}</td>
              <td style={{ padding:'16px 20px', fontSize:'14px', fontWeight:800, color:'#10b981' }}>₹{(totalRevenue - totalCommission).toLocaleString()}</td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* Pending Refunds */}
      {pendingRefunds.length > 0 && (
        <div style={{ background:'#fff', borderRadius:'14px', border:'1px solid #fee2e2', marginBottom:'24px', overflow:'hidden' }}>
          <div style={{ padding:'18px 24px', borderBottom:'1px solid #fee2e2', background:'#fef2f2', display:'flex', justifyContent:'space-between', alignItems:'center' }}>
            <h2 style={{ margin:0, fontSize:'15px', fontWeight:700, color:'#b91c1c' }}>🔴 Pending Refunds ({pendingRefunds.length})</h2>
          </div>
          <table style={{ width:'100%', borderCollapse:'collapse' }}>
            <thead><tr style={{ background:'#f8fafc' }}>
              {['Booking ID','Customer','Amount','Reason','Days Pending','Action'].map(h => (
                <th key={h} style={{ padding:'10px 18px', fontSize:'11px', fontWeight:700, color:'#94a3b8', textAlign:'left', textTransform:'uppercase' }}>{h}</th>
              ))}
            </tr></thead>
            <tbody>
              {pendingRefunds.map((r, i) => (
                <tr key={i} style={{ borderTop:'1px solid #f8fafc' }}>
                  <td style={{ padding:'12px 18px', fontSize:'13px', fontWeight:700, color:'#3b82f6' }}>{r.booking_id}</td>
                  <td style={{ padding:'12px 18px', fontSize:'13px', color:'#374151' }}>{r.user_id?.name || '—'}</td>
                  <td style={{ padding:'12px 18px', fontSize:'13px', fontWeight:700, color:'#0f172a' }}>₹{(r.cancellation?.refund_amount || 0).toLocaleString()}</td>
                  <td style={{ padding:'12px 18px', fontSize:'12px', color:'#64748b' }}>{r.cancellation?.reason || 'Cancelled'}</td>
                  <td style={{ padding:'12px 18px', fontSize:'12px', color:'#ef4444', fontWeight:700 }}>
                    {Math.floor((Date.now() - new Date(r.cancellation?.cancelled_at || Date.now())) / 86400000)} days
                  </td>
                  <td style={{ padding:'12px 18px' }}>
                    <button onClick={() => handleRefund(r._id)} style={{ padding:'6px 14px', background:'#3b82f6', color:'#fff', border:'none', borderRadius:'7px', fontSize:'12px', fontWeight:700, cursor:'pointer' }}>Process Refund</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Transactions */}
      <div style={{ background:'#fff', borderRadius:'14px', border:'1px solid #f1f5f9', overflow:'hidden' }}>
        <div style={{ padding:'18px 24px', borderBottom:'1px solid #f1f5f9' }}>
          <h2 style={{ margin:0, fontSize:'15px', fontWeight:700, color:'#0f172a' }}>Transaction History</h2>
        </div>
        <table style={{ width:'100%', borderCollapse:'collapse' }}>
          <thead><tr style={{ background:'#f8fafc' }}>
            {['Booking ID','Customer','Amount','Payment','Status','Date'].map(h => (
              <th key={h} style={{ padding:'11px 16px', fontSize:'11px', fontWeight:700, color:'#94a3b8', textAlign:'left', textTransform:'uppercase' }}>{h}</th>
            ))}
          </tr></thead>
          <tbody>
            {loading ? <tr><td colSpan={6} style={{ padding:'40px', textAlign:'center', color:'#94a3b8' }}>⏳ Loading...</td></tr>
            : txns.length === 0 ? <tr><td colSpan={6} style={{ padding:'40px', textAlign:'center', color:'#94a3b8' }}>No transactions found.</td></tr>
            : txns.map((t, i) => (
              <tr key={i} style={{ borderTop:'1px solid #f8fafc' }} onMouseEnter={e => e.currentTarget.style.background='#f8fafc'} onMouseLeave={e => e.currentTarget.style.background='#fff'}>
                <td style={{ padding:'12px 16px', fontSize:'13px', fontWeight:700, color:'#3b82f6' }}>{t.booking_id}</td>
                <td style={{ padding:'12px 16px', fontSize:'13px', color:'#374151' }}>{t.user_id?.name || '—'}</td>
                <td style={{ padding:'12px 16px', fontSize:'13px', fontWeight:700 }}>₹{(t.pricing?.total || 0).toLocaleString()}</td>
                <td style={{ padding:'12px 16px', fontSize:'12px', color:'#64748b' }}>{t.payment_method || '—'}</td>
                <td style={{ padding:'12px 16px' }}>
                  <span style={{ fontSize:'11px', padding:'3px 9px', borderRadius:'5px', fontWeight:700,
                    background: t.status === 'confirmed' ? '#dcfce7' : t.status === 'cancelled' ? '#fee2e2' : '#fef9c3',
                    color: t.status === 'confirmed' ? '#15803d' : t.status === 'cancelled' ? '#b91c1c' : '#854d0e'
                  }}>{t.status}</span>
                </td>
                <td style={{ padding:'12px 16px', fontSize:'12px', color:'#94a3b8' }}>{new Date(t.booked_at).toLocaleDateString('en-IN')}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {txnPages > 1 && (
          <div style={{ padding:'14px 20px', borderTop:'1px solid #f1f5f9', display:'flex', justifyContent:'flex-end', gap:'8px' }}>
            <button onClick={() => setTxnPage(p => Math.max(1, p-1))} disabled={txnPage === 1} style={{ padding:'6px 12px', border:'1.5px solid #e5e7eb', borderRadius:'8px', background:'#fff', cursor:'pointer', fontSize:'12px', opacity: txnPage === 1 ? 0.4 : 1 }}>← Prev</button>
            <button onClick={() => setTxnPage(p => Math.min(txnPages, p+1))} disabled={txnPage === txnPages} style={{ padding:'6px 12px', border:'1.5px solid #e5e7eb', borderRadius:'8px', background:'#fff', cursor:'pointer', fontSize:'12px', opacity: txnPage === txnPages ? 0.4 : 1 }}>Next →</button>
          </div>
        )}
      </div>
    </div>
  );
}
