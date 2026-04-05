import { useState, useEffect, useCallback } from 'react';
import adminApi from '../../utils/adminApi';


const ACTION_ICONS = {
  'Admin Login': '🔑', 'Create Coupon': '🏷️', 'Delete Coupon': '🗑️', 'Update Coupon': '✏️',
  'Cancel Booking': '❌', 'Confirm Booking': '✅', 'Process Refund': '💸',
  'Delete User': '🗑️', 'Block User': '🚫', 'Unblock User': '✅',
  'Reply to Ticket': '💬', 'Update Ticket': '📝',
};

const ROLE_COLOR = {
  super_admin: '#7c3aed', operations: '#2563eb', finance: '#059669',
  support: '#d97706', content: '#db2777', read_only: '#6b7280'
};

const MOCK_LOGS = [
  { admin_name:'Rajesh Kumar', admin_role:'super_admin', action:'Admin Login', target:'System', details:'Logged in via admin panel', ip:'127.0.0.1', created_at: new Date().toISOString() },
  { admin_name:'Meera Singh',  admin_role:'operations',  action:'Cancel Booking', target:'LM20254B8392', details:'Customer request', ip:'127.0.0.1', created_at: new Date(Date.now()-3600000).toISOString() },
  { admin_name:'Aryan Gupta',  admin_role:'finance',     action:'Process Refund', target:'LM20254B7291', details:'Refunded ₹2,500', ip:'127.0.0.1', created_at: new Date(Date.now()-7200000).toISOString() },
  { admin_name:'Priya Sharma', admin_role:'support',     action:'Reply to Ticket', target:'#1042', details:'We are looking into your refund...', ip:'127.0.0.1', created_at: new Date(Date.now()-10800000).toISOString() },
  { admin_name:'Rajesh Kumar', admin_role:'super_admin', action:'Create Coupon', target:'SUMMER25', details:'percentage - 25', ip:'127.0.0.1', created_at: new Date(Date.now()-86400000).toISOString() },
];

export default function AdminLogs() {
  const [logs, setLogs] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');

  const fetchLogs = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page, limit: 30 });
      const res = await adminApi.get(`/admin/logs?${params}`);
      const data = res.data;
      if (data.logs) { setLogs(data.logs); setTotal(data.total || 0); setPages(data.pages || 1); }
    } catch (_) {}
    setLoading(false);
  }, [page]);

  useEffect(() => { fetchLogs(); }, [fetchLogs]);

  const exportCSV = () => {
    const rows = [['Admin','Role','Action','Target','Details','IP','Time']];
    logs.forEach(l => rows.push([l.admin_name, l.admin_role, l.action, l.target, l.details, l.ip, new Date(l.created_at).toLocaleString()]));
    const csv = rows.map(r => `"${r.join('","')}"`).join('\n');
    const a = document.createElement('a'); a.href = 'data:text/csv,' + encodeURIComponent(csv);
    a.download = `admin-logs-${Date.now()}.csv`; a.click();
  };

  const filtered = logs.filter(l => !search || l.admin_name.toLowerCase().includes(search.toLowerCase()) || l.action.toLowerCase().includes(search.toLowerCase()) || l.target.toLowerCase().includes(search.toLowerCase()));

  const groupByDate = (logs) => {
    const groups = {};
    logs.forEach(l => {
      const date = new Date(l.created_at).toLocaleDateString('en-IN', { day:'numeric', month:'long', year:'numeric' });
      if (!groups[date]) groups[date] = [];
      groups[date].push(l);
    });
    return groups;
  };

  const grouped = groupByDate(filtered);

  return (
    <div style={{ padding:'28px 32px', fontFamily:"'Inter', sans-serif" }}>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:'24px' }}>
        <div>
          <h1 style={{ fontSize:'22px', fontWeight:800, color:'#0f172a', margin:0 }}>📋 Activity Logs</h1>
          <p style={{ color:'#94a3b8', fontSize:'14px', margin:'4px 0 0' }}>Complete audit trail of all admin actions</p>
        </div>
        <button onClick={exportCSV} style={{ padding:'10px 20px', background:'#10b981', color:'#fff', border:'none', borderRadius:'10px', fontSize:'13px', fontWeight:700, cursor:'pointer' }}>📥 Export CSV</button>
      </div>

      {/* Search + Filter */}
      <div style={{ background:'#fff', borderRadius:'12px', padding:'14px 16px', marginBottom:'20px', border:'1px solid #f1f5f9', display:'flex', gap:'10px', alignItems:'center' }}>
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="🔍 Filter by admin name, action, target..."
          style={{ flex:1, padding:'9px 14px', border:'1.5px solid #e5e7eb', borderRadius:'8px', fontSize:'13px', outline:'none' }} />
        <button onClick={() => setSearch('')} style={{ padding:'9px 14px', border:'1.5px solid #e5e7eb', borderRadius:'8px', background:'#fff', color:'#374151', fontSize:'13px', cursor:'pointer' }}>Reset</button>
        <span style={{ fontSize:'12px', color:'#94a3b8', whiteSpace:'nowrap' }}>{filtered.length} entries</span>
      </div>

      {/* Grouped Log Entries */}
      {Object.entries(grouped).map(([date, dateLogs]) => (
        <div key={date} style={{ marginBottom:'24px' }}>
          <div style={{ fontSize:'12px', fontWeight:800, color:'#94a3b8', textTransform:'uppercase', letterSpacing:'1px', marginBottom:'10px', display:'flex', alignItems:'center', gap:'10px' }}>
            <span>📅 {date}</span>
            <div style={{ flex:1, height:'1px', background:'#f1f5f9' }} />
            <span>{dateLogs.length} actions</span>
          </div>

          <div style={{ background:'#fff', borderRadius:'12px', border:'1px solid #f1f5f9', overflow:'hidden' }}>
            {dateLogs.map((l, i) => (
              <div key={i} style={{ display:'flex', alignItems:'flex-start', gap:'16px', padding:'14px 20px', borderBottom: i < dateLogs.length - 1 ? '1px solid #f8fafc' : 'none' }}>
                {/* Icon */}
                <div style={{ width:'36px', height:'36px', borderRadius:'50%', background:'#f1f5f9', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'18px', flexShrink:0 }}>
                  {ACTION_ICONS[l.action] || '📌'}
                </div>

                {/* Content */}
                <div style={{ flex:1, minWidth:0 }}>
                  <div style={{ display:'flex', alignItems:'center', gap:'10px', flexWrap:'wrap', marginBottom:'3px' }}>
                    <span style={{ fontSize:'13px', fontWeight:700, color:'#0f172a' }}>{l.admin_name}</span>
                    <span style={{
                      fontSize:'10px', padding:'2px 7px', borderRadius:'4px', fontWeight:700,
                      background: (ROLE_COLOR[l.admin_role] || '#6b7280') + '22',
                      color: ROLE_COLOR[l.admin_role] || '#6b7280'
                    }}>{l.admin_role}</span>
                  </div>
                  <div style={{ fontSize:'13px', color:'#374151' }}>
                    <span style={{ fontWeight:600 }}>{l.action}</span>
                    {l.target && <span style={{ color:'#3b82f6', marginLeft:'6px', fontWeight:700 }}>→ {l.target}</span>}
                  </div>
                  {l.details && <div style={{ fontSize:'12px', color:'#94a3b8', marginTop:'2px' }}>{l.details}</div>}
                </div>

                {/* Time + IP */}
                <div style={{ textAlign:'right', flexShrink:0 }}>
                  <div style={{ fontSize:'12px', color:'#94a3b8' }}>{new Date(l.created_at).toLocaleTimeString('en-IN', { hour:'2-digit', minute:'2-digit' })}</div>
                  {l.ip && <div style={{ fontSize:'10px', color:'#cbd5e1', marginTop:'2px', fontFamily:'monospace' }}>{l.ip}</div>}
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}

      {filtered.length === 0 && (
        <div style={{ padding:'60px', textAlign:'center', color:'#94a3b8', background:'#fff', borderRadius:'12px', border:'1px solid #f1f5f9' }}>
          📋 No activity logs found.
        </div>
      )}

      {/* Pagination */}
      {pages > 1 && (
        <div style={{ display:'flex', justifyContent:'center', gap:'8px', marginTop:'20px' }}>
          <button onClick={() => setPage(p => Math.max(1, p-1))} disabled={page === 1} style={{ padding:'8px 16px', border:'1.5px solid #e5e7eb', borderRadius:'8px', background:'#fff', cursor:'pointer', opacity: page === 1 ? 0.4 : 1 }}>← Prev</button>
          <span style={{ padding:'8px 16px', fontSize:'13px', color:'#374151' }}>Page {page} of {pages}</span>
          <button onClick={() => setPage(p => Math.min(pages, p+1))} disabled={page === pages} style={{ padding:'8px 16px', border:'1.5px solid #e5e7eb', borderRadius:'8px', background:'#fff', cursor:'pointer', opacity: page === pages ? 0.4 : 1 }}>Next →</button>
        </div>
      )}
    </div>
  );
}
