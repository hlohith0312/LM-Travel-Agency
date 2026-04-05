import { useState, useEffect, useCallback } from 'react';
import adminApi from '../../utils/adminApi';


export default function AdminCustomers() {
  const [customers, setCustomers] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [detail, setDetail] = useState(null);
  const [noteText, setNoteText] = useState('');

  const fetchCustomers = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page, limit: 20 });
      if (search) params.set('search', search);
      const res = await adminApi.get(`/admin/users?${params}`);
      const data = res.data;
      if (data.users) { setCustomers(data.users); setTotal(data.total || 0); setPages(data.pages || 1); }
    } catch (_) {}
    setLoading(false);
  }, [page, search]);

  useEffect(() => { fetchCustomers(); }, [fetchCustomers]);

  const fetchDetail = async (id) => {
    try {
      const res = await adminApi.get(`/admin/users/${id}`);
      setDetail(res.data);
      setSelected(res.data.user);
    } catch (_) {}
  };

  const handleBlock = async (id) => {
    try {
      await adminApi.put(`/admin/users/${id}/block`);
      fetchCustomers();
      if (detail?.user?._id === id) setDetail(null);
    } catch (_) {}
  };

  const avatarColor = (name = '') => {
    const colors = ['#3b82f6','#10b981','#f59e0b','#8b5cf6','#ef4444','#06b6d4','#ec4899'];
    return colors[name.charCodeAt(0) % colors.length];
  };

  const TYPE_ICON = { bus:'🚌', train:'🚂', flight:'✈️', hotel:'🏨', package:'🎒' };

  return (
    <div style={{ padding:'28px 32px', fontFamily:"'Inter', sans-serif", display:'flex', gap:'24px' }}>
      {/* Customer List */}
      <div style={{ flex: selected ? '0 0 420px' : 1 }}>
        <div style={{ marginBottom:'20px' }}>
          <h1 style={{ fontSize:'22px', fontWeight:800, color:'#0f172a', margin:0 }}>👥 Customers</h1>
          <p style={{ color:'#94a3b8', fontSize:'14px', margin:'4px 0 0' }}>{total} registered customers</p>
        </div>
        <div style={{ background:'#fff', borderRadius:'12px', padding:'14px 16px', marginBottom:'16px', border:'1px solid #f1f5f9', display:'flex', gap:'10px' }}>
          <input value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} placeholder="🔍 Search name, email, phone..."
            style={{ flex:1, padding:'9px 14px', border:'1.5px solid #e5e7eb', borderRadius:'8px', fontSize:'13px', outline:'none' }} />
          <button onClick={() => { setSearch(''); setPage(1); }} style={{ padding:'9px 14px', border:'1.5px solid #e5e7eb', borderRadius:'8px', background:'#fff', color:'#374151', fontSize:'13px', cursor:'pointer' }}>Reset</button>
        </div>

        <div style={{ background:'#fff', borderRadius:'14px', border:'1px solid #f1f5f9', overflow:'hidden' }}>
          <table style={{ width:'100%', borderCollapse:'collapse' }}>
            <thead>
              <tr style={{ background:'#f8fafc' }}>
                {['Customer','Email','Bookings','Spent','Since','Actions'].map(h => (
                  <th key={h} style={{ padding:'12px 16px', fontSize:'11px', fontWeight:700, color:'#94a3b8', textAlign:'left', textTransform:'uppercase', letterSpacing:'0.5px' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={6} style={{ padding:'40px', textAlign:'center', color:'#94a3b8' }}>⏳ Loading...</td></tr>
              ) : customers.length === 0 ? (
                <tr><td colSpan={6} style={{ padding:'40px', textAlign:'center', color:'#94a3b8' }}>No customers found.</td></tr>
              ) : customers.map((c, i) => (
                <tr key={i} style={{ borderTop:'1px solid #f8fafc', background: selected?._id === c._id ? '#eff6ff' : '#fff', cursor:'pointer' }}
                  onMouseEnter={e => { if (selected?._id !== c._id) e.currentTarget.style.background = '#f8fafc'; }}
                  onMouseLeave={e => { if (selected?._id !== c._id) e.currentTarget.style.background = '#fff'; }}>
                  <td style={{ padding:'14px 16px' }} onClick={() => fetchDetail(c._id)}>
                    <div style={{ display:'flex', alignItems:'center', gap:'10px' }}>
                      <div style={{ width:'34px', height:'34px', borderRadius:'50%', background: avatarColor(c.name), color:'#fff', display:'flex', alignItems:'center', justifyContent:'center', fontWeight:800, fontSize:'13px', flexShrink:0 }}>
                        {c.name?.charAt(0)?.toUpperCase()}
                      </div>
                      <div>
                        <div style={{ fontSize:'13px', fontWeight:700, color:'#0f172a' }}>{c.name}</div>
                        {c.booking_count >= 5 && <div style={{ fontSize:'10px', color:'#f59e0b', fontWeight:800 }}>⭐ VIP</div>}
                      </div>
                    </div>
                  </td>
                  <td style={{ padding:'14px 16px', fontSize:'12px', color:'#64748b' }}>{c.email}</td>
                  <td style={{ padding:'14px 16px', fontSize:'13px', fontWeight:700, color:'#0f172a', textAlign:'center' }}>{c.booking_count || 0}</td>
                  <td style={{ padding:'14px 16px', fontSize:'13px', fontWeight:700, color:'#0f172a' }}>₹{(c.total_spent || 0).toLocaleString()}</td>
                  <td style={{ padding:'14px 16px', fontSize:'12px', color:'#94a3b8' }}>{new Date(c.created_at).toLocaleDateString('en-IN')}</td>
                  <td style={{ padding:'14px 16px' }}>
                    <div style={{ display:'flex', gap:'6px' }}>
                      <button onClick={() => fetchDetail(c._id)} style={{ padding:'5px 10px', background:'#eff6ff', color:'#3b82f6', border:'none', borderRadius:'6px', fontSize:'11px', fontWeight:700, cursor:'pointer' }}>View</button>
                      <button onClick={() => handleBlock(c._id)} style={{ padding:'5px 10px', background:'#fef2f2', color:'#ef4444', border:'none', borderRadius:'6px', fontSize:'11px', fontWeight:700, cursor:'pointer' }}>Block</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {pages > 1 && (
            <div style={{ padding:'14px 20px', borderTop:'1px solid #f1f5f9', display:'flex', justifyContent:'space-between', alignItems:'center' }}>
              <span style={{ fontSize:'12px', color:'#94a3b8' }}>Page {page} of {pages}</span>
              <div style={{ display:'flex', gap:'8px' }}>
                <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} style={{ padding:'6px 12px', border:'1.5px solid #e5e7eb', borderRadius:'8px', background:'#fff', cursor:'pointer', fontSize:'12px', opacity: page === 1 ? 0.4 : 1 }}>← Prev</button>
                <button onClick={() => setPage(p => Math.min(pages, p + 1))} disabled={page === pages} style={{ padding:'6px 12px', border:'1.5px solid #e5e7eb', borderRadius:'8px', background:'#fff', cursor:'pointer', fontSize:'12px', opacity: page === pages ? 0.4 : 1 }}>Next →</button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Customer Detail Panel */}
      {selected && detail && (
        <div style={{ flex:1, minWidth:'0' }}>
          <div style={{ background:'#fff', borderRadius:'14px', border:'1px solid #f1f5f9', overflow:'hidden' }}>
            {/* Header */}
            <div style={{ padding:'24px 28px', borderBottom:'1px solid #f1f5f9', display:'flex', justifyContent:'space-between', alignItems:'flex-start' }}>
              <div style={{ display:'flex', gap:'14px', alignItems:'center' }}>
                <div style={{ width:'52px', height:'52px', borderRadius:'50%', background:'#3b82f6', color:'#fff', display:'flex', alignItems:'center', justifyContent:'center', fontWeight:800, fontSize:'20px' }}>
                  {selected.name?.charAt(0)}
                </div>
                <div>
                  <h2 style={{ margin:0, fontSize:'18px', fontWeight:800, color:'#0f172a' }}>{selected.name}</h2>
                  <div style={{ fontSize:'12px', color:'#94a3b8', marginTop:'2px' }}>
                    Customer since {new Date(selected.created_at).toLocaleDateString('en-IN', { month:'long', year:'numeric' })}
                  </div>
                  {(detail.bookings?.length || 0) >= 5 && <span style={{ fontSize:'11px', background:'#fef9c3', color:'#854d0e', padding:'2px 8px', borderRadius:'4px', fontWeight:700 }}>⭐ VIP</span>}
                </div>
              </div>
              <button onClick={() => { setSelected(null); setDetail(null); }}
                style={{ background:'#f1f5f9', border:'none', borderRadius:'8px', padding:'8px 12px', cursor:'pointer', fontSize:'16px' }}>✕</button>
            </div>

            <div style={{ padding:'24px 28px' }}>
              {/* Contact Info */}
              <div style={{ background:'#f8fafc', borderRadius:'10px', padding:'16px', marginBottom:'20px' }}>
                <div style={{ fontSize:'12px', fontWeight:700, color:'#94a3b8', textTransform:'uppercase', letterSpacing:'0.5px', marginBottom:'12px' }}>Contact Info</div>
                <div style={{ display:'flex', gap:'24px', flexWrap:'wrap' }}>
                  <div><span style={{ fontSize:'13px', color:'#374151' }}>📧 {selected.email}</span></div>
                  <div><span style={{ fontSize:'13px', color:'#374151' }}>📱 {selected.phone || '—'}</span></div>
                </div>
              </div>

              {/* Spend Summary */}
              <div style={{ background:'#f8fafc', borderRadius:'10px', padding:'16px', marginBottom:'20px' }}>
                <div style={{ fontSize:'12px', fontWeight:700, color:'#94a3b8', textTransform:'uppercase', letterSpacing:'0.5px', marginBottom:'12px' }}>Spending Summary</div>
                <div style={{ display:'grid', gridTemplateColumns:'repeat(3, 1fr)', gap:'10px' }}>
                  {Object.entries(detail.spendByType || {}).map(([type, data]) => (
                    <div key={type} style={{ padding:'12px', background:'#fff', borderRadius:'8px', border:'1px solid #e5e7eb' }}>
                      <div style={{ fontSize:'16px', marginBottom:'4px' }}>{TYPE_ICON[type] || '📄'}</div>
                      <div style={{ fontSize:'13px', fontWeight:800, color:'#0f172a' }}>₹{data.spent.toLocaleString()}</div>
                      <div style={{ fontSize:'11px', color:'#94a3b8' }}>{type} · {data.count} trips</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Booking History */}
              <div style={{ marginBottom:'20px' }}>
                <div style={{ fontSize:'14px', fontWeight:700, color:'#0f172a', marginBottom:'12px' }}>Booking History ({detail.bookings?.length || 0})</div>
                <div style={{ maxHeight:'240px', overflowY:'auto' }}>
                  {(detail.bookings || []).slice(0, 10).map((b, i) => (
                    <div key={i} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'10px 14px', borderRadius:'8px', background:'#f8fafc', marginBottom:'6px' }}>
                      <div>
                        <span style={{ fontSize:'12px', fontWeight:700, color:'#3b82f6' }}>{b.booking_id}</span>
                        <span style={{ fontSize:'11px', color:'#94a3b8', marginLeft:'8px' }}>{b.booking_type}</span>
                      </div>
                      <div style={{ textAlign:'right' }}>
                        <div style={{ fontSize:'13px', fontWeight:700, color:'#0f172a' }}>₹{(b.pricing?.total || 0).toLocaleString()}</div>
                        <div style={{ fontSize:'11px', color:'#94a3b8' }}>{new Date(b.booked_at).toLocaleDateString('en-IN')}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Admin Notes */}
              <div style={{ marginBottom:'20px' }}>
                <div style={{ fontSize:'14px', fontWeight:700, color:'#0f172a', marginBottom:'10px' }}>Admin Notes</div>
                <textarea value={noteText} onChange={e => setNoteText(e.target.value)} rows={3}
                  placeholder="Add internal notes about this customer..."
                  style={{ width:'100%', padding:'12px', border:'1.5px solid #e5e7eb', borderRadius:'8px', fontSize:'13px', resize:'vertical', outline:'none', boxSizing:'border-box' }} />
                <button style={{ marginTop:'8px', padding:'8px 16px', background:'#3b82f6', color:'#fff', border:'none', borderRadius:'8px', fontSize:'13px', fontWeight:600, cursor:'pointer' }}>Save Note</button>
              </div>

              {/* Actions */}
              <div style={{ display:'flex', gap:'10px', flexWrap:'wrap' }}>
                <button style={{ padding:'9px 16px', background:'#eff6ff', color:'#3b82f6', border:'none', borderRadius:'8px', fontSize:'13px', fontWeight:600, cursor:'pointer' }}>📧 Send Email</button>
                <button onClick={() => handleBlock(selected._id)} style={{ padding:'9px 16px', background:'#fef2f2', color:'#ef4444', border:'none', borderRadius:'8px', fontSize:'13px', fontWeight:600, cursor:'pointer' }}>🚫 Block Customer</button>
                <button style={{ padding:'9px 16px', background:'#fef9c3', color:'#854d0e', border:'none', borderRadius:'8px', fontSize:'13px', fontWeight:600, cursor:'pointer' }}>⭐ Mark as VIP</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
