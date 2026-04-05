import { useState, useEffect, useCallback } from 'react';
import { useAdminAuth } from '../../context/AdminAuthContext';
import adminApi from '../../utils/adminApi';


const PRIORITY_STYLES = {
  low:    { bg:'#f0fdf4', color:'#15803d', label:'🟢 Low' },
  medium: { bg:'#fef9c3', color:'#854d0e', label:'🟡 Medium' },
  high:   { bg:'#fef2f2', color:'#b91c1c', label:'🔴 High' },
  urgent: { bg:'#fdf2f8', color:'#9d174d', label:'🚨 Urgent' },
};
const STATUS_STYLES = {
  open:        { bg:'#eff6ff', color:'#1d4ed8', label:'Open' },
  in_progress: { bg:'#fef9c3', color:'#854d0e', label:'In Progress' },
  resolved:    { bg:'#dcfce7', color:'#15803d', label:'Resolved' },
  closed:      { bg:'#f1f5f9', color:'#475569', label:'Closed' },
};
const MOCK_TICKETS = [
  { _id:'1', ticket_id:'#1042', customer_name:'Arjun Kumar', customer_email:'arjun@email.com', subject:'Refund not received', priority:'urgent', status:'open', category:'refund', created_at: new Date().toISOString(), replies:[] },
  { _id:'2', ticket_id:'#1041', customer_name:'Priya Sharma', customer_email:'priya@email.com', subject:'Seat number changed without notice', priority:'high', status:'in_progress', category:'seat', created_at: new Date(Date.now()-3600000).toISOString(), replies:[{author:'Support Team', message:'We are looking into this.', created_at: new Date().toISOString()}] },
  { _id:'3', ticket_id:'#1040', customer_name:'Rahul Mehta', customer_email:'rahul@email.com', subject:'Payment failed but amount deducted', priority:'high', status:'open', category:'payment', created_at: new Date(Date.now()-7200000).toISOString(), replies:[] },
  { _id:'4', ticket_id:'#1039', customer_name:'Sneha Reddy', customer_email:'sneha@email.com', subject:'Wrong PNR generated', priority:'medium', status:'resolved', category:'pnr', created_at: new Date(Date.now()-86400000).toISOString(), replies:[] },
];

export default function AdminSupport() {
  const { adminUser } = useAdminAuth();
  const [tickets, setTickets] = useState([]);
  const [total, setTotal] = useState(0);
  const [selected, setSelected] = useState(null);
  const [statusFilter, setStatusFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [replyText, setReplyText] = useState('');
  const [isInternal, setIsInternal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showCreate, setShowCreate] = useState(false);
  const [newTicket, setNewTicket] = useState({ customer_name:'', customer_email:'', subject:'', message:'', priority:'medium', category:'other' });

  const fetchTickets = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ limit: 30 });
      if (statusFilter !== 'all') params.set('status', statusFilter);
      if (priorityFilter !== 'all') params.set('priority', priorityFilter);
      const res = await adminApi.get(`/admin/support?${params}`);
      const data = res.data;
      if (data.tickets) { setTickets(data.tickets); setTotal(data.total || 0); }
    } catch (_) {}
    setLoading(false);
  }, [statusFilter, priorityFilter]);

  useEffect(() => { fetchTickets(); }, [fetchTickets]);

  const handleReply = async () => {
    if (!replyText.trim() || !selected) return;
    try {
      const res = await adminApi.put(`/admin/support/${selected._id}/reply`, { message: replyText, is_internal: isInternal });
      const data = res.data;
      if (data.ticket) { setSelected(data.ticket); fetchTickets(); }
      else {
        setSelected(s => ({ ...s, replies:[...(s.replies||[]), { author: adminUser?.name || 'Admin', message: replyText, is_internal: isInternal, created_at: new Date().toISOString() }] }));
      }
      setReplyText('');
    } catch (_) {}
  };

  const handleStatusChange = async (id, status) => {
    try {
      const res = await adminApi.put(`/admin/support/${id}/status`, { status });
      const data = res.data;
      if (data.ticket) setSelected(data.ticket);
      fetchTickets();
    } catch (_) {}
  };

  const handleCreate = async () => {
    if (!newTicket.customer_name || !newTicket.subject || !newTicket.message) return;
    try {
      await adminApi.post('/admin/support', newTicket);
      setShowCreate(false);
      setNewTicket({ customer_name:'', customer_email:'', subject:'', message:'', priority:'medium', category:'other' });
      fetchTickets();
    } catch (_) {}
  };

  const openCount = tickets.filter(t => t.status === 'open').length;
  const urgentCount = tickets.filter(t => t.priority === 'urgent').length;

  return (
    <div style={{ padding:'28px 32px', fontFamily:"'Inter', sans-serif" }}>
      {/* Header */}
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:'20px' }}>
        <div>
          <h1 style={{ fontSize:'22px', fontWeight:800, color:'#0f172a', margin:0 }}>🎧 Support Tickets</h1>
          <p style={{ color:'#94a3b8', fontSize:'14px', margin:'4px 0 0' }}>
            {openCount} open · {urgentCount} urgent
          </p>
        </div>
        <div style={{ display:'flex', gap:'10px' }}>
          <button onClick={() => setShowCreate(true)} style={{ padding:'10px 18px', background:'#3b82f6', color:'#fff', border:'none', borderRadius:'10px', fontSize:'13px', fontWeight:700, cursor:'pointer' }}>+ New Ticket</button>
        </div>
      </div>

      <div style={{ display:'flex', gap:'24px' }}>
        {/* Left: Ticket List */}
        <div style={{ flex: selected ? '0 0 380px' : 1 }}>
          {/* Filters */}
          <div style={{ display:'flex', gap:'10px', marginBottom:'16px', flexWrap:'wrap' }}>
            {['all','open','in_progress','resolved','closed'].map(s => (
              <button key={s} onClick={() => setStatusFilter(s)} style={{
                padding:'6px 14px', border:'1.5px solid', borderRadius:'8px', fontSize:'12px', fontWeight:700, cursor:'pointer',
                borderColor: statusFilter === s ? '#3b82f6' : '#e5e7eb',
                background: statusFilter === s ? '#3b82f6' : '#fff',
                color: statusFilter === s ? '#fff' : '#374151'
              }}>{s === 'all' ? 'All' : s.replace('_',' ').replace(/^\w/, c => c.toUpperCase())}</button>
            ))}
          </div>

          {/* Ticket Cards */}
          <div style={{ display:'flex', flexDirection:'column', gap:'10px' }}>
            {loading && <div style={{ padding:'40px', textAlign:'center', color:'#94a3b8' }}>⏳ Loading...</div>}
            {!loading && tickets.length === 0 && <div style={{ padding:'40px', textAlign:'center', color:'#94a3b8', background:'#fff', borderRadius:'12px', border:'1px solid #f1f5f9' }}>No tickets found.</div>}
            {tickets.map(t => {
              const ps = PRIORITY_STYLES[t.priority] || PRIORITY_STYLES.medium;
              const ss = STATUS_STYLES[t.status] || STATUS_STYLES.open;
              return (
                <div key={t._id} onClick={() => setSelected(t)}
                  style={{
                    padding:'16px 18px', background:'#fff', borderRadius:'12px', cursor:'pointer', border: selected?._id === t._id ? '2px solid #3b82f6' : '1px solid #f1f5f9',
                    boxShadow: selected?._id === t._id ? '0 0 0 3px rgba(59,130,246,0.1)' : '0 1px 4px rgba(0,0,0,0.04)', transition:'box-shadow 0.15s'
                  }}>
                  <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:'8px' }}>
                    <span style={{ fontSize:'12px', fontWeight:700, color:'#94a3b8' }}>{t.ticket_id}</span>
                    <span style={{ padding:'3px 8px', borderRadius:'5px', fontSize:'10px', fontWeight:700, background:ps.bg, color:ps.color }}>{ps.label}</span>
                  </div>
                  <div style={{ fontSize:'14px', fontWeight:700, color:'#0f172a', marginBottom:'4px' }}>{t.subject}</div>
                  <div style={{ fontSize:'12px', color:'#64748b', marginBottom:'10px' }}>{t.customer_name} · {t.customer_email}</div>
                  <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                    <span style={{ padding:'3px 8px', borderRadius:'5px', fontSize:'11px', fontWeight:700, background:ss.bg, color:ss.color }}>{ss.label}</span>
                    <span style={{ fontSize:'11px', color:'#94a3b8' }}>{t.replies?.length || 0} replies · {new Date(t.created_at).toLocaleDateString('en-IN')}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Ticket Detail */}
        {selected && (
          <div style={{ flex:1, minWidth:0 }}>
            <div style={{ background:'#fff', borderRadius:'14px', border:'1px solid #f1f5f9', overflow:'hidden' }}>
              {/* Ticket Header */}
              <div style={{ padding:'20px 24px', borderBottom:'1px solid #f1f5f9', display:'flex', justifyContent:'space-between', alignItems:'flex-start' }}>
                <div>
                  <div style={{ fontSize:'12px', color:'#94a3b8', fontWeight:700, marginBottom:'4px' }}>{selected.ticket_id} · {selected.category}</div>
                  <h2 style={{ margin:0, fontSize:'16px', fontWeight:800, color:'#0f172a' }}>{selected.subject}</h2>
                  <div style={{ fontSize:'12px', color:'#64748b', marginTop:'4px' }}>{selected.customer_name} · {selected.customer_email}</div>
                </div>
                <button onClick={() => setSelected(null)} style={{ background:'#f1f5f9', border:'none', borderRadius:'8px', padding:'7px 12px', cursor:'pointer', fontSize:'16px' }}>✕</button>
              </div>

              {/* Status Controls */}
              <div style={{ padding:'14px 24px', borderBottom:'1px solid #f1f5f9', display:'flex', gap:'8px', flexWrap:'wrap', alignItems:'center' }}>
                <span style={{ fontSize:'12px', fontWeight:700, color:'#64748b', marginRight:'4px' }}>Change Status:</span>
                {['open','in_progress','resolved','closed'].map(s => {
                  const ss = STATUS_STYLES[s];
                  return (
                    <button key={s} onClick={() => handleStatusChange(selected._id, s)} style={{
                      padding:'5px 12px', borderRadius:'7px', border:`1.5px solid ${selected.status === s ? ss.color : '#e5e7eb'}`,
                      background: selected.status === s ? ss.bg : '#fff', color: selected.status === s ? ss.color : '#374151',
                      fontSize:'12px', fontWeight:700, cursor:'pointer'
                    }}>{ss.label}</button>
                  );
                })}
              </div>

              {/* Message + Replies */}
              <div style={{ padding:'20px 24px', maxHeight:'340px', overflowY:'auto' }}>
                {/* Original Message */}
                <div style={{ padding:'14px 16px', background:'#f8fafc', borderRadius:'10px', marginBottom:'14px', borderLeft:'3px solid #e5e7eb' }}>
                  <div style={{ fontSize:'11px', fontWeight:700, color:'#94a3b8', marginBottom:'6px' }}>📩 ORIGINAL MESSAGE — {new Date(selected.created_at).toLocaleString('en-IN')}</div>
                  <div style={{ fontSize:'13px', color:'#374151', lineHeight:1.6 }}>{selected.message || 'Customer submitted this issue through the support form.'}</div>
                </div>

                {/* Replies */}
                {(selected.replies || []).map((r, i) => (
                  <div key={i} style={{ padding:'14px 16px', borderRadius:'10px', marginBottom:'10px',
                    background: r.is_internal ? '#fef9c3' : '#eff6ff',
                    borderLeft:`3px solid ${r.is_internal ? '#f59e0b' : '#3b82f6'}`
                  }}>
                    <div style={{ display:'flex', justifyContent:'space-between', marginBottom:'6px' }}>
                      <span style={{ fontSize:'11px', fontWeight:700, color: r.is_internal ? '#854d0e' : '#1d4ed8' }}>
                        {r.is_internal ? '🔒 INTERNAL NOTE' : `👤 ${r.author}`}
                      </span>
                      <span style={{ fontSize:'11px', color:'#94a3b8' }}>{new Date(r.created_at).toLocaleString('en-IN')}</span>
                    </div>
                    <div style={{ fontSize:'13px', color:'#374151', lineHeight:1.6 }}>{r.message}</div>
                  </div>
                ))}
              </div>

              {/* Reply Box */}
              <div style={{ padding:'16px 24px', borderTop:'1px solid #f1f5f9', background:'#f8fafc' }}>
                <textarea value={replyText} onChange={e => setReplyText(e.target.value)} rows={3}
                  placeholder={isInternal ? '🔒 Add internal note (not visible to customer)...' : 'Type your reply to the customer...'}
                  style={{ width:'100%', padding:'12px 14px', border:'1.5px solid #e5e7eb', borderRadius:'10px', fontSize:'13px', resize:'vertical', outline:'none', boxSizing:'border-box', background:'#fff', marginBottom:'10px' }} />
                <div style={{ display:'flex', gap:'10px', alignItems:'center', flexWrap:'wrap' }}>
                  <label style={{ display:'flex', alignItems:'center', gap:'6px', fontSize:'12px', fontWeight:600, color:'#374151', cursor:'pointer' }}>
                    <input type="checkbox" checked={isInternal} onChange={e => setIsInternal(e.target.checked)} style={{ accentColor:'#f59e0b' }} />
                    Internal note only
                  </label>
                  <button onClick={handleReply} disabled={!replyText.trim()} style={{ padding:'9px 20px', background:'#3b82f6', color:'#fff', border:'none', borderRadius:'8px', fontSize:'13px', fontWeight:700, cursor:'pointer', opacity: !replyText.trim() ? 0.5 : 1 }}>
                    {isInternal ? '🔒 Save Note' : '📨 Send Reply'}
                  </button>
                  <button style={{ padding:'9px 16px', background:'#10b981', color:'#fff', border:'none', borderRadius:'8px', fontSize:'13px', fontWeight:700, cursor:'pointer' }}
                    onClick={() => handleStatusChange(selected._id, 'resolved')}>
                    ✅ Mark Resolved
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Create Ticket Modal */}
      {showCreate && (
        <div style={{ position:'fixed', inset:0, background:'rgba(0,0,0,0.5)', zIndex:1000, display:'flex', alignItems:'center', justifyContent:'center', padding:'20px' }}
          onClick={e => e.target === e.currentTarget && setShowCreate(false)}>
          <div style={{ background:'#fff', borderRadius:'16px', width:'100%', maxWidth:'520px', overflow:'hidden' }}>
            <div style={{ padding:'20px 24px', borderBottom:'1px solid #f1f5f9', display:'flex', justifyContent:'space-between', alignItems:'center' }}>
              <h3 style={{ margin:0, fontSize:'16px', fontWeight:800 }}>Create Support Ticket</h3>
              <button onClick={() => setShowCreate(false)} style={{ background:'#f1f5f9', border:'none', borderRadius:'8px', padding:'7px 12px', cursor:'pointer' }}>✕</button>
            </div>
            <div style={{ padding:'22px 24px', display:'flex', flexDirection:'column', gap:'14px' }}>
              {[{label:'Customer Name',key:'customer_name'},{label:'Email',key:'customer_email'},{label:'Subject',key:'subject'}].map(f => (
                <div key={f.key}>
                  <label style={{ display:'block', fontSize:'12px', fontWeight:700, color:'#374151', marginBottom:'5px' }}>{f.label}</label>
                  <input value={newTicket[f.key]} onChange={e => setNewTicket(t => ({ ...t, [f.key]: e.target.value }))}
                    style={{ width:'100%', padding:'9px 14px', border:'1.5px solid #e5e7eb', borderRadius:'8px', fontSize:'13px', outline:'none', boxSizing:'border-box' }} />
                </div>
              ))}
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'12px' }}>
                <div>
                  <label style={{ display:'block', fontSize:'12px', fontWeight:700, color:'#374151', marginBottom:'5px' }}>Priority</label>
                  <select value={newTicket.priority} onChange={e => setNewTicket(t => ({ ...t, priority: e.target.value }))}
                    style={{ width:'100%', padding:'9px 14px', border:'1.5px solid #e5e7eb', borderRadius:'8px', fontSize:'13px', outline:'none', background:'#fff' }}>
                    {['low','medium','high','urgent'].map(p => <option key={p} value={p}>{p}</option>)}
                  </select>
                </div>
                <div>
                  <label style={{ display:'block', fontSize:'12px', fontWeight:700, color:'#374151', marginBottom:'5px' }}>Category</label>
                  <select value={newTicket.category} onChange={e => setNewTicket(t => ({ ...t, category: e.target.value }))}
                    style={{ width:'100%', padding:'9px 14px', border:'1.5px solid #e5e7eb', borderRadius:'8px', fontSize:'13px', outline:'none', background:'#fff' }}>
                    {['refund','cancellation','pnr','seat','payment','other'].map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label style={{ display:'block', fontSize:'12px', fontWeight:700, color:'#374151', marginBottom:'5px' }}>Message</label>
                <textarea rows={4} value={newTicket.message} onChange={e => setNewTicket(t => ({ ...t, message: e.target.value }))}
                  style={{ width:'100%', padding:'9px 14px', border:'1.5px solid #e5e7eb', borderRadius:'8px', fontSize:'13px', outline:'none', resize:'vertical', boxSizing:'border-box' }} />
              </div>
              <button onClick={handleCreate} style={{ padding:'12px', background:'#3b82f6', color:'#fff', border:'none', borderRadius:'10px', fontSize:'14px', fontWeight:700, cursor:'pointer' }}>
                Create Ticket
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
