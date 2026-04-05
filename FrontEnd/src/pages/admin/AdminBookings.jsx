import { useState, useEffect, useCallback } from 'react';
import adminApi from '../../utils/adminApi';

const TYPE_ICON = { bus:'🚌', train:'🚂', flight:'✈️', hotel:'🏨', package:'🎒', all:'🎫' };
const STATUS_STYLES = {
  confirmed: { bg:'#dcfce7', color:'#15803d', label:'Confirmed' },
  pending:   { bg:'#fef9c3', color:'#854d0e', label:'Pending' },
  cancelled: { bg:'#fee2e2', color:'#b91c1c', label:'Cancelled' },
  refunded:  { bg:'#dbeafe', color:'#1e40af', label:'Refunded' },
  completed: { bg:'#f0fdf4', color:'#166534', label:'Completed' },
};

function Modal({ booking, onClose, onCancel, onConfirm, onRefund }) {
  if (!booking) return null;
  const st = STATUS_STYLES[booking.status] || STATUS_STYLES.pending;
  return (
    <div style={{ position:'fixed', inset:0, background:'rgba(0,0,0,0.5)', zIndex:1000, display:'flex', alignItems:'center', justifyContent:'center', padding:'20px' }}
      onClick={e => e.target === e.currentTarget && onClose()}>
      <div style={{ background:'#fff', borderRadius:'16px', width:'100%', maxWidth:'640px', maxHeight:'90vh', overflow:'auto' }}>
        <div style={{ padding:'24px 28px', borderBottom:'1px solid #f1f5f9', display:'flex', justifyContent:'space-between', alignItems:'center' }}>
          <div>
            <h2 style={{ margin:0, fontSize:'18px', fontWeight:800, color:'#0f172a' }}>Booking Detail</h2>
            <div style={{ fontSize:'13px', color:'#94a3b8', marginTop:'2px' }}>{booking.booking_id}</div>
          </div>
          <button onClick={onClose} style={{ background:'#f1f5f9', border:'none', borderRadius:'8px', padding:'8px 12px', cursor:'pointer', fontSize:'16px' }}>✕</button>
        </div>
        <div style={{ padding:'24px 28px' }}>
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'16px', marginBottom:'20px' }}>
            {[
              { label:'Customer', value: booking.user_id?.name || '—' },
              { label:'Email', value: booking.user_id?.email || '—' },
              { label:'Type', value: `${TYPE_ICON[booking.booking_type]} ${booking.booking_type}` },
              { label:'Amount', value: `₹${(booking.pricing?.total || 0).toLocaleString()}` },
              { label:'Payment', value: booking.payment_method || '—' },
              { label:'Coupon', value: booking.coupon_code || 'None' },
              { label:'Booking Date', value: new Date(booking.booked_at || Date.now()).toLocaleString('en-IN') },
              { label:'Status', value: st.label },
            ].map(({ label, value }) => (
              <div key={label} style={{ padding:'12px 16px', background:'#f8fafc', borderRadius:'8px' }}>
                <div style={{ fontSize:'11px', color:'#94a3b8', fontWeight:600, textTransform:'uppercase', marginBottom:'4px' }}>{label}</div>
                <div style={{ fontSize:'14px', color:'#0f172a', fontWeight:600 }}>{value}</div>
              </div>
            ))}
          </div>

          <div style={{ display:'flex', gap:'10px', flexWrap:'wrap' }}>
            {booking.status !== 'confirmed' && booking.status !== 'cancelled' && (
              <button onClick={() => onConfirm(booking._id)} style={{ padding:'10px 18px', background:'#10b981', color:'#fff', border:'none', borderRadius:'8px', fontSize:'13px', fontWeight:700, cursor:'pointer' }}>
                ✅ Confirm Booking
              </button>
            )}
            {booking.status !== 'cancelled' && booking.status !== 'refunded' && (
              <button onClick={() => onCancel(booking._id)} style={{ padding:'10px 18px', background:'#ef4444', color:'#fff', border:'none', borderRadius:'8px', fontSize:'13px', fontWeight:700, cursor:'pointer' }}>
                ❌ Cancel Booking
              </button>
            )}
            {booking.status === 'cancelled' && (
              <button onClick={() => onRefund(booking._id)} style={{ padding:'10px 18px', background:'#3b82f6', color:'#fff', border:'none', borderRadius:'8px', fontSize:'13px', fontWeight:700, cursor:'pointer' }}>
                💸 Process Refund
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function AdminBookings({ type = 'all' }) {
  const [bookings, setBookings] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('all');
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [sortField, setSortField] = useState('booked_at');
  const [sortDir, setSortDir] = useState('desc');

  const fetchBookings = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page, limit: 20 });
      if (type !== 'all') params.set('type', type);
      if (status !== 'all') params.set('status', status);
      if (search) params.set('search', search);
      const res = await adminApi.get(`/admin/bookings?${params}`);
      const data = res.data;
      if (data.bookings) {
        setBookings(data.bookings);
        setTotal(data.total || 0);
        setPages(data.pages || 1);
      }
    } catch (_) { setBookings([]); }
    setLoading(false);
  }, [type, status, search, page]);

  useEffect(() => { fetchBookings(); }, [fetchBookings]);

  const handleAction = async (id, action) => {
    if (!window.confirm(`Confirm: ${action} this booking?`)) return;
    try {
      await adminApi.put(`/admin/bookings/${id}/${action}`);
      fetchBookings();
      setSelectedBooking(null);
    } catch (_) {}
  };

  const exportCSV = () => {
    const rows = [['Booking ID','Customer','Type','Amount','Status','Date']];
    bookings.forEach(b => rows.push([b.booking_id, b.user_id?.name || '', b.booking_type, b.pricing?.total || 0, b.status, new Date(b.booked_at).toLocaleDateString()]));
    const csv = rows.map(r => r.join(',')).join('\n');
    const a = document.createElement('a'); a.href = 'data:text/csv,' + encodeURIComponent(csv);
    a.download = `bookings-${type}-${Date.now()}.csv`; a.click();
  };

  const sorted = [...bookings].sort((a, b) => {
    const av = sortField === 'amount' ? a.pricing?.total : new Date(a.booked_at).getTime();
    const bv = sortField === 'amount' ? b.pricing?.total : new Date(b.booked_at).getTime();
    return sortDir === 'asc' ? av - bv : bv - av;
  });

  const sortBy = (field) => { setSortField(field); setSortDir(d => d === 'asc' ? 'desc' : 'asc'); };

  return (
    <div style={{ padding:'28px 32px', fontFamily:"'Inter', sans-serif" }}>
      <div style={{ marginBottom:'24px' }}>
        <h1 style={{ fontSize:'22px', fontWeight:800, color:'#0f172a', margin:0 }}>
          {TYPE_ICON[type]} {type === 'all' ? 'All Bookings' : `${type.charAt(0).toUpperCase() + type.slice(1)} Bookings`}
        </h1>
        <p style={{ color:'#94a3b8', fontSize:'14px', margin:'4px 0 0' }}>Showing {total} total records</p>
      </div>

      {/* Filters */}
      <div style={{ background:'#fff', borderRadius:'12px', padding:'16px 20px', marginBottom:'20px', border:'1px solid #f1f5f9', display:'flex', gap:'12px', flexWrap:'wrap', alignItems:'center' }}>
        <input value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} placeholder="🔍 Search by ID, name, email..."
          style={{ flex:'1', minWidth:'220px', padding:'9px 14px', border:'1.5px solid #e5e7eb', borderRadius:'8px', fontSize:'13px', outline:'none' }} />
        <select value={status} onChange={e => { setStatus(e.target.value); setPage(1); }}
          style={{ padding:'9px 14px', border:'1.5px solid #e5e7eb', borderRadius:'8px', fontSize:'13px', outline:'none', background:'#fff', color:'#374151' }}>
          <option value="all">All Status</option>
          <option value="confirmed">Confirmed</option>
          <option value="pending">Pending</option>
          <option value="cancelled">Cancelled</option>
          <option value="refunded">Refunded</option>
        </select>
        <button onClick={() => { setSearch(''); setStatus('all'); setPage(1); }}
          style={{ padding:'9px 16px', border:'1.5px solid #e5e7eb', borderRadius:'8px', background:'#fff', color:'#374151', fontSize:'13px', cursor:'pointer' }}>Reset</button>
        <button onClick={exportCSV}
          style={{ padding:'9px 16px', border:'none', borderRadius:'8px', background:'#10b981', color:'#fff', fontSize:'13px', fontWeight:700, cursor:'pointer' }}>📥 Export CSV</button>
      </div>

      {/* Table */}
      <div style={{ background:'#fff', borderRadius:'14px', border:'1px solid #f1f5f9', boxShadow:'0 1px 6px rgba(0,0,0,0.05)', overflow:'hidden' }}>
        <div style={{ overflowX:'auto' }}>
          <table style={{ width:'100%', borderCollapse:'collapse' }}>
            <thead>
              <tr style={{ background:'#f8fafc' }}>
                {['Booking ID','Customer','Route / Item','Type','Amount','Status','Date','Actions'].map(col => (
                  <th key={col} onClick={() => col === 'Amount' ? sortBy('amount') : col === 'Date' ? sortBy('booked_at') : null}
                    style={{ padding:'13px 16px', fontSize:'11px', fontWeight:700, color:'#94a3b8', textAlign:'left', textTransform:'uppercase', letterSpacing:'0.5px', cursor: (col === 'Amount' || col === 'Date') ? 'pointer' : 'default', whiteSpace:'nowrap' }}>
                    {col} {col === 'Amount' && sortField === 'amount' ? (sortDir === 'asc' ? '↑' : '↓') : ''}{col === 'Date' && sortField === 'booked_at' ? (sortDir === 'asc' ? '↑' : '↓') : ''}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={8} style={{ padding:'40px', textAlign:'center', color:'#94a3b8', fontSize:'14px' }}>⏳ Loading...</td></tr>
              ) : sorted.length === 0 ? (
                <tr><td colSpan={8} style={{ padding:'40px', textAlign:'center', color:'#94a3b8', fontSize:'14px' }}>No bookings found.</td></tr>
              ) : sorted.map((b, i) => {
                const st = STATUS_STYLES[b.status] || STATUS_STYLES.pending;
                return (
                  <tr key={i} style={{ borderTop:'1px solid #f8fafc', cursor:'pointer' }}
                    onMouseEnter={e => e.currentTarget.style.background='#f8fafc'}
                    onMouseLeave={e => e.currentTarget.style.background='#fff'}>
                    <td style={{ padding:'14px 16px', fontSize:'13px', fontWeight:700, color:'#3b82f6' }} onClick={() => setSelectedBooking(b)}>{b.booking_id}</td>
                    <td style={{ padding:'14px 16px', fontSize:'13px', color:'#374151' }} onClick={() => setSelectedBooking(b)}>
                      <div style={{ fontWeight:600 }}>{b.user_id?.name || '—'}</div>
                      <div style={{ fontSize:'11px', color:'#94a3b8' }}>{b.user_id?.email || ''}</div>
                    </td>
                    <td style={{ padding:'14px 16px', fontSize:'12px', color:'#64748b' }} onClick={() => setSelectedBooking(b)}>
                      {b.booking_type === 'flight' ? `${b.flight_details?.from_airport || ''} → ${b.flight_details?.to_airport || ''}` : b.booking_type}
                    </td>
                    <td style={{ padding:'14px 16px' }} onClick={() => setSelectedBooking(b)}>
                      <span style={{ fontSize:'13px' }}>{TYPE_ICON[b.booking_type]}</span>
                    </td>
                    <td style={{ padding:'14px 16px', fontSize:'13px', fontWeight:700, color:'#0f172a' }} onClick={() => setSelectedBooking(b)}>₹{(b.pricing?.total || 0).toLocaleString()}</td>
                    <td style={{ padding:'14px 16px' }} onClick={() => setSelectedBooking(b)}>
                      <span style={{ padding:'4px 10px', borderRadius:'6px', background:st.bg, color:st.color, fontSize:'11px', fontWeight:700, whiteSpace:'nowrap' }}>{st.label}</span>
                    </td>
                    <td style={{ padding:'14px 16px', fontSize:'12px', color:'#94a3b8', whiteSpace:'nowrap' }} onClick={() => setSelectedBooking(b)}>
                      {new Date(b.booked_at || Date.now()).toLocaleDateString('en-IN')}
                    </td>
                    <td style={{ padding:'14px 16px' }}>
                      <div style={{ display:'flex', gap:'6px' }}>
                        <button onClick={() => setSelectedBooking(b)}
                          style={{ padding:'5px 10px', background:'#eff6ff', color:'#3b82f6', border:'none', borderRadius:'6px', fontSize:'11px', fontWeight:700, cursor:'pointer' }}>👁 View</button>
                        {b.status !== 'cancelled' && b.status !== 'refunded' && (
                          <button onClick={() => handleAction(b._id, 'cancel')}
                            style={{ padding:'5px 10px', background:'#fef2f2', color:'#ef4444', border:'none', borderRadius:'6px', fontSize:'11px', fontWeight:700, cursor:'pointer' }}>✕</button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {pages > 1 && (
          <div style={{ padding:'16px 24px', borderTop:'1px solid #f1f5f9', display:'flex', justifyContent:'space-between', alignItems:'center' }}>
            <span style={{ fontSize:'13px', color:'#94a3b8' }}>Page {page} of {pages} · {total} records</span>
            <div style={{ display:'flex', gap:'8px' }}>
              <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
                style={{ padding:'7px 14px', border:'1.5px solid #e5e7eb', borderRadius:'8px', background:'#fff', cursor:'pointer', fontSize:'13px', opacity: page === 1 ? 0.4 : 1 }}>← Prev</button>
              <button onClick={() => setPage(p => Math.min(pages, p + 1))} disabled={page === pages}
                style={{ padding:'7px 14px', border:'1.5px solid #e5e7eb', borderRadius:'8px', background:'#fff', cursor:'pointer', fontSize:'13px', opacity: page === pages ? 0.4 : 1 }}>Next →</button>
            </div>
          </div>
        )}
      </div>

      {selectedBooking && (
        <Modal
          booking={selectedBooking}
          onClose={() => setSelectedBooking(null)}
          onCancel={id => handleAction(id, 'cancel')}
          onConfirm={id => handleAction(id, 'confirm')}
          onRefund={id => handleAction(id, 'refund')}
        />
      )}
    </div>
  );
}
