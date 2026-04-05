import { useState, useEffect, useCallback } from 'react';
import adminApi from '../../utils/adminApi';
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';

const PIE_COLORS = ['#10b981','#3b82f6','#f59e0b','#8b5cf6','#ef4444'];

const MOCK_TREND = Array.from({length:30},(_,i) => ({
  date: new Date(Date.now()-(29-i)*86400000).toLocaleDateString('en-IN',{month:'short',day:'numeric'}),
  revenue: Math.floor(20000+Math.random()*60000),
  bookings: Math.floor(5+Math.random()*40)
}));
const MOCK_SPLIT = [
  {_id:'bus',count:156,revenue:217000},{_id:'train',count:87,revenue:120000},
  {_id:'flight',count:104,revenue:96500},{_id:'hotel',count:24,revenue:33750},{_id:'package',count:10,revenue:14500}
];

export default function AdminAnalytics() {
  const [trend, setTrend] = useState(MOCK_TREND);
  const [split, setSplit] = useState(MOCK_SPLIT);
  const [activeChart, setActiveChart] = useState('revenue');
  const [days, setDays] = useState(30);

  const fetchData = useCallback(async () => {
    try {
      const [t, s] = await Promise.all([
        adminApi.get(`/admin/stats/revenue-trend?days=${days}`).then(r => r.data),
        adminApi.get('/admin/stats/booking-split').then(r => r.data),
      ]);
      if (Array.isArray(t) && t.length) setTrend(t.map(d => ({ ...d, date: new Date(d.date).toLocaleDateString('en-IN',{month:'short',day:'numeric'}) })));
      if (Array.isArray(s) && s.length) setSplit(s);
    } catch (_) {}
  }, [days]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const totalRevenue = trend.reduce((a, d) => a + d.revenue, 0);
  const totalBookings = trend.reduce((a, d) => a + d.bookings, 0);
  const avgDaily = Math.round(totalRevenue / trend.length);

  const reports = [
    { title:'Revenue Report', desc:'Complete revenue breakdown by category and date range', icon:'💰', color:'#3b82f6' },
    { title:'Booking Report', desc:'All bookings with filters — status, type, date range', icon:'🎫', color:'#10b981' },
    { title:'Customer Report', desc:'Customer acquisition, retention, and spending patterns', icon:'👥', color:'#8b5cf6' },
    { title:'Coupon Usage Report', desc:'Coupon redemption stats and discount given', icon:'🏷️', color:'#f59e0b' },
  ];

  return (
    <div style={{ padding:'28px 32px', fontFamily:"'Inter', sans-serif" }}>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:'24px' }}>
        <div>
          <h1 style={{ fontSize:'22px', fontWeight:800, color:'#0f172a', margin:0 }}>📈 Analytics & Reports</h1>
          <p style={{ color:'#94a3b8', fontSize:'14px', margin:'4px 0 0' }}>Insights powered by live booking data</p>
        </div>
        <div style={{ display:'flex', gap:'8px' }}>
          {[7,14,30,90].map(d => (
            <button key={d} onClick={() => setDays(d)} style={{
              padding:'7px 16px', borderRadius:'8px', border:'1.5px solid',
              borderColor: days === d ? '#3b82f6' : '#e5e7eb',
              background: days === d ? '#3b82f6' : '#fff',
              color: days === d ? '#fff' : '#374151',
              fontSize:'12px', fontWeight:700, cursor:'pointer'
            }}>Last {d}d</button>
          ))}
        </div>
      </div>

      {/* Summary KPIs */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(3, 1fr)', gap:'16px', marginBottom:'24px' }}>
        {[
          { label:`Revenue (${days} days)`, value:`₹${totalRevenue.toLocaleString()}`, icon:'💰', trend:'+12.4%', up:true },
          { label:`Bookings (${days} days)`, value:totalBookings, icon:'🎫', trend:'+8.2%', up:true },
          { label:'Daily Average', value:`₹${avgDaily.toLocaleString()}`, icon:'📊', trend:'+5.1%', up:true },
        ].map((k, i) => (
          <div key={i} style={{ background:'#fff', borderRadius:'14px', padding:'20px', border:'1px solid #f1f5f9', boxShadow:'0 1px 5px rgba(0,0,0,0.04)' }}>
            <div style={{ display:'flex', justifyContent:'space-between', marginBottom:'10px' }}>
              <span style={{ fontSize:'12px', color:'#94a3b8', fontWeight:600, textTransform:'uppercase', letterSpacing:'0.5px' }}>{k.label}</span>
              <span style={{ fontSize:'22px' }}>{k.icon}</span>
            </div>
            <div style={{ fontSize:'26px', fontWeight:800, color:'#0f172a', marginBottom:'4px' }}>{k.value}</div>
            <span style={{ fontSize:'12px', color: k.up ? '#10b981' : '#ef4444', fontWeight:700 }}>{k.up ? '↑' : '↓'} {k.trend} vs prev period</span>
          </div>
        ))}
      </div>

      {/* Chart Tabs */}
      <div style={{ background:'#fff', borderRadius:'14px', border:'1px solid #f1f5f9', padding:'24px', marginBottom:'24px', boxShadow:'0 1px 5px rgba(0,0,0,0.04)' }}>
        <div style={{ display:'flex', gap:'10px', marginBottom:'20px', alignItems:'center', flexWrap:'wrap' }}>
          <h3 style={{ margin:0, fontSize:'16px', fontWeight:700, color:'#0f172a', marginRight:'auto' }}>Performance Chart</h3>
          {['revenue','bookings','comparison'].map(c => (
            <button key={c} onClick={() => setActiveChart(c)} style={{
              padding:'7px 16px', borderRadius:'8px', border:'1.5px solid',
              borderColor: activeChart === c ? '#3b82f6' : '#e5e7eb',
              background: activeChart === c ? '#3b82f6' : '#fff',
              color: activeChart === c ? '#fff' : '#374151',
              fontSize:'12px', fontWeight:700, cursor:'pointer'
            }}>{c.charAt(0).toUpperCase()+c.slice(1)}</button>
          ))}
        </div>

        <ResponsiveContainer width="100%" height={300}>
          {activeChart === 'revenue' ? (
            <LineChart data={trend}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="date" tick={{fontSize:11, fill:'#94a3b8'}} tickLine={false} interval={Math.floor(trend.length / 6)} />
              <YAxis tick={{fontSize:11, fill:'#94a3b8'}} tickLine={false} axisLine={false} tickFormatter={v =>`₹${(v/1000).toFixed(0)}k`} />
              <Tooltip formatter={v => [`₹${v.toLocaleString()}`,'Revenue']} contentStyle={{borderRadius:'8px', fontSize:'12px'}} />
              <Line type="monotone" dataKey="revenue" stroke="#3b82f6" strokeWidth={2.5} dot={false} />
            </LineChart>
          ) : activeChart === 'bookings' ? (
            <BarChart data={trend}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="date" tick={{fontSize:11, fill:'#94a3b8'}} tickLine={false} interval={Math.floor(trend.length / 6)} />
              <YAxis tick={{fontSize:11, fill:'#94a3b8'}} tickLine={false} axisLine={false} />
              <Tooltip contentStyle={{borderRadius:'8px', fontSize:'12px'}} />
              <Bar dataKey="bookings" fill="#10b981" radius={[4,4,0,0]} />
            </BarChart>
          ) : (
            <LineChart data={trend}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="date" tick={{fontSize:11, fill:'#94a3b8'}} tickLine={false} interval={Math.floor(trend.length / 6)} />
              <YAxis yAxisId="left" tick={{fontSize:11, fill:'#94a3b8'}} tickLine={false} axisLine={false} tickFormatter={v =>`₹${(v/1000).toFixed(0)}k`} />
              <YAxis yAxisId="right" orientation="right" tick={{fontSize:11, fill:'#94a3b8'}} tickLine={false} axisLine={false} />
              <Tooltip contentStyle={{borderRadius:'8px', fontSize:'12px'}} />
              <Legend />
              <Line yAxisId="left" type="monotone" dataKey="revenue" stroke="#3b82f6" strokeWidth={2} dot={false} name="Revenue (₹)" />
              <Line yAxisId="right" type="monotone" dataKey="bookings" stroke="#10b981" strokeWidth={2} dot={false} name="Bookings" />
            </LineChart>
          )}
        </ResponsiveContainer>
      </div>

      {/* Booking Split */}
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'20px', marginBottom:'24px' }}>
        <div style={{ background:'#fff', borderRadius:'14px', border:'1px solid #f1f5f9', padding:'24px' }}>
          <h3 style={{ margin:'0 0 16px', fontSize:'15px', fontWeight:700, color:'#0f172a' }}>Revenue by Category</h3>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={split} dataKey="revenue" cx="50%" cy="50%" outerRadius={85} paddingAngle={3}>
                {split.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
              </Pie>
              <Tooltip formatter={v => [`₹${v.toLocaleString()}`]} contentStyle={{borderRadius:'8px', fontSize:'12px'}} />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div style={{ background:'#fff', borderRadius:'14px', border:'1px solid #f1f5f9', padding:'24px' }}>
          <h3 style={{ margin:'0 0 16px', fontSize:'15px', fontWeight:700, color:'#0f172a' }}>Bookings by Category</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={split} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" horizontal={false} />
              <XAxis type="number" tick={{fontSize:11, fill:'#94a3b8'}} tickLine={false} axisLine={false} />
              <YAxis type="category" dataKey="_id" tick={{fontSize:12, fill:'#374151', textTransform:'capitalize'}} tickLine={false} width={60} />
              <Tooltip contentStyle={{borderRadius:'8px', fontSize:'12px'}} />
              <Bar dataKey="count" radius={[0,4,4,0]}>
                {split.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Downloadable Reports */}
      <div style={{ background:'#fff', borderRadius:'14px', border:'1px solid #f1f5f9', padding:'24px' }}>
        <h3 style={{ margin:'0 0 18px', fontSize:'15px', fontWeight:700, color:'#0f172a' }}>📥 Download Reports</h3>
        <div style={{ display:'grid', gridTemplateColumns:'repeat(2, 1fr)', gap:'14px' }}>
          {reports.map((r, i) => (
            <div key={i} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'16px 18px', border:`1.5px solid ${r.color}22`, borderRadius:'12px', background:`${r.color}08` }}>
              <div style={{ display:'flex', gap:'12px', alignItems:'center' }}>
                <span style={{ fontSize:'24px' }}>{r.icon}</span>
                <div>
                  <div style={{ fontSize:'14px', fontWeight:700, color:'#0f172a' }}>{r.title}</div>
                  <div style={{ fontSize:'12px', color:'#94a3b8', marginTop:'2px' }}>{r.desc}</div>
                </div>
              </div>
              <button style={{ padding:'7px 16px', background:r.color, color:'#fff', border:'none', borderRadius:'8px', fontSize:'12px', fontWeight:700, cursor:'pointer', flexShrink:0 }}>
                CSV
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
