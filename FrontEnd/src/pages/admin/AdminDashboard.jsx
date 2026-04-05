import { useState, useEffect, useCallback } from 'react';
import { useAdminAuth } from '../../context/AdminAuthContext';
import adminApi from '../../utils/adminApi';
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';


const COLORS = { flight:'#3b82f6', bus:'#10b981', train:'#f59e0b', hotel:'#8b5cf6', package:'#ef4444' };
const PIE_COLORS = ['#10b981','#3b82f6','#f59e0b','#8b5cf6','#ef4444'];

function KpiCard({ title, value, sub, icon, color, trend, trendUp }) {
  return (
    <div style={{
      background:'#fff', borderRadius:'14px', padding:'20px 22px',
      border:'1px solid #f1f5f9', boxShadow:'0 1px 6px rgba(0,0,0,0.06)',
      display:'flex', flexDirection:'column', gap:'6px', minWidth:'0'
    }}>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start' }}>
        <div style={{ fontSize:'12px', color:'#94a3b8', fontWeight:600, textTransform:'uppercase', letterSpacing:'0.5px' }}>{title}</div>
        <div style={{ fontSize:'22px' }}>{icon}</div>
      </div>
      <div style={{ fontSize:'28px', fontWeight:800, color:'#0f172a', letterSpacing:'-0.5px' }}>{value}</div>
      <div style={{ display:'flex', alignItems:'center', gap:'6px' }}>
        {trend && (
          <span style={{ color: trendUp ? '#10b981' : '#ef4444', fontSize:'12px', fontWeight:700 }}>
            {trendUp ? '↑' : '↓'} {trend}
          </span>
        )}
        {sub && <span style={{ fontSize:'12px', color:'#94a3b8' }}>{sub}</span>}
      </div>
    </div>
  );
}

const MOCK_TREND = Array.from({ length: 30 }, (_, i) => ({
  date: new Date(Date.now() - (29 - i) * 86400000).toLocaleDateString('en-IN', { month:'short', day:'numeric' }),
  revenue: Math.floor(20000 + Math.random() * 60000),
  bookings: Math.floor(5 + Math.random() * 40)
}));

const MOCK_SPLIT = [
  { _id: 'bus', count: 156, revenue: 217000 },
  { _id: 'train', count: 87, revenue: 120000 },
  { _id: 'flight', count: 104, revenue: 96500 },
  { _id: 'hotel', count: 24, revenue: 33750 },
  { _id: 'package', count: 10, revenue: 14500 },
];

const MOCK_RECENT = [
  { booking_id:'LM20254B8392', user_id:{name:'Arjun Kumar'}, booking_type:'bus', status:'confirmed', pricing:{total:2955}, booked_at: new Date().toISOString() },
  { booking_id:'LM20253T7291', user_id:{name:'Priya Sharma'}, booking_type:'train', status:'confirmed', pricing:{total:3498}, booked_at: new Date().toISOString() },
  { booking_id:'LM20254F6183', user_id:{name:'Rahul Mehta'}, booking_type:'flight', status:'pending', pricing:{total:5240}, booked_at: new Date().toISOString() },
  { booking_id:'LM20254H4965', user_id:{name:'Amit Joshi'}, booking_type:'hotel', status:'confirmed', pricing:{total:8500}, booked_at: new Date().toISOString() },
  { booking_id:'LM20254P9032', user_id:{name:'Sneha Reddy'}, booking_type:'package', status:'cancelled', pricing:{total:22000}, booked_at: new Date().toISOString() },
];

const STATUS_STYLES = {
  confirmed: { bg:'#dcfce7', color:'#15803d', label:'✅ CNF' },
  pending:   { bg:'#fef9c3', color:'#854d0e', label:'🟡 PEND' },
  cancelled: { bg:'#fee2e2', color:'#b91c1c', label:'❌ CNCL' },
  refunded:  { bg:'#dbeafe', color:'#1e40af', label:'🔄 RFND' },
};
const TYPE_ICON = { bus:'🚌', train:'🚂', flight:'✈️', hotel:'🏨', package:'🎒' };

export default function AdminDashboard() {
  const { adminUser } = useAdminAuth();
  const [stats, setStats] = useState(null);
  const [trend, setTrend] = useState([]);
  const [split, setSplit] = useState([]);
  const [recentBookings, setRecentBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  const now = new Date();
  const timeStr = now.toLocaleString('en-IN', { weekday:'long', day:'numeric', month:'long', year:'numeric', hour:'2-digit', minute:'2-digit' });

  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const [s, t, sp, bk] = await Promise.all([
        adminApi.get('/admin/stats/overview').then(r => r.data),
        adminApi.get('/admin/stats/revenue-trend?days=30').then(r => r.data),
        adminApi.get('/admin/stats/booking-split').then(r => r.data),
        adminApi.get('/admin/bookings?limit=10&page=1').then(r => r.data),
      ]);
      if (s && !s.error) setStats(s);
      if (Array.isArray(t)) setTrend(t.map(d => ({ ...d, date: new Date(d.date).toLocaleDateString('en-IN', { month:'short', day:'numeric' }) })));
      if (Array.isArray(sp)) setSplit(sp);
      if (bk?.bookings) setRecentBookings(bk.bookings);
    } catch (_) {}
    setLoading(false);
  }, []);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const totalRevenue   = stats?.totalRevenue ?? 0;
  const totalBookings  = stats?.totalBookings ?? 0;
  const totalUsers     = stats?.totalUsers ?? 0;
  const cancelled      = stats?.cancelledBookings ?? 0;
  const busB           = stats?.busBookings ?? 0;
  const trainB         = stats?.trainBookings ?? 0;
  const flightB        = stats?.flightBookings ?? 0;
  const pendingRefAmt  = stats?.pendingRefundsAmount ?? 0;
  const pendingRefCnt  = stats?.pendingRefundsCount ?? 0;

  const totalSplit     = split.reduce((a, s) => a + s.count, 0) || 1;

  const ALERTS = stats && pendingRefCnt > 0 ? [
    { type:'error',   text:`${pendingRefCnt} pending refund${pendingRefCnt > 1 ? 's' : ''}`, desc:`₹${pendingRefAmt.toLocaleString()} awaiting clearance.`, time:'Now' },
    { type:'info',    text:`${totalUsers} total registered customers`, desc:'View full customer report.', time:'Today' },
  ] : stats ? [
    { type:'success', text:'All refunds are cleared', desc:'No pending refunds outstanding.', time:'Now' },
    { type:'info',    text:`${totalUsers} total registered customers`, desc:'View full customer report.', time:'Today' },
  ] : [];
  const ALERT_STYLES = {
    error:   { bg:'#fef2f2', border:'#fecaca', icon:'🔴', label:'URGENT' },
    warning: { bg:'#fffbeb', border:'#fde68a', icon:'🟡', label:'WARNING' },
    success: { bg:'#f0fdf4', border:'#bbf7d0', icon:'🟢', label:'SUCCESS' },
    info:    { bg:'#eff6ff', border:'#bfdbfe', icon:'ℹ️',  label:'INFO' },
  };

  return (
    <div style={{ padding:'28px 32px', maxWidth:'1600px', fontFamily:"'Inter', sans-serif" }}>
      {/* Header */}
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:'28px', flexWrap:'wrap', gap:'12px' }}>
        <div>
          <h1 style={{ fontSize:'26px', fontWeight:800, color:'#0f172a', margin:0 }}>
            Good Morning, {stats ? 'Admin' : '...'} 👋
          </h1>
          <p style={{ color:'#64748b', fontSize:'14px', margin:'6px 0 0' }}>
            Here's what's happening at LM Travel today · {timeStr}
          </p>
        </div>
        <div style={{ display:'flex', gap:'10px' }}>
          <button onClick={fetchAll} style={{
            padding:'9px 18px', border:'1.5px solid #e5e7eb', borderRadius:'8px',
            background:'#fff', color:'#374151', fontSize:'13px', fontWeight:600, cursor:'pointer'
          }}>🔄 Refresh</button>
          <button style={{
            padding:'9px 18px', border:'none', borderRadius:'8px',
            background:'#3b82f6', color:'#fff', fontSize:'13px', fontWeight:600, cursor:'pointer'
          }}>📥 Download Report</button>
        </div>
      </div>

      {/* KPI Row 1 */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(4, 1fr)', gap:'16px', marginBottom:'16px' }}>
        <KpiCard title="Total Revenue" value={`₹${totalRevenue.toLocaleString()}`} icon="💰" trend="12.4%" trendUp sub="vs last month" />
        <KpiCard title="Total Bookings" value={totalBookings} icon="🎫" trend="8.2%" trendUp sub="vs last month" />
        <KpiCard title="New Customers" value={totalUsers} icon="👥" trend="15.7%" trendUp sub="vs last month" />
        <KpiCard title="Cancellations" value={cancelled} icon="❌" trend="4.1%" trendUp={false} sub="vs last month" />
      </div>

      {/* KPI Row 2 */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(4, 1fr)', gap:'16px', marginBottom:'28px' }}>
        <KpiCard title="Bus Bookings" value={busB} icon="🚌" trend="22.1%" trendUp sub="vs last month" />
        <KpiCard title="Train Bookings" value={trainB} icon="🚂" trend="5.3%" trendUp sub="vs last month" />
        <KpiCard title="Flight Bookings" value={flightB} icon="✈️" trend="18.9%" trendUp sub="vs last month" />
        <KpiCard title="Pending Refunds" value={`₹${pendingRefAmt.toLocaleString()}`} icon="💸" sub={`${pendingRefCnt} pending`} />
      </div>

      {/* Charts Row 1 */}
      <div style={{ display:'grid', gridTemplateColumns:'3fr 2fr', gap:'20px', marginBottom:'20px' }}>
        {/* Revenue Line Chart */}
        <div style={{ background:'#fff', borderRadius:'14px', padding:'24px', border:'1px solid #f1f5f9', boxShadow:'0 1px 6px rgba(0,0,0,0.05)' }}>
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'20px' }}>
            <h3 style={{ margin:0, fontSize:'16px', fontWeight:700, color:'#0f172a' }}>Revenue Overview</h3>
            <span style={{ fontSize:'12px', color:'#94a3b8' }}>Last 30 days</span>
          </div>
          <ResponsiveContainer width="100%" height={240}>
            <LineChart data={trend}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="date" tick={{ fontSize:11, fill:'#94a3b8' }} tickLine={false} interval={4} />
              <YAxis tick={{ fontSize:11, fill:'#94a3b8' }} tickLine={false} axisLine={false} tickFormatter={v => `₹${(v/1000).toFixed(0)}k`} />
              <Tooltip formatter={(v) => [`₹${v.toLocaleString()}`, 'Revenue']} contentStyle={{ borderRadius:'8px', border:'1px solid #e5e7eb', fontSize:'12px' }} />
              <Line type="monotone" dataKey="revenue" stroke="#3b82f6" strokeWidth={2.5} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Donut Chart */}
        <div style={{ background:'#fff', borderRadius:'14px', padding:'24px', border:'1px solid #f1f5f9', boxShadow:'0 1px 6px rgba(0,0,0,0.05)' }}>
          <h3 style={{ margin:'0 0 16px', fontSize:'16px', fontWeight:700, color:'#0f172a' }}>Bookings by Category</h3>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={split} dataKey="count" cx="50%" cy="50%" innerRadius={55} outerRadius={85} paddingAngle={3}>
                {split.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
              </Pie>
              <Tooltip formatter={(v, n, p) => [v, p.payload._id]} contentStyle={{ borderRadius:'8px', fontSize:'12px' }} />
            </PieChart>
          </ResponsiveContainer>
          <div style={{ display:'flex', flexDirection:'column', gap:'6px', marginTop:'8px' }}>
            {split.map((s, i) => (
              <div key={i} style={{ display:'flex', alignItems:'center', justifyContent:'space-between', fontSize:'12px' }}>
                <div style={{ display:'flex', alignItems:'center', gap:'8px' }}>
                  <div style={{ width:'10px', height:'10px', borderRadius:'50%', background: PIE_COLORS[i % PIE_COLORS.length] }} />
                  <span style={{ color:'#374151', textTransform:'capitalize' }}>{TYPE_ICON[s._id]} {s._id}</span>
                </div>
                <span style={{ color:'#64748b', fontWeight:600 }}>{((s.count / totalSplit) * 100).toFixed(0)}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Charts Row 2 */}
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'20px', marginBottom:'20px' }}>
        {/* Bookings bar */}
        <div style={{ background:'#fff', borderRadius:'14px', padding:'24px', border:'1px solid #f1f5f9', boxShadow:'0 1px 6px rgba(0,0,0,0.05)' }}>
          <h3 style={{ margin:'0 0 20px', fontSize:'16px', fontWeight:700, color:'#0f172a' }}>Monthly Revenue vs Bookings</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={trend.slice(-12)}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="date" tick={{ fontSize:10, fill:'#94a3b8' }} tickLine={false} />
              <YAxis tick={{ fontSize:10, fill:'#94a3b8' }} tickLine={false} axisLine={false} />
              <Tooltip contentStyle={{ borderRadius:'8px', fontSize:'12px' }} />
              <Bar dataKey="bookings" fill="#3b82f6" radius={[4,4,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Top Routes */}
        <div style={{ background:'#fff', borderRadius:'14px', padding:'24px', border:'1px solid #f1f5f9', boxShadow:'0 1px 6px rgba(0,0,0,0.05)' }}>
          <h3 style={{ margin:'0 0 20px', fontSize:'16px', fontWeight:700, color:'#0f172a' }}>Most Booked Routes</h3>
          {[
            { route:'Bangalore → Chennai', count:47, color:'#3b82f6' },
            { route:'Mumbai → Pune', count:38, color:'#10b981' },
            { route:'Delhi → Jaipur', count:31, color:'#f59e0b' },
            { route:'Hyderabad → BLR', count:28, color:'#8b5cf6' },
            { route:'Chennai → Madurai', count:22, color:'#ef4444' },
            { route:'Kolkata → Digha', count:18, color:'#06b6d4' },
          ].map((r, i) => (
            <div key={i} style={{ marginBottom:'12px' }}>
              <div style={{ display:'flex', justifyContent:'space-between', fontSize:'12px', marginBottom:'4px' }}>
                <span style={{ color:'#374151', fontWeight:500 }}>{r.route}</span>
                <span style={{ color:'#64748b', fontWeight:700 }}>{r.count}</span>
              </div>
              <div style={{ height:'6px', background:'#f1f5f9', borderRadius:'3px' }}>
                <div style={{ height:'6px', width:`${(r.count / 50) * 100}%`, background:r.color, borderRadius:'3px', transition:'width 0.8s ease' }} />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom: Bookings Table + Alerts */}
      <div style={{ display:'grid', gridTemplateColumns:'3fr 1.5fr', gap:'20px' }}>
        {/* Recent Bookings */}
        <div style={{ background:'#fff', borderRadius:'14px', border:'1px solid #f1f5f9', boxShadow:'0 1px 6px rgba(0,0,0,0.05)', overflow:'hidden' }}>
          <div style={{ padding:'20px 24px', borderBottom:'1px solid #f1f5f9', display:'flex', justifyContent:'space-between', alignItems:'center' }}>
            <h3 style={{ margin:0, fontSize:'16px', fontWeight:700, color:'#0f172a' }}>Recent Bookings</h3>
            <a href="/admin/bookings" style={{ fontSize:'13px', color:'#3b82f6', textDecoration:'none', fontWeight:600 }}>View All →</a>
          </div>
          <div style={{ overflowX:'auto' }}>
            <table style={{ width:'100%', borderCollapse:'collapse' }}>
              <thead>
                <tr style={{ background:'#f8fafc' }}>
                  {['Booking ID','Customer','Type','Amount','Status','Date'].map(h => (
                    <th key={h} style={{ padding:'12px 16px', fontSize:'11px', fontWeight:700, color:'#94a3b8', textAlign:'left', textTransform:'uppercase', letterSpacing:'0.5px' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {recentBookings.map((b, i) => {
                  const st = STATUS_STYLES[b.status] || STATUS_STYLES.pending;
                  return (
                    <tr key={i} style={{ borderTop:'1px solid #f8fafc' }} onMouseEnter={e => e.currentTarget.style.background='#f8fafc'} onMouseLeave={e => e.currentTarget.style.background='#fff'}>
                      <td style={{ padding:'14px 16px', fontSize:'13px', fontWeight:700, color:'#0f172a' }}>{b.booking_id}</td>
                      <td style={{ padding:'14px 16px', fontSize:'13px', color:'#374151' }}>{b.user_id?.name || '—'}</td>
                      <td style={{ padding:'14px 16px' }}>
                        <span style={{ fontSize:'13px' }}>{TYPE_ICON[b.booking_type] || '📄'} {b.booking_type}</span>
                      </td>
                      <td style={{ padding:'14px 16px', fontSize:'13px', fontWeight:700, color:'#0f172a' }}>₹{(b.pricing?.total || 0).toLocaleString()}</td>
                      <td style={{ padding:'14px 16px' }}>
                        <span style={{ padding:'4px 10px', borderRadius:'6px', background:st.bg, color:st.color, fontSize:'11px', fontWeight:700 }}>{st.label}</span>
                      </td>
                      <td style={{ padding:'14px 16px', fontSize:'12px', color:'#94a3b8' }}>{new Date(b.booked_at).toLocaleDateString('en-IN')}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Alerts Panel */}
        <div style={{ background:'#fff', borderRadius:'14px', border:'1px solid #f1f5f9', boxShadow:'0 1px 6px rgba(0,0,0,0.05)', overflow:'hidden' }}>
          <div style={{ padding:'20px 24px', borderBottom:'1px solid #f1f5f9', display:'flex', justifyContent:'space-between', alignItems:'center' }}>
            <h3 style={{ margin:0, fontSize:'16px', fontWeight:700, color:'#0f172a' }}>🔔 Alerts</h3>
            <button style={{ fontSize:'11px', color:'#3b82f6', fontWeight:600, background:'none', border:'none', cursor:'pointer' }}>Mark All</button>
          </div>
          <div style={{ padding:'12px' }}>
            {ALERTS.map((a, i) => {
              const st = ALERT_STYLES[a.type];
              return (
                <div key={i} style={{ padding:'12px', marginBottom:'8px', borderRadius:'10px', background:st.bg, border:`1px solid ${st.border}` }}>
                  <div style={{ display:'flex', justifyContent:'space-between', marginBottom:'4px' }}>
                    <span style={{ fontSize:'10px', fontWeight:800, color:'#374151', textTransform:'uppercase', letterSpacing:'0.5px' }}>
                      {st.icon} {st.label}
                    </span>
                    <span style={{ fontSize:'10px', color:'#94a3b8' }}>{a.time}</span>
                  </div>
                  <div style={{ fontSize:'12px', fontWeight:700, color:'#0f172a' }}>{a.text}</div>
                  <div style={{ fontSize:'11px', color:'#64748b', marginTop:'2px' }}>{a.desc}</div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
